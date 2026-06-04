import { Request, Response } from "express";
import { Prisma, Prisma as PrismaClient } from "@prisma/client";
import { prisma } from "../libs/prisma";
import { userFunctions } from "../services/user";
import { number, z } from "zod"
import bycript from "bcrypt"

const ratingInputSchema = z.object({
    alunoId: z.coerce.number().int().positive(),
    rating: z.coerce.number().int().min(1).max(5),
});

const personalIdSchema = z.coerce.number().int().positive();

export const register = async (req: Request, res: Response) => {
    let data: PrismaClient.UserCreateInput = { name: req.body.name, email: req.body.email, password: req.body.password, type: req.body.userType };

    try {
        const hashedPassword = await bycript.hash(data.password, 10);
        data.password = hashedPassword;

        const user = await userFunctions.user.create({
            data
        })

        res.status(201).json({ "User": user });
    }
    catch (err: any) {
        if (err instanceof z.ZodError) {
            res.send(err.issues[0].message);
        }
        else {
            res.status(400).send(err)
        }
    }
}

export const editUser = async (req: Request, res: Response) => {
    const id: number = parseInt(req.params.id);
    const type: number = parseInt(req.params.type);
    let data: Prisma.UserUncheckedUpdateInput = {};

    try {
        if (type === 0) {
            data = {
                lastName: req.body.lastName,
                username: req.body.username,
                photoUrl: req.body.img,
                cep: req.body.zipCode,
                logradouro: req.body.street,
                cidade: req.body.city,
                estado: req.body.state,
                pais: req.body.country,
                status: true,
            };
        }
        else {
            data = {
                lastName: req.body.lastName,
                username: req.body.username,
                photoUrl: req.body.img,
                cep: req.body.zipCode,
                logradouro: req.body.street,
                cidade: req.body.city,
                estado: req.body.state,
                pais: req.body.country,
                preco: req.body.price,
                cargo: req.body.role,
                especial: req.body.specializations.split(',').map((item: string) => item.trim()),
                status: true,
            };
        }
        
        const user = await userFunctions.user.update({
            where: { id: id },
            data: data,
        });

        return res.json(user);
    } catch (err: any) {    
        if (err instanceof z.ZodError) {
            res.status(400).json({ error: err.issues[0].message });
        } else {
            res.status(400).json({ error: err.message });
        }
    }
}

export const deleteAccount = async (req: Request, res: Response) => {
    try {
        const param: string = req.params.id;
        const id: number = parseInt(param);

        if (isNaN(id)) {
            throw Error("ID inválido")
        }

        const user = await userFunctions.user.findUnique({
            where: {
                id: id
            },
        })

        if (user) {
            const result = await userFunctions.user.delete({
                where: {
                    id: user.id
                },
            })

            return res.send(result);
        }

        return res.send("Usuário inexistente");

    }
    catch (err: any) {
        if (err instanceof z.ZodError) {
            res.send(err.issues[0].message);
        }
        else {
            res.send(err.message)
        }
    }
}

export const getUserTypePersonal = async (req: Request, res: Response) => {
    try {
        const type: number = parseInt(req.params.type);

        if (isNaN(type)) {
            throw Error("Tipo inexistente")
        }

        const personals = await userFunctions.user.findMany({
            where: {
                type: type,
                status: true
            },
        })

        if (personals) {
            return res.send(personals);
        }

        return res.send("Não existem personais cadastrados");

    }
    catch (err: any) {
        if (err instanceof z.ZodError) {
            res.send(err.issues[0].message);
        }
        else {
            res.send(err.message)
        }
    }
}

export const getLoggedUser = async (req: Request, res: Response) => {
    try {
        const id: number = parseInt(req.params.id);

        if (isNaN(id)) {
            throw Error("Usuário inexistente")
        }

        const user = await userFunctions.user.findUnique({
            where: {
                id: id
            },
        })

        if (user) {
            return res.send(user);
        }

        return res.send("Não existe usuários cadastrados");

    }
    catch (err: any) {
        if (err instanceof z.ZodError) {
            res.send(err.issues[0].message);
        }
        else {
            res.send(err.message)
        }
    }
}

export const getPersonalRating = async (req: Request, res: Response) => {
    try {
        const personalId = personalIdSchema.parse(req.params.personalId);
        const alunoId = req.query.alunoId ? personalIdSchema.parse(req.query.alunoId) : null;

        const [summary] = await prisma.$queryRaw<any[]>`
            SELECT
                COALESCE(ROUND(AVG("rating")::numeric, 1), 0) AS "average",
                COUNT(*)::int AS "total"
            FROM "avaliacoes"
            WHERE "personalId" = ${personalId}
        `;

        let myRating = null;

        if (alunoId) {
            const [review] = await prisma.$queryRaw<any[]>`
                SELECT "rating"
                FROM "avaliacoes"
                WHERE "personalId" = ${personalId}
                AND "alunoId" = ${alunoId}
                LIMIT 1
            `;

            myRating = review?.rating ?? null;
        }

        return res.json({
            average: Number(summary?.average || 0),
            total: Number(summary?.total || 0),
            myRating,
        });
    } catch (err: any) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ error: err.issues[0].message });
        }

        return res.status(400).json({ error: err.message });
    }
};

export const ratePersonal = async (req: Request, res: Response) => {
    try {
        const personalId = personalIdSchema.parse(req.params.personalId);
        const data = ratingInputSchema.parse(req.body);

        const [contract] = await prisma.$queryRaw<any[]>`
            SELECT "id"
            FROM "contratos"
            WHERE "personalId" = ${personalId}
            AND "alunoId" = ${data.alunoId}
            AND "status" = 'accepted'
            LIMIT 1
        `;

        if (!contract) {
            return res.status(403).json({ error: "Apenas alunos com contrato ativo podem avaliar este personal" });
        }

        const [review] = await prisma.$queryRaw<any[]>`
            INSERT INTO "avaliacoes" ("alunoId", "personalId", "rating", "updatedAt")
            VALUES (${data.alunoId}, ${personalId}, ${data.rating}, NOW())
            ON CONFLICT ("alunoId", "personalId")
            DO UPDATE SET "rating" = EXCLUDED."rating", "updatedAt" = NOW()
            RETURNING *
        `;

        const [summary] = await prisma.$queryRaw<any[]>`
            SELECT
                COALESCE(ROUND(AVG("rating")::numeric, 1), 0) AS "average",
                COUNT(*)::int AS "total"
            FROM "avaliacoes"
            WHERE "personalId" = ${personalId}
        `;

        return res.json({
            review,
            average: Number(summary?.average || 0),
            total: Number(summary?.total || 0),
        });
    } catch (err: any) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ error: err.issues[0].message });
        }

        return res.status(400).json({ error: err.message });
    }
};

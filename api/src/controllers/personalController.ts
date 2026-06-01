import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../libs/prisma";
import { personalFunctions } from "../services/personal";
import { userFunctions } from "../services/user";
import { contractFunctions } from "../services/contract";
import { z } from "zod";

const convertExercises = (exercises: { name: string, reps: string | number }[] = []) => (
    exercises.map((exercise) => ({
        ...exercise,
        reps: typeof exercise.reps === "number" ? exercise.reps : parseInt(exercise.reps, 10)
    }))
);

const parseScheduledDate = (scheduledDate?: string | null) => {
    if (!scheduledDate) return null;
    return new Date(`${scheduledDate.slice(0, 10)}T12:00:00.000Z`);
};

const handleControllerError = (res: Response, err: unknown) => {
    if (err instanceof z.ZodError) {
        return res.status(400).send(err.issues[0].message);
    }

    const message = err instanceof Error ? err.message : "Erro interno do servidor";
    return res.status(400).send(message);
};

const expireOverdueWorkouts = async (where: Prisma.Sql) => {
    await prisma.$executeRaw`
        UPDATE "treinos"
        SET "status" = 'missed', "updatedAt" = NOW()
        WHERE "status" = 'pending'
        AND "scheduledDate" IS NOT NULL
        AND "scheduledDate"::date < (NOW() AT TIME ZONE 'America/Recife')::date
        AND ${where}
    `;
};

const mapWorkoutRows = (rows: any[]) => (
    rows.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        exercises: row.exercises,
        scheduledDate: row.scheduledDate,
        status: row.status,
        completedAt: row.completedAt,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        personalId: row.personalId,
        alunoId: row.alunoId,
        aluno: row.aluno,
        personal: row.personal,
    }))
);

export const createWorkout = async (req: Request, res: Response) => {
    const convertedExercises = convertExercises(req.body.exercises);
    const data = {
        title: req.body.title,
        description: req.body.description,
        exercises: convertedExercises,
        personalId: req.body.personalId,
        alunoId: Number(req.body.selectedAluno),
        scheduledDate: parseScheduledDate(req.body.scheduledDate),
        status: "pending",
    };

    try {
        const [workout] = await prisma.$queryRaw<any[]>`
            INSERT INTO "treinos" ("title", "description", "exercises", "personalId", "alunoId", "scheduledDate", "status", "updatedAt")
            VALUES (${data.title}, ${data.description}, ${JSON.stringify(data.exercises)}::jsonb, ${data.personalId}, ${data.alunoId}, ${data.scheduledDate}, ${data.status}, NOW())
            RETURNING *
        `;

        res.status(201).json({ "Workout": workout });
    }
    catch (err: any) {
        return handleControllerError(res, err);
    }
}

export const getAllWorkouts = async (req: Request, res: Response) => {
    try {
        const idPersonal: number = parseInt(req.params.personalId);

        await expireOverdueWorkouts(Prisma.sql`"personalId" = ${idPersonal}`);

        const rows = await prisma.$queryRaw<any[]>`
            SELECT
                t.*,
                CASE WHEN u.id IS NULL THEN NULL ELSE json_build_object('id', u.id, 'name', u.name, 'lastName', u."lastName") END AS aluno
            FROM "treinos" t
            LEFT JOIN "users" u ON u.id = t."alunoId"
            WHERE t."personalId" = ${idPersonal}
            ORDER BY t."scheduledDate" ASC NULLS LAST, t."createdAt" DESC
        `;
        const workouts = mapWorkoutRows(rows);

        if (workouts) {
            res.send(workouts);
        }
    }
    catch (err: any) {
        return handleControllerError(res, err);
    }
}

export const getAlunoWorkouts = async (req: Request, res: Response) => {
    try {
        const alunoId: number = parseInt(req.params.alunoId);

        await expireOverdueWorkouts(Prisma.sql`"alunoId" = ${alunoId}`);

        const rows = await prisma.$queryRaw<any[]>`
            SELECT
                t.*,
                CASE WHEN u.id IS NULL THEN NULL ELSE json_build_object('id', u.id, 'name', u.name, 'lastName', u."lastName", 'email', u.email) END AS personal
            FROM "treinos" t
            LEFT JOIN "users" u ON u.id = t."personalId"
            WHERE t."alunoId" = ${alunoId}
            ORDER BY t."scheduledDate" ASC NULLS LAST, t."createdAt" DESC
        `;
        const workouts = mapWorkoutRows(rows);

        res.send(workouts);
    } catch (err: any) {
        return handleControllerError(res, err);
    }
};

export const getAllAlunos = async (req: Request, res: Response) => {
    try {
        const idPersonal: number = parseInt(req.params.personalId);

        const contratos = await contractFunctions.contrato.findMany({
            where: {
                personalId: idPersonal,
                status: "accepted"
            }
        })

        if (!contratos) {
            throw new Error("O personal não possui nenhum aluno!")
        }

        const alunoIds = contratos.map((contrato) => contrato.alunoId);

        const alunos = await userFunctions.user.findMany({
            where: {
                id: {
                    in: alunoIds
                }
            }
        });

        res.send(alunos);
    }
    catch (err: any) {
        return handleControllerError(res, err);
    }
}

export const deleteWorkout = async (req: Request, res: Response) => {
    try {
        const id: number = parseInt(req.params.id);
        const result = await personalFunctions.treino.delete({
            where: {
                id: id
            },
        })

        if (result) {
            res.send(result);
        }
    }
    catch (err: any) {
        return handleControllerError(res, err);
    }
}

export const editWorkout = async (req: Request, res: Response) => {
    try {
        const id: number = parseInt(req.params.id);
        const { title, description, exercises, aluno, scheduledDate, status } = req.body;
        const data: any = {};

        if (title !== undefined) data.title = title;
        if (description !== undefined) data.description = description;
        if (exercises !== undefined) data.exercises = convertExercises(exercises);
        if (aluno !== undefined) data.alunoId = aluno;
        if (scheduledDate !== undefined) data.scheduledDate = parseScheduledDate(scheduledDate);
        if (status !== undefined) data.status = status;
        if (scheduledDate !== undefined && status === undefined) data.status = "pending";

        const updates: Prisma.Sql[] = [];

        if (data.title !== undefined) updates.push(Prisma.sql`"title" = ${data.title}`);
        if (data.description !== undefined) updates.push(Prisma.sql`"description" = ${data.description}`);
        if (data.exercises !== undefined) updates.push(Prisma.sql`"exercises" = ${JSON.stringify(data.exercises)}::jsonb`);
        if (data.alunoId !== undefined) updates.push(Prisma.sql`"alunoId" = ${data.alunoId}`);
        if (data.scheduledDate !== undefined) updates.push(Prisma.sql`"scheduledDate" = ${data.scheduledDate}`);
        if (data.status !== undefined) updates.push(Prisma.sql`"status" = ${data.status}`);
        updates.push(Prisma.sql`"updatedAt" = NOW()`);

        const [result] = await prisma.$queryRaw<any[]>`
            UPDATE "treinos"
            SET ${Prisma.join(updates)}
            WHERE "id" = ${id}
            RETURNING *
        `;

        if (result) {
            res.send(result);
        }
    } catch (err: any) {
        return handleControllerError(res, err);
    }
};

export const completeWorkout = async (req: Request, res: Response) => {
    try {
        const id: number = parseInt(req.params.id);

        const [result] = await prisma.$queryRaw<any[]>`
            UPDATE "treinos"
            SET "status" = 'completed', "completedAt" = NOW(), "updatedAt" = NOW()
            WHERE "id" = ${id}
            RETURNING *
        `;

        res.send(result);
    } catch (err: any) {
        return handleControllerError(res, err);
    }
};

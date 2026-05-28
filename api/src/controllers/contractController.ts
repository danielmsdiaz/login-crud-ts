import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { contractFunctions } from "../services/contract";

const ACTIVE_CONTRACT_STATUSES = ["pending", "accepted"];
const VALID_CONTRACT_STATUSES = ["pending", "accepted", "rejected", "cancelled", "finished"] as const;
type ContractStatus = (typeof VALID_CONTRACT_STATUSES)[number];

const createContractSchema = z.object({
    loggedUserId: z.coerce.number().int().positive(),
    personalId: z.coerce.number().int().positive(),
});

const contractActionSchema = z.object({
    id: z.coerce.number().int().positive().optional(),
    loggedUserId: z.coerce.number().int().positive().optional(),
    personalId: z.coerce.number().int().positive().optional(),
    status: z.enum(VALID_CONTRACT_STATUSES).optional(),
    action: z.enum(["accept", "reject", "cancel", "finish"]).optional(),
}).refine((data) => data.id || data.loggedUserId, {
    message: "ID do contrato ou usuário logado é obrigatório",
});

const mapLegacyStatusParam = (status: string): ContractStatus => {
    if (status === "1" || status === "true") return "accepted";
    if (status === "0" || status === "false") return "pending";
    if (VALID_CONTRACT_STATUSES.includes(status as ContractStatus)) return status as ContractStatus;
    return "accepted";
};

const actionToStatus = (action?: string, currentStatus?: string): ContractStatus => {
    if (action === "accept") return "accepted";
    if (action === "reject") return "rejected";
    if (action === "finish") return "finished";
    if (action === "cancel") return currentStatus === "accepted" ? "finished" : "cancelled";
    return currentStatus === "accepted" ? "finished" : "cancelled";
};

const handleError = (res: Response, err: unknown) => {
    if (err instanceof z.ZodError) {
        return res.status(400).json({ error: err.issues[0].message });
    }

    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        return res.status(400).json({ error: err.message });
    }

    const message = err instanceof Error ? err.message : "Erro interno do servidor";
    return res.status(500).json({ error: message });
};

export const createContract = async (req: Request, res: Response) => {
    try {
        const data = createContractSchema.parse(req.body);

        if (data.loggedUserId === data.personalId) {
            return res.status(400).json({ error: "Aluno e personal devem ser usuários diferentes" });
        }

        const existingActiveContract = await contractFunctions.contrato.findFirst({
            where: {
                alunoId: data.loggedUserId,
                status: {
                    in: ACTIVE_CONTRACT_STATUSES,
                },
            },
        });

        if (existingActiveContract) {
            return res.status(409).json({ error: "Você já possui uma solicitação ou contrato ativo" });
        }

        const existingPairContract = await contractFunctions.contrato.findFirst({
            where: {
                alunoId: data.loggedUserId,
                personalId: data.personalId,
                status: {
                    in: ACTIVE_CONTRACT_STATUSES,
                },
            },
        });

        if (existingPairContract) {
            return res.status(409).json({ error: "Já existe uma solicitação para este personal" });
        }

        const contract = await contractFunctions.contrato.create({
            data: {
                alunoId: data.loggedUserId,
                personalId: data.personalId,
                status: "pending",
            },
        });

        return res.status(201).json({ contract });
    } catch (err) {
        return handleError(res, err);
    }
};

export const deleteContract = async (req: Request, res: Response) => {
    try {
        const data = contractActionSchema.parse(req.body);
        const existingContract = data.id
            ? await contractFunctions.contrato.findUnique({
                where: { id: data.id },
            })
            : await contractFunctions.contrato.findFirst({
                where: {
                    alunoId: data.loggedUserId,
                    ...(data.personalId ? { personalId: data.personalId } : {}),
                    status: {
                        in: ACTIVE_CONTRACT_STATUSES,
                    },
                },
                orderBy: { updatedAt: "desc" },
            });

        if (!existingContract) {
            return res.status(404).json({ error: "Contrato não encontrado" });
        }

        const nextStatus = actionToStatus(data.action, existingContract.status);

        const contract = await contractFunctions.contrato.update({
            where: { id: existingContract.id },
            data: { status: nextStatus },
        });

        return res.status(200).json({ contract });
    } catch (err) {
        return handleError(res, err);
    }
};

export const editContract = async (req: Request, res: Response) => {
    try {
        const data = contractActionSchema.parse({ ...req.body, action: req.body.action || "accept" });
        const existingContract = await contractFunctions.contrato.findUnique({
            where: { id: data.id },
        });

        if (!existingContract) {
            return res.status(404).json({ error: "Contrato não encontrado" });
        }

        if (existingContract.status !== "pending") {
            return res.status(409).json({ error: "Apenas contratos pendentes podem ser aceitos" });
        }

        const existingAcceptedContract = await contractFunctions.contrato.findFirst({
            where: {
                alunoId: existingContract.alunoId,
                status: "accepted",
                id: {
                    not: existingContract.id,
                },
            },
        });

        if (existingAcceptedContract) {
            return res.status(409).json({ error: "Este aluno já possui um contrato ativo" });
        }

        const contract = await contractFunctions.contrato.update({
            where: { id: data.id },
            data: { status: "accepted" },
        });

        return res.status(200).json({ contract });
    } catch (err) {
        return handleError(res, err);
    }
};

export const getUserContracts = async (req: Request, res: Response) => {
    try {
        const id = z.coerce.number().int().positive().parse(req.params.id);
        const type = z.coerce.number().int().parse(req.params.type);

        if (type === 0) {
            const contracts = await contractFunctions.contrato.findMany({
                where: { alunoId: id },
                orderBy: { updatedAt: "desc" },
                include: {
                    personal: {
                        select: {
                            id: true,
                            name: true,
                            lastName: true,
                            email: true,
                            bio: true,
                            cargo: true,
                            photoUrl: true,
                            preco: true,
                            especial: true,
                            cidade: true,
                            estado: true,
                        },
                    },
                },
            });

            return res.json(contracts);
        }

        const contracts = await contractFunctions.contrato.findMany({
            where: { personalId: id },
            orderBy: { updatedAt: "desc" },
            include: {
                aluno: {
                    select: {
                        id: true,
                        name: true,
                        lastName: true,
                        email: true,
                        photoUrl: true,
                    },
                },
            },
        });

        return res.json(contracts);
    } catch (err) {
        return handleError(res, err);
    }
};

export const getActiveContracts = async (req: Request, res: Response) => {
    try {
        const id = z.coerce.number().int().positive().parse(req.params.id);
        const type = z.coerce.number().int().parse(req.params.type);
        const status = mapLegacyStatusParam(req.params.status);

        if (type === 0) {
            const contract = await contractFunctions.contrato.findFirst({
                where: {
                    alunoId: id,
                    status,
                },
                orderBy: { updatedAt: "desc" },
                include: {
                    personal: {
                        select: {
                            id: true,
                            name: true,
                            lastName: true,
                            email: true,
                            bio: true,
                            cargo: true,
                            photoUrl: true,
                            preco: true,
                            especial: true,
                            cidade: true,
                            estado: true,
                        },
                    },
                },
            });

            return res.json(contract);
        }

        const contracts = await contractFunctions.contrato.findMany({
            where: {
                personalId: id,
                status,
            },
            orderBy: { updatedAt: "desc" },
            include: {
                aluno: {
                    select: {
                        id: true,
                        name: true,
                        lastName: true,
                        email: true,
                        photoUrl: true,
                    },
                },
            },
        });

        return res.json(contracts);
    } catch (err) {
        return handleError(res, err);
    }
};

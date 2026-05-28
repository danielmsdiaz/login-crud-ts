import { z } from "zod"
import { Prisma } from "@prisma/client";

export const ContractCreateInput = z.object({
    alunoId: z.number(),
    personalId: z.number(),
    status: z.enum(["pending", "accepted", "rejected", "cancelled", "finished"]).optional(),
}) satisfies z.Schema<Prisma.ContratoUncheckedCreateInput>

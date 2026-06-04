CREATE TABLE "avaliacoes" (
    "id" SERIAL NOT NULL,
    "alunoId" INTEGER NOT NULL,
    "personalId" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "avaliacoes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "avaliacoes_alunoId_personalId_key" ON "avaliacoes"("alunoId", "personalId");
CREATE INDEX "avaliacoes_personalId_idx" ON "avaliacoes"("personalId");

ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_personalId_fkey" FOREIGN KEY ("personalId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

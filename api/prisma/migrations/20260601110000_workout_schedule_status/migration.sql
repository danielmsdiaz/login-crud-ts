ALTER TABLE "treinos"
ADD COLUMN "scheduledDate" TIMESTAMP(3),
ADD COLUMN "status" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN "completedAt" TIMESTAMP(3);

CREATE INDEX "treinos_alunoId_scheduledDate_idx" ON "treinos"("alunoId", "scheduledDate");
CREATE INDEX "treinos_personalId_scheduledDate_idx" ON "treinos"("personalId", "scheduledDate");

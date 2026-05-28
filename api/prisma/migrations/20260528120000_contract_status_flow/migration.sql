ALTER TABLE "contratos"
ALTER COLUMN "status" DROP DEFAULT;

ALTER TABLE "contratos"
ALTER COLUMN "status" TYPE TEXT
USING CASE
  WHEN "status" = true THEN 'accepted'
  ELSE 'pending'
END;

ALTER TABLE "contratos"
ALTER COLUMN "status" SET DEFAULT 'pending';

CREATE INDEX "contratos_alunoId_status_idx" ON "contratos"("alunoId", "status");
CREATE INDEX "contratos_personalId_status_idx" ON "contratos"("personalId", "status");

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "npwp" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Client_name_key" ON "Client"("name");

-- Seed default client untuk seluruh cabang lama
INSERT INTO "Client" ("id", "name", "address", "npwp", "createdAt")
VALUES (
    '00000000-0000-4000-8000-000000000001',
    'PT. REKSO NATIONAL FOOD',
    NULL,
    NULL,
    CURRENT_TIMESTAMP
);

-- AlterTable Branch
ALTER TABLE "Branch" ADD COLUMN "clientId" TEXT;

UPDATE "Branch"
SET "clientId" = '00000000-0000-4000-8000-000000000001'
WHERE "clientId" IS NULL;

ALTER TABLE "Branch" ALTER COLUMN "clientId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Branch_clientId_idx" ON "Branch"("clientId");

-- AddForeignKey
ALTER TABLE "Branch"
ADD CONSTRAINT "Branch_clientId_fkey"
FOREIGN KEY ("clientId") REFERENCES "Client"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable PurchaseOrder
ALTER TABLE "PurchaseOrder" ADD COLUMN "clientId" TEXT;

UPDATE "PurchaseOrder" AS po
SET "clientId" = b."clientId"
FROM "Branch" AS b
WHERE po."branchId" = b."id";

UPDATE "PurchaseOrder"
SET "clientId" = '00000000-0000-4000-8000-000000000001'
WHERE "clientId" IS NULL;

ALTER TABLE "PurchaseOrder" ALTER COLUMN "clientId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "PurchaseOrder_clientId_idx" ON "PurchaseOrder"("clientId");

-- AddForeignKey
ALTER TABLE "PurchaseOrder"
ADD CONSTRAINT "PurchaseOrder_clientId_fkey"
FOREIGN KEY ("clientId") REFERENCES "Client"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

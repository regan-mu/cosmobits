-- CreateEnum
CREATE TYPE "ApplicationSource" AS ENUM ('WEBSITE', 'ADMIN');

-- AlterTable
ALTER TABLE "JobApplication" ALTER COLUMN "phone" DROP NOT NULL,
ALTER COLUMN "consentAt" DROP NOT NULL,
ADD COLUMN "source" "ApplicationSource" NOT NULL DEFAULT 'WEBSITE',
ADD COLUMN "addedBy" TEXT;

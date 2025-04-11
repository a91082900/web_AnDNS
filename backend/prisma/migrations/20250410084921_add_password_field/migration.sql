/*
  Warnings:

  - Added the required column `password` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- First add the column allowing NULL
ALTER TABLE "User" ADD COLUMN "password" TEXT;

-- Update existing rows with a default password
UPDATE "User" SET "password" = 'password123';

-- Then make the column NOT NULL
ALTER TABLE "User" ALTER COLUMN "password" SET NOT NULL;

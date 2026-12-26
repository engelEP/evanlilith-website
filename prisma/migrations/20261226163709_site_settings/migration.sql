-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" INTEGER NOT NULL,
    "whatsappNumber" TEXT,
    "contactEmail" TEXT,
    "instagramUrl" TEXT,
    "facebookUrl" TEXT,
    "tiktokUrl" TEXT,
    "heroTitleEs" TEXT NOT NULL,
    "heroTitleEn" TEXT NOT NULL,
    "heroTextEs" TEXT NOT NULL,
    "heroTextEn" TEXT NOT NULL,
    "aboutTextEs" TEXT NOT NULL,
    "aboutTextEn" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

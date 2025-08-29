-- CreateEnum
CREATE TYPE "LearningStyle" AS ENUM ('VISUAL', 'AUDITORY', 'KINESTHETIC', 'READING', 'BALANCED');

-- CreateEnum
CREATE TYPE "DifficultyLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');

-- CreateEnum
CREATE TYPE "PacePreference" AS ENUM ('SLOW', 'MODERATE', 'FAST');

-- CreateEnum
CREATE TYPE "ExplanationStyle" AS ENUM ('CONCISE', 'DETAILED', 'STEP_BY_STEP', 'EXAMPLE_HEAVY');

-- CreateEnum
CREATE TYPE "FeedbackStyle" AS ENUM ('DIRECT', 'ENCOURAGING', 'ANALYTICAL', 'SOCRATIC');

-- CreateEnum
CREATE TYPE "LanguageLevel" AS ENUM ('SIMPLE', 'INTERMEDIATE', 'TECHNICAL', 'ACADEMIC');

-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "learningStyle" "LearningStyle" NOT NULL DEFAULT 'BALANCED',
    "difficultyLevel" "DifficultyLevel" NOT NULL DEFAULT 'INTERMEDIATE',
    "pacePreference" "PacePreference" NOT NULL DEFAULT 'MODERATE',
    "subjectInterests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "learningGoals" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "explanationStyle" "ExplanationStyle" NOT NULL DEFAULT 'DETAILED',
    "feedbackStyle" "FeedbackStyle" NOT NULL DEFAULT 'ENCOURAGING',
    "languageLevel" "LanguageLevel" NOT NULL DEFAULT 'INTERMEDIATE',
    "timeZone" TEXT,
    "studySchedule" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sessionLength" INTEGER NOT NULL DEFAULT 30,
    "isOnboardingComplete" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningAnalytics" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "totalConversations" INTEGER NOT NULL DEFAULT 0,
    "totalMessages" INTEGER NOT NULL DEFAULT 0,
    "totalStudyTime" INTEGER NOT NULL DEFAULT 0,
    "streakDays" INTEGER NOT NULL DEFAULT 0,
    "lastActiveDate" TIMESTAMP(3),
    "averageSessionLength" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "topSubjects" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "completedTopics" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "strugglingAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "skillLevels" JSONB NOT NULL DEFAULT '{}',
    "achievedGoals" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "weaknessPatterns" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "strengthPatterns" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "questionsAsked" INTEGER NOT NULL DEFAULT 0,
    "conceptsLearned" INTEGER NOT NULL DEFAULT 0,
    "problemsSolved" INTEGER NOT NULL DEFAULT 0,
    "helpRequestCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningAnalytics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserProfile_userId_key" ON "UserProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LearningAnalytics_userId_key" ON "LearningAnalytics"("userId");

-- AddForeignKey
ALTER TABLE "UserProfile" ADD CONSTRAINT "UserProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningAnalytics" ADD CONSTRAINT "LearningAnalytics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

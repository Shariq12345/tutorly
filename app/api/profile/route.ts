import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/profile - Get user profile
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.userProfile.findUnique({
      where: {
        userId: session.user.id,
      },
    });

    const analytics = await prisma.learningAnalytics.findUnique({
      where: {
        userId: session.user.id,
      },
    });

    return NextResponse.json({ profile, analytics });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// POST /api/profile - Create or update user profile
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();

    // Create or update profile
    const profile = await prisma.userProfile.upsert({
      where: {
        userId: session.user.id,
      },
      update: {
        learningStyle: data.learningStyle,
        difficultyLevel: data.difficultyLevel,
        pacePreference: data.pacePreference,
        subjectInterests: data.subjectInterests,
        learningGoals: data.customGoal
          ? [...data.learningGoals, data.customGoal]
          : data.learningGoals,
        explanationStyle: data.explanationStyle,
        feedbackStyle: data.feedbackStyle,
        languageLevel: data.languageLevel,
        timeZone: data.timeZone,
        studySchedule: data.studySchedule,
        sessionLength: data.sessionLength,
        isOnboardingComplete: true,
        updatedAt: new Date(),
      },
      create: {
        userId: session.user.id,
        learningStyle: data.learningStyle,
        difficultyLevel: data.difficultyLevel,
        pacePreference: data.pacePreference,
        subjectInterests: data.subjectInterests,
        learningGoals: data.customGoal
          ? [...data.learningGoals, data.customGoal]
          : data.learningGoals,
        explanationStyle: data.explanationStyle,
        feedbackStyle: data.feedbackStyle,
        languageLevel: data.languageLevel,
        timeZone: data.timeZone,
        studySchedule: data.studySchedule,
        sessionLength: data.sessionLength,
        isOnboardingComplete: true,
      },
    });

    // Create analytics record if it doesn't exist
    await prisma.learningAnalytics.upsert({
      where: {
        userId: session.user.id,
      },
      update: {},
      create: {
        userId: session.user.id,
      },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error creating/updating profile:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PATCH /api/profile - Update specific profile fields
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updates = await request.json();

    const profile = await prisma.userProfile.update({
      where: {
        userId: session.user.id,
      },
      data: {
        ...updates,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

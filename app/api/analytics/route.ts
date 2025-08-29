import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/analytics - Get user analytics
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const analytics = await prisma.learningAnalytics.findUnique({
      where: {
        userId: session.user.id,
      },
    });

    if (!analytics) {
      // Create analytics if it doesn't exist
      const newAnalytics = await prisma.learningAnalytics.create({
        data: {
          userId: session.user.id,
        },
      });
      return NextResponse.json(newAnalytics);
    }

    return NextResponse.json(analytics);
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// POST /api/analytics/track - Track learning event
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { event, data } = await request.json();

    // Get current analytics
    const analytics = await prisma.learningAnalytics.findUnique({
      where: {
        userId: session.user.id,
      },
    });

    if (!analytics) {
      return NextResponse.json(
        { error: "Analytics not found" },
        { status: 404 }
      );
    }

    // Update based on event type
    const updateData: Record<string, unknown> = {
      lastActiveDate: new Date(),
      updatedAt: new Date(),
    };

    switch (event) {
      case "conversation_started":
        updateData.totalConversations = analytics.totalConversations + 1;
        break;

      case "message_sent":
        updateData.totalMessages = analytics.totalMessages + 1;
        if (data?.isQuestion) {
          updateData.questionsAsked = analytics.questionsAsked + 1;
        }
        break;

      case "session_completed":
        const sessionTime = data?.duration || 0;
        updateData.totalStudyTime = analytics.totalStudyTime + sessionTime;
        updateData.averageSessionLength =
          (analytics.averageSessionLength * analytics.totalConversations +
            sessionTime) /
          (analytics.totalConversations + 1);
        break;

      case "concept_learned":
        updateData.conceptsLearned = analytics.conceptsLearned + 1;
        if (data?.subject && !analytics.topSubjects.includes(data.subject)) {
          updateData.topSubjects = [...analytics.topSubjects, data.subject];
        }
        break;

      case "problem_solved":
        updateData.problemsSolved = analytics.problemsSolved + 1;
        break;

      case "help_requested":
        updateData.helpRequestCount = analytics.helpRequestCount + 1;
        if (data?.area && !analytics.strugglingAreas.includes(data.area)) {
          updateData.strugglingAreas = [
            ...analytics.strugglingAreas,
            data.area,
          ];
        }
        break;

      case "goal_achieved":
        if (data?.goal && !analytics.achievedGoals.includes(data.goal)) {
          updateData.achievedGoals = [...analytics.achievedGoals, data.goal];
        }
        break;

      case "skill_improved":
        const currentSkills =
          (analytics.skillLevels as Record<string, unknown>) || {};
        if (data?.subject && data?.level) {
          updateData.skillLevels = {
            ...currentSkills,
            [data.subject]: data.level,
          };
        }
        break;

      default:
        return NextResponse.json(
          { error: "Unknown event type" },
          { status: 400 }
        );
    }

    // Update streak calculation
    const today = new Date().toDateString();
    const lastActive = analytics.lastActiveDate?.toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (lastActive === yesterday) {
      updateData.streakDays = analytics.streakDays + 1;
    } else if (lastActive !== today) {
      updateData.streakDays = 1;
    }

    const updatedAnalytics = await prisma.learningAnalytics.update({
      where: {
        userId: session.user.id,
      },
      data: updateData,
    });

    return NextResponse.json(updatedAnalytics);
  } catch (error) {
    console.error("Error tracking analytics:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

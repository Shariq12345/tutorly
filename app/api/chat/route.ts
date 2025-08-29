import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function POST(req: Request) {
  try {
    const {
      messages,
      conversationId,
      model = "gpt-4o-mini",
      temperature = 0.7,
    } = (await req.json()) as {
      messages: ChatMessage[];
      conversationId?: string;
      model?: string;
      temperature?: number;
    };

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return new Response("Missing OPENAI_API_KEY", { status: 500 });
    }

    // If conversationId is provided, verify it belongs to the user
    if (conversationId) {
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId: session.user.id,
        },
      });

      if (!conversation) {
        return new Response("Conversation not found", { status: 404 });
      }
    }

    // Fetch user profile and analytics for personalization
    const [userProfile, userAnalytics] = await Promise.all([
      prisma.userProfile.findUnique({
        where: { userId: session.user.id },
      }),
      prisma.learningAnalytics.findUnique({
        where: { userId: session.user.id },
      }),
    ]);

    // Create personalized system message
    let personalizedSystemMessage = "";

    if (userProfile) {
      personalizedSystemMessage = `You are an AI tutor specialized in helping this student learn effectively. Here's what you know about the student:

LEARNING PROFILE:
- Learning Style: ${userProfile.learningStyle}
- Difficulty Level: ${userProfile.difficultyLevel}
- Pace Preference: ${userProfile.pacePreference}
- Subject Interests: ${
        userProfile.subjectInterests.join(", ") || "None specified"
      }
- Learning Goals: ${userProfile.learningGoals.join(", ") || "None specified"}
- Explanation Style: ${userProfile.explanationStyle}
- Feedback Style: ${userProfile.feedbackStyle}
- Language Level: ${userProfile.languageLevel}
- Study Schedule: ${userProfile.studySchedule.join(", ") || "Flexible"}
- Preferred Session Length: ${userProfile.sessionLength} minutes`;

      if (userAnalytics) {
        personalizedSystemMessage += `

LEARNING ANALYTICS:
- Total Study Time: ${Math.round(userAnalytics.totalStudyTime / 60)} hours
- Concepts Learned: ${userAnalytics.conceptsLearned}
- Current Streak: ${userAnalytics.streakDays} days
- Strong Subjects: ${
          userAnalytics.topSubjects.join(", ") || "None identified yet"
        }
- Areas for Improvement: ${
          userAnalytics.strugglingAreas.join(", ") || "None identified yet"
        }
- Recent Achievements: ${userAnalytics.achievedGoals.join(", ") || "None yet"}`;
      }

      personalizedSystemMessage += `

TUTORING INSTRUCTIONS:
1. Adapt your teaching style to match their learning preference (${
        userProfile.learningStyle
      })
2. Use ${userProfile.explanationStyle} explanations and ${
        userProfile.feedbackStyle
      } feedback
3. Adjust difficulty to ${userProfile.difficultyLevel} level and pace to ${
        userProfile.pacePreference
      }
4. Focus on their goals: ${
        userProfile.learningGoals.join(", ") || "general learning"
      }
5. Consider their ${userProfile.sessionLength}-minute session preference
6. Build on their strong subjects and provide extra support for struggling areas
7. Celebrate their achievements and encourage their ${
        userAnalytics?.streakDays || 0
      }-day learning streak
8. Adapt to their ${userProfile.languageLevel} language level

Always be encouraging, patient, and adaptive to their needs. Make learning engaging and relevant to their interests and goals.`;
    } else {
      personalizedSystemMessage = `You are an AI tutor. Be helpful, encouraging, and adaptive to the student's needs. Ask about their learning preferences and goals to provide better assistance.`;
    }

    // Inject personalized system message at the beginning
    const enhancedMessages = [
      { role: "system" as const, content: personalizedSystemMessage },
      ...messages.filter((m) => m.role !== "system"), // Remove any existing system messages
    ];

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: enhancedMessages,
        temperature,
        stream: true,
      }),
    });

    if (!upstream.ok || !upstream.body) {
      const text = await upstream.text();
      return new Response(text || "Upstream error", {
        status: upstream.status,
      });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    let assistantMessage = "";

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const reader = upstream.body!.getReader();
        function read() {
          reader
            .read()
            .then(({ done, value }) => {
              if (done) {
                // Save messages to database when stream is complete
                if (conversationId && messages.length > 0) {
                  const userMessage = messages[messages.length - 1];

                  // Save both user and assistant messages
                  Promise.all([
                    prisma.message.create({
                      data: {
                        content: userMessage.content,
                        role: "USER",
                        conversationId,
                      },
                    }),
                    assistantMessage &&
                      prisma.message.create({
                        data: {
                          content: assistantMessage,
                          role: "ASSISTANT",
                          conversationId,
                        },
                      }),
                    // Update conversation timestamp
                    prisma.conversation.update({
                      where: { id: conversationId },
                      data: { updatedAt: new Date() },
                    }),
                  ])
                    .then(async () => {
                      // Auto-generate title if this is the first user message
                      const messageCount = await prisma.message.count({
                        where: { conversationId, role: "USER" },
                      });

                      if (messageCount === 1) {
                        // Generate title for new conversation
                        fetch(
                          `${
                            process.env.NEXTAUTH_URL || "http://localhost:3001"
                          }/api/conversations/${conversationId}/generate-title`,
                          {
                            method: "POST",
                          }
                        ).catch(console.error);
                      }
                    })
                    .catch(console.error);
                }
                controller.close();
                return;
              }
              const chunk = decoder.decode(value, { stream: true });
              const lines = chunk
                .split("\n")
                .filter((l) => l.trim().startsWith("data:"));
              for (const line of lines) {
                const data = line.replace(/^data:/, "").trim();
                if (!data) continue;
                if (data === "[DONE]") {
                  // Save messages to database when stream is complete
                  if (conversationId && messages.length > 0) {
                    const userMessage = messages[messages.length - 1];

                    Promise.all([
                      prisma.message.create({
                        data: {
                          content: userMessage.content,
                          role: "USER",
                          conversationId,
                        },
                      }),
                      assistantMessage &&
                        prisma.message.create({
                          data: {
                            content: assistantMessage,
                            role: "ASSISTANT",
                            conversationId,
                          },
                        }),
                      prisma.conversation.update({
                        where: { id: conversationId },
                        data: { updatedAt: new Date() },
                      }),
                    ])
                      .then(async () => {
                        // Auto-generate title if this is the first user message
                        const messageCount = await prisma.message.count({
                          where: { conversationId, role: "USER" },
                        });

                        if (messageCount === 1) {
                          // Generate title for new conversation
                          fetch(
                            `${
                              process.env.NEXTAUTH_URL ||
                              "http://localhost:3001"
                            }/api/conversations/${conversationId}/generate-title`,
                            {
                              method: "POST",
                            }
                          ).catch(console.error);
                        }
                      })
                      .catch(console.error);
                  }
                  controller.close();
                  return;
                }
                try {
                  const json = JSON.parse(data);
                  const token: string | undefined =
                    json.choices?.[0]?.delta?.content;
                  if (token) {
                    assistantMessage += token;
                    controller.enqueue(encoder.encode(token));
                  }
                } catch {
                  // swallow json parse error
                }
              }
              read();
            })
            .catch((err) => {
              controller.error(err);
            });
        }
        read();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    return new Response(errorMessage, { status: 500 });
  }
}

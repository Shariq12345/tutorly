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

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages,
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
                } catch (e) {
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
  } catch (e: any) {
    return new Response(e?.message || "Unknown error", { status: 500 });
  }
}

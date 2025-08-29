import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/conversations/[id]/generate-title - Generate a title for a conversation
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the conversation with its first few messages
    const conversation = await prisma.conversation.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        messages: {
          take: 3,
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    if (conversation.messages.length === 0) {
      return NextResponse.json(
        { error: "No messages to generate title from" },
        { status: 400 }
      );
    }

    // Get the first user message
    const firstUserMessage = conversation.messages.find(
      (m) => m.role === "USER"
    );

    if (!firstUserMessage) {
      return NextResponse.json(
        { error: "No user message found" },
        { status: 400 }
      );
    }

    // Generate a title using OpenAI
    if (!process.env.OPENAI_API_KEY) {
      // Fallback: generate title from first few words
      const title = firstUserMessage.content
        .split(" ")
        .slice(0, 4)
        .join(" ")
        .substring(0, 50);

      await prisma.conversation.update({
        where: { id },
        data: { title: title || "New Chat" },
      });

      return NextResponse.json({ title: title || "New Chat" });
    }

    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content:
                  "Generate a short, descriptive title (max 50 characters) for this conversation based on the user's first message. The title should be concise and capture the main topic or question.",
              },
              {
                role: "user",
                content: firstUserMessage.content,
              },
            ],
            max_tokens: 20,
            temperature: 0.3,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate title");
      }

      const data = await response.json();
      const generatedTitle =
        data.choices?.[0]?.message?.content?.trim() || "New Chat";

      // Update the conversation title
      await prisma.conversation.update({
        where: { id },
        data: { title: generatedTitle.substring(0, 50) },
      });

      return NextResponse.json({ title: generatedTitle.substring(0, 50) });
    } catch (error) {
      // Fallback: generate title from first few words
      const title = firstUserMessage.content
        .split(" ")
        .slice(0, 4)
        .join(" ")
        .substring(0, 50);

      await prisma.conversation.update({
        where: { id },
        data: { title: title || "New Chat" },
      });

      return NextResponse.json({ title: title || "New Chat" });
    }
  } catch (error) {
    console.error("Error generating title:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

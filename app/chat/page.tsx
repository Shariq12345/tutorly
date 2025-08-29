"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChatPanel } from "@/components/chat/chat-panel";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { WelcomeScreen } from "@/components/chat/welcome-screen";
import { TopBarSignOut } from "@/components/auth/topbar-signout";
import { ModeToggle } from "@/components/mode-toggle";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ConversationData {
  id: string;
  title: string;
  messages: {
    id: string;
    content: string;
    role: "USER" | "ASSISTANT";
    createdAt: string;
  }[];
}

export default function ChatPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentConversationId, setCurrentConversationId] = useState<
    string | undefined
  >();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  // Check for conversation ID in URL
  useEffect(() => {
    const conversationId = searchParams.get("c");
    const initialMessage = searchParams.get("initial");

    if (conversationId) {
      setCurrentConversationId(conversationId);
      loadConversation(conversationId, initialMessage);
    }
  }, [searchParams]);

  const loadConversation = async (
    conversationId: string,
    initialMessage?: string | null
  ) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/conversations/${conversationId}`);
      if (response.ok) {
        const conversation: ConversationData = await response.json();
        const formattedMessages: Message[] = conversation.messages.map(
          (msg) => ({
            role: msg.role.toLowerCase() as "user" | "assistant",
            content: msg.content,
          })
        );
        setMessages(formattedMessages);

        // If there's an initial message and no existing messages, we'll let ChatPanel handle it
        if (initialMessage && formattedMessages.length === 0) {
          // Remove the initial param from URL to clean it up
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("initial");
          window.history.replaceState({}, "", newUrl.toString());
        }
      } else {
        // Conversation not found, create new one
        handleNewConversation();
      }
    } catch (error) {
      console.error("Error loading conversation:", error);
      handleNewConversation();
    } finally {
      setLoading(false);
    }
  };

  const handleConversationSelect = (conversationId: string) => {
    router.push(`/chat?c=${conversationId}`);
  };

  const handleNewConversation = async () => {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: "New Chat" }),
      });

      if (response.ok) {
        const newConversation = await response.json();
        setMessages([]);
        router.push(`/chat?c=${newConversation.id}`);
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
    }
  };

  const handleStartWithMessage = async (initialMessage: string) => {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: "New Chat" }),
      });

      if (response.ok) {
        const newConversation = await response.json();
        // Navigate to the new conversation with initial message as query param
        router.push(
          `/chat?c=${newConversation.id}&initial=${encodeURIComponent(
            initialMessage
          )}`
        );
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
    }
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <ChatSidebar
        currentConversationId={currentConversationId}
        onConversationSelect={handleConversationSelect}
        onNewConversation={handleNewConversation}
        className="w-80"
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="flex items-center justify-between p-4 border-b bg-card">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold">Tutorly AI</h1>
          </div>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <TopBarSignOut />
          </div>
        </div>

        {/* Chat Panel */}
        <div className="flex-1 bg-gradient-to-br from-background via-background to-muted/50 dark:from-background dark:via-background dark:to-muted/30">
          {currentConversationId ? (
            <ChatPanel
              conversationId={currentConversationId}
              initialMessages={messages}
              loading={loading}
              initialMessage={searchParams.get("initial")}
            />
          ) : (
            <WelcomeScreen
              onNewConversation={handleNewConversation}
              onStartWithMessage={handleStartWithMessage}
            />
          )}
        </div>
      </div>
    </div>
  );
}

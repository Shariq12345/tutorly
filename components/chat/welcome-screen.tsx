"use client";

import { Button } from "@/components/ui/button";
import { MessageSquare, Plus } from "lucide-react";

interface WelcomeScreenProps {
  onNewConversation: () => void;
  onStartWithMessage?: (message: string) => void;
}

const quickStarters = [
  "Explain a concept I'm struggling with",
  "Help me solve this problem step-by-step",
  "Quiz me on what I just learned",
  "Teach me something new today",
];

export function WelcomeScreen({
  onNewConversation,
  onStartWithMessage,
}: WelcomeScreenProps) {
  const handleQuickStart = (message: string) => {
    if (onStartWithMessage) {
      onStartWithMessage(message);
    } else {
      onNewConversation();
    }
  };

  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-lg text-center space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/10">
            <MessageSquare className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              Ready to learn?
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Start a conversation with your AI tutor
            </p>
          </div>
        </div>

        {/* Quick Start Options */}
        <div className="space-y-3">
          {quickStarters.map((starter, index) => (
            <button
              key={index}
              onClick={() => handleQuickStart(starter)}
              className="w-full p-3 sm:p-4 text-left bg-muted/30 hover:bg-muted/50 rounded-lg transition-colors border border-transparent hover:border-border text-sm sm:text-base"
            >
              <span className="text-muted-foreground">💬</span>
              <span className="ml-3">{starter}</span>
            </button>
          ))}
        </div>

        {/* Main CTA */}
        <div className="pt-2">
          <Button
            onClick={onNewConversation}
            size="lg"
            className="w-full sm:w-auto sm:min-w-[200px]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Start New Chat
          </Button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  MessageSquare,
  BookOpen,
  Brain,
  Lightbulb,
  Plus,
  ArrowRight,
} from "lucide-react";

interface WelcomeScreenProps {
  onNewConversation: () => void;
  onStartWithMessage?: (message: string) => void;
}

const suggestions = [
  {
    icon: BookOpen,
    title: "Explain a concept",
    description: "Help me understand calculus derivatives",
  },
  {
    icon: Brain,
    title: "Solve a problem",
    description: "Walk me through this physics equation",
  },
  {
    icon: Lightbulb,
    title: "Learn something new",
    description: "Teach me about machine learning basics",
  },
];

export function WelcomeScreen({
  onNewConversation,
  onStartWithMessage,
}: WelcomeScreenProps) {
  const handleSuggestionClick = (description: string) => {
    // Start with the suggested message if callback is provided
    if (onStartWithMessage) {
      onStartWithMessage(description);
    } else {
      onNewConversation();
    }
  };

  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="w-full max-w-2xl text-center space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome to Tutorly AI
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            Your personalized AI tutor is ready to help you learn anything.
            Start a conversation or try one of these suggestions.
          </p>
        </div>

        {/* Suggestions */}
        <div className="grid gap-4 md:grid-cols-3">
          {suggestions.map((suggestion, index) => {
            const Icon = suggestion.icon;
            return (
              <Card
                key={index}
                className="cursor-pointer transition-all hover:shadow-md hover:scale-105 group"
                onClick={() => handleSuggestionClick(suggestion.description)}
              >
                <CardContent className="p-6 text-left">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <h3 className="font-semibold text-sm">
                        {suggestion.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {suggestion.description}
                      </p>
                      <div className="flex items-center text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        Try this
                        <ArrowRight className="w-3 h-3 ml-1" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* New Chat Button */}
        <div className="pt-4">
          <Button
            onClick={onNewConversation}
            size="lg"
            className="min-w-[200px]"
          >
            <Plus className="w-4 h-4 mr-2" />
            Start New Chat
          </Button>
        </div>

        {/* Features */}
        <div className="pt-8 border-t">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-muted-foreground">
            <div className="text-center">
              <div className="font-medium text-foreground mb-1">
                Personalized Learning
              </div>
              <div>Adapts to your learning style and pace</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-foreground mb-1">
                Instant Feedback
              </div>
              <div>Get immediate help with explanations</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-foreground mb-1">
                All Subjects
              </div>
              <div>Math, science, languages, and more</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

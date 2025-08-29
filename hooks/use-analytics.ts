import { useCallback } from "react";

interface AnalyticsEvent {
  event: string;
  data?: any;
}

export function useAnalytics() {
  const track = useCallback(async (event: string, data?: any) => {
    try {
      await fetch("/api/analytics/track", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ event, data }),
      });
    } catch (error) {
      console.error("Failed to track analytics:", error);
    }
  }, []);

  return { track };
}

// Analytics event types for better type safety
export const AnalyticsEvents = {
  CONVERSATION_STARTED: "conversation_started",
  MESSAGE_SENT: "message_sent",
  SESSION_COMPLETED: "session_completed",
  CONCEPT_LEARNED: "concept_learned",
  PROBLEM_SOLVED: "problem_solved",
  HELP_REQUESTED: "help_requested",
  GOAL_ACHIEVED: "goal_achieved",
  SKILL_IMPROVED: "skill_improved",
} as const;

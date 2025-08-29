"use client";

import { useState } from "react";
import { OnboardingFlow } from "./onboarding-flow";

interface OnboardingData {
  learningStyle: string;
  difficultyLevel: string;
  pacePreference: string;
  subjectInterests: string[];
  learningGoals: string[];
  customGoal: string;
  explanationStyle: string;
  feedbackStyle: string;
  languageLevel: string;
  sessionLength: number;
  studySchedule: string[];
}

export function OnboardingTest() {
  const [isComplete, setIsComplete] = useState(false);
  const [savedData, setSavedData] = useState<OnboardingData | null>(null);

  const handleComplete = (data?: OnboardingData) => {
    console.log("Onboarding completed with data:", data);
    setSavedData(data || null);
    setIsComplete(true);
  };

  const handleSkip = () => {
    console.log("Onboarding skipped");
    setIsComplete(true);
  };

  const resetOnboarding = () => {
    setIsComplete(false);
    setSavedData(null);
  };

  if (isComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-2xl w-full space-y-6 text-center">
          <h1 className="text-3xl font-bold text-green-600">
            🎉 Onboarding Complete!
          </h1>
          <p className="text-muted-foreground">
            Your learning profile has been saved to the database.
          </p>
          {savedData && (
            <div className="bg-muted p-6 rounded-lg text-left">
              <h3 className="font-semibold mb-2">Saved Profile Data:</h3>
              <pre className="text-sm overflow-auto">
                {JSON.stringify(savedData, null, 2)}
              </pre>
            </div>
          )}
          <button
            onClick={resetOnboarding}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Test Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <OnboardingFlow
      onComplete={handleComplete}
      onSkip={handleSkip}
      isEditMode={false}
    />
  );
}

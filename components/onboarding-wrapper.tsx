"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

interface OnboardingWrapperProps {
  children: React.ReactNode;
}

export function OnboardingWrapper({ children }: OnboardingWrapperProps) {
  const { data: session, status } = useSession();
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (status === "loading") return;

      if (!session?.user) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/profile");
        if (response.ok) {
          const data = await response.json();
          // Check if profile exists and is complete
          const isComplete = data.profile?.isOnboardingComplete || false;
          setNeedsOnboarding(!isComplete);
        } else {
          // Profile doesn't exist, needs onboarding
          setNeedsOnboarding(true);
        }
      } catch (error) {
        console.error("Error checking onboarding status:", error);
        setNeedsOnboarding(true);
      } finally {
        setIsLoading(false);
      }
    };

    checkOnboardingStatus();
  }, [session, status]);

  const handleOnboardingComplete = async () => {
    // Re-check the onboarding status after completion
    try {
      const response = await fetch("/api/profile");
      if (response.ok) {
        const data = await response.json();
        const isComplete = data.profile?.isOnboardingComplete || false;
        setNeedsOnboarding(!isComplete);
      } else {
        setNeedsOnboarding(false); // Assume completed if we can't check
      }
    } catch (error) {
      console.error("Error checking status after completion:", error);
      setNeedsOnboarding(false); // Assume completed if we can't check
    }
  };

  // Still loading session or onboarding status
  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Not authenticated, show children (login page, etc.)
  if (!session?.user) {
    return <>{children}</>;
  }

  // Authenticated but needs onboarding
  if (needsOnboarding) {
    return (
      <OnboardingFlow
        onComplete={handleOnboardingComplete}
        onSkip={handleOnboardingComplete}
      />
    );
  }

  // Authenticated and onboarding complete
  return <>{children}</>;
}

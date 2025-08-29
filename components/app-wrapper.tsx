"use client";

import { OnboardingWrapper } from "./onboarding-wrapper";
import { Navigation } from "./navigation";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

interface AppWrapperProps {
  children: React.ReactNode;
}

export function AppWrapper({ children }: AppWrapperProps) {
  const { data: session } = useSession();
  const pathname = usePathname();

  // Don't show navigation on auth pages
  const isAuthPage = pathname?.startsWith("/auth/") || pathname === "/";
  const showNavigation = session?.user && !isAuthPage;

  return (
    <OnboardingWrapper>
      {showNavigation && <Navigation />}
      <main className={showNavigation ? "" : "min-h-screen"}>{children}</main>
    </OnboardingWrapper>
  );
}

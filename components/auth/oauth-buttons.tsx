"use client";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export function OAuthButtons() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/chat";

  return (
    <div className="grid gap-3">
      <button
        onClick={() => signIn("google", { callbackUrl })}
        className="w-full h-11 rounded-md bg-white/5 hover:bg-white/10 text-sm font-medium border border-white/10 transition"
      >
        Continue with Google
      </button>
      <button
        onClick={() => signIn("github", { callbackUrl })}
        className="w-full h-11 rounded-md bg-white/5 hover:bg-white/10 text-sm font-medium border border-white/10 transition"
      >
        Continue with GitHub
      </button>
    </div>
  );
}

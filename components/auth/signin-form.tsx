"use client";
import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";

export function SignInForm() {
  const search = useSearchParams();
  const callbackUrl = search.get("callbackUrl") || "/chat";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl,
      });
      if (res?.error) setError("Invalid credentials");
      else if (res?.ok) window.location.href = callbackUrl;
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-border bg-card/60 backdrop-blur-xl p-6 shadow-xl space-y-5"
    >
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to continue learning.
        </p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-3 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="you@example.com"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium">Password</label>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-11 px-3 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="••••••••"
          />
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <button
          disabled={pending}
          className="w-full h-11 rounded-md bg-gradient-to-r from-primary/90 via-primary to-primary/70 text-primary-foreground text-sm font-medium shadow hover:opacity-90 transition flex items-center justify-center disabled:opacity-70"
        >
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Sign In
        </button>
      </div>
      <p className="text-[11px] text-muted-foreground text-center">
        By continuing you agree to our Terms & Privacy.
      </p>
    </form>
  );
}

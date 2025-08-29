"use client";
import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";

export function SignUpForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/chat";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    startTransition(async () => {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: "Error" }));
        setError(data.error || "Registration failed");
      } else {
        setSuccess(true);
        // Auto sign-in after successful registration
        setTimeout(async () => {
          const signInRes = await signIn("credentials", {
            redirect: false,
            email,
            password,
            callbackUrl,
          });
          if (signInRes?.ok) {
            window.location.href = callbackUrl;
          }
        }, 1000);
      }
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-border bg-card/60 backdrop-blur-xl p-6 shadow-xl space-y-5"
    >
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Create account</h1>
        <p className="text-sm text-muted-foreground">
          Start your personalized tutoring.
        </p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="Jane Learner"
          />
        </div>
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
            minLength={8}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-11 px-3 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="At least 8 characters"
          />
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        {success && (
          <p className="text-xs text-emerald-600">
            Account created successfully! Signing you in...
          </p>
        )}
        <button
          disabled={pending}
          className="w-full h-11 rounded-md bg-gradient-to-r from-primary/90 via-primary to-primary/70 text-primary-foreground text-sm font-medium shadow hover:opacity-90 transition flex items-center justify-center disabled:opacity-70"
        >
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Sign Up
        </button>
      </div>
      <p className="text-[11px] text-muted-foreground text-center">
        Already have an account?{" "}
        <a href="/signin" className="text-primary hover:underline">
          Sign in
        </a>
      </p>
    </form>
  );
}

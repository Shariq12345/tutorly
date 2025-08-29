"use client";
import { signOut } from "next-auth/react";

export function TopBarSignOut() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/signin" })}
      className="text-xs px-3 py-2 rounded-md bg-muted hover:bg-muted/70 border border-border transition"
    >
      Sign out
    </button>
  );
}

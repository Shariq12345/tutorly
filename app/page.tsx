import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="space-y-4 max-w-2xl">
        <h1 className="bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-4xl font-semibold tracking-tight text-transparent md:text-5xl">
          Personalized AI Tutoring
        </h1>
        <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
          Tutorly helps you learn faster with adaptive explanations, follow-up
          questions, and contextual guidance. Start a session and ask
          anything—math proofs, coding help, exam prep, or concept reviews.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/chat">Open Chat</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a
              href="https://openai.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              How it works
            </a>
          </Button>
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground">
        AI can be inaccurate. Always verify critical info.
      </p>
    </main>
  );
}

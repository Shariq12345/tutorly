import { SignUpForm } from "@/components/auth/signup-form";

export const metadata = { title: "Sign Up - Tutorly" };

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/40 px-4">
      <div className="w-full max-w-md">
        <SignUpForm />
      </div>
    </div>
  );
}

import { SignInForm } from "@/components/auth/signin-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";

export const metadata = { title: "Sign In - Tutorly" };

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/40 px-4">
      <div className="w-full max-w-md space-y-6">
        <SignInForm />
        <OAuthButtons />
        <p className="text-center text-xs text-muted-foreground">
          Need an account?{" "}
          <a className="text-primary hover:underline" href="/signup">
            Sign up
          </a>
        </p>
      </div>
    </div>
  );
}

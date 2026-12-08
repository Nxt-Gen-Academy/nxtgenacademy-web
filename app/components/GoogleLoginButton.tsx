"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface GoogleLoginButtonProps {
  callbackURL?: string;
  label?: string;
  variant?: "full" | "icon";
  disabled?: boolean;
  onBeforeSignIn?: () => void;
  onError?: (message: string) => void;
  className?: string;
}

export default function GoogleLoginButton({
  callbackURL = "/dashboard",
  label = "Continue with Google",
  variant = "full",
  disabled = false,
  onBeforeSignIn,
  onError,
  className,
}: GoogleLoginButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onError?.(
        "Supabase Auth is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env."
      );
      return;
    }

    setIsLoading(true);
    try {
      onBeforeSignIn?.();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        callbackURL
      )}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (error) {
        onError?.(error.message || "Google authentication failed.");
        setIsLoading(false);
      }
    } catch (err) {
      console.error("Supabase Google Sign-In Error:", err);
      onError?.("Google authentication failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled || isLoading}
      onClick={handleGoogleSignIn}
      aria-label={label}
      className={cn(
        variant === "icon"
          ? "h-11 w-11 rounded-full p-0 border-border bg-card hover:bg-muted shadow-xs"
          : "w-full h-11 rounded-xl border-border bg-card hover:bg-muted font-medium text-foreground flex items-center justify-center gap-2.5 shadow-xs",
        "cursor-pointer transition-all",
        className
      )}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            d="M23.49 12.27c0-.86-.07-1.49-.22-2.14H12v4.03h6.81c-.14 1-.9 2.51-2.58 3.52l-.02.14 3.56 2.76.25.03c2.34-2.16 3.47-5.34 3.47-8.34z"
            fill="#4285F4"
          />
          <path
            d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.79-2.94c-1.01.7-2.37 1.2-4.16 1.2-3.17 0-5.85-2.08-6.81-4.96l-.13.01-3.69 2.85-.04.12C3.3 21.16 7.38 24 12 24z"
            fill="#34A853"
          />
          <path
            d="M5.19 14.39a7.4 7.4 0 0 1-.38-2.39c0-.83.15-1.63.36-2.39l-.01-.16-3.74-2.9-.12.06A11.99 11.99 0 0 0 0 12c0 1.94.47 3.77 1.3 5.39l3.89-2.99z"
            fill="#FBBC05"
          />
          <path
            d="M12 4.75c2.33 0 3.9 1 4.8 1.84l3.51-3.42C17.95 1 15.24 0 12 0 7.38 0 3.3 2.83 1.3 6.61l3.86 2.99c.96-2.88 3.64-4.85 6.84-4.85z"
            fill="#EA4335"
          />
        </svg>
      )}
      {variant === "full" && (
        <span>{isLoading ? "Redirecting to Google..." : label}</span>
      )}
    </Button>
  );
}

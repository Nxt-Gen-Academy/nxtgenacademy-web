"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuthSession } from "@/lib/use-auth-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import GoogleLoginButton from "@/app/components/GoogleLoginButton";
import { signInSchema, type SignInFormValues } from "../schemas";

function PasswordInput({
  value,
  onChange,
  onBlur,
  name,
  disabled,
  placeholder = "••••••••",
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
  name: string;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        className="h-11 rounded-xl border-border bg-background px-3.5 pr-10 text-sm"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function SignInFormFields({
  onError,
  onSuccess,
}: {
  onError: (msg: string) => void;
  onSuccess: () => void;
}) {
  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: SignInFormValues) => {
    onError("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onError(
        "Supabase Auth is not configured. Please check your environment variables."
      );
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        const isSuspended =
          error.code === "user_banned" ||
          error.message?.toLowerCase().includes("banned");

        onError(
          isSuspended
            ? "Your account has been suspended. Please contact your academy administrator to reactivate access."
            : error.message || "Invalid email or password. Please try again."
        );
        return;
      }

      if (data.user) {
        const { data: roleRow } = await supabase
          .from("user_roles")
          .select("active")
          .eq("user_id", data.user.id)
          .maybeSingle();

        if (!roleRow?.active) {
          await supabase.auth.signOut();
          onError(
            roleRow
              ? "Your account has been suspended. Please contact your academy administrator to reactivate access."
              : "Your account is not active in NxtGen Academy yet. Please contact your academy administrator."
          );
          return;
        }
      }

      toast.success("Signed in successfully!");
      onSuccess();
    } catch (err) {
      console.error("Sign-in error:", err);
      onError("Unable to sign in right now. Please try again.");
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Email
              </FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="name@example.com"
                  disabled={isSubmitting}
                  className="h-11 rounded-xl border-border bg-background px-3.5 text-sm"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Password
              </FormLabel>
              <FormControl>
                <PasswordInput
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 cursor-pointer mt-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Signing in...
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>
    </Form>
  );
}

export default function AuthForm({
  accessPending = false,
}: {
  accessPending?: boolean;
}) {
  const router = useRouter();
  const { data: session, isPending } = useAuthSession();
  const [authError, setAuthError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (!accessPending && !isPending && session?.user) {
      router.replace("/dashboard");
    }
  }, [accessPending, session, isPending, router]);

  const handleSuccess = () => {
    router.push("/dashboard");
    router.refresh();
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      router.replace("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="lg:col-span-6 p-4 sm:p-8 lg:p-12 flex flex-col justify-between">
      {/* Brand Header */}
      <div className="flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <Image
            src="/logo.png"
            alt="NxtGen Academy"
            width={40}
            height={40}
            priority
            className="h-9 w-auto object-contain rounded-lg"
          />
          <span className="font-heading text-lg font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
            NxtGen Academy
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          Back to home
        </Link>
      </div>

      {/* Form Container */}
      <div className="my-10 w-full max-w-md">
        <div className="mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Sign in with your invited NxtGen Academy account
          </p>
        </div>

        {accessPending && (
          <div className="mb-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-foreground space-y-2.5">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-900 dark:text-amber-200">
                  Access pending or suspended
                </p>
                <p className="mt-0.5 text-muted-foreground leading-relaxed">
                  Your account is not active in NxtGen Academy yet. Please
                  contact your academy administrator for an invitation or
                  reactivation.
                </p>
              </div>
            </div>
            {session?.user && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="h-8 text-xs cursor-pointer"
              >
                {isSigningOut ? "Signing out..." : "Sign out & switch account"}
              </Button>
            )}
          </div>
        )}

        {authError && (
          <div className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
            {authError}
          </div>
        )}

        <SignInFormFields onError={setAuthError} onSuccess={handleSuccess} />

        {/* Divider */}
        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          <span>OR</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {/* Modular Google Login Component */}
        <GoogleLoginButton
          callbackURL="/dashboard"
          label="Continue with Google"
          onError={(msg) => setAuthError(msg)}
        />
      </div>

      {/* Invite-only footer note */}
      <div className="text-left text-xs text-muted-foreground leading-relaxed">
        Access to NxtGen Academy is by invitation only. Check your email for an
        academy invite link or contact your program administrator.
      </div>
    </div>
  );
}

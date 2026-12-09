"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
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
import {
  signInSchema,
  signUpSchema,
  type SignInFormValues,
  type SignUpFormValues,
} from "../schemas";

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
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        onError(
          error.message || "Invalid email or password. Please try again."
        );
        return;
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
              <div className="flex items-center justify-between">
                <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Password
                </FormLabel>
                <button
                  type="button"
                  onClick={() =>
                    toast.info(
                      "Please contact info@nxtgenacademy.co.in or sign in with Google."
                    )
                  }
                  className="text-xs font-medium text-primary hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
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
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 shadow-md shadow-primary/20 cursor-pointer mt-2"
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

function SignUpFormFields({
  onError,
  onSuccess,
}: {
  onError: (msg: string) => void;
  onSuccess: () => void;
}) {
  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: SignUpFormValues) => {
    onError("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      onError(
        "Supabase Auth is not configured. Please check your environment variables."
      );
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          data: {
            full_name: values.name.trim(),
            name: values.name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            "/dashboard"
          )}`,
        },
      });

      if (error) {
        onError(
          error.message || "Unable to create account. Please try again."
        );
        return;
      }

      if (data.session) {
        toast.success("Account created! Redirecting to dashboard...");
        onSuccess();
      } else {
        toast.success(
          "Account created! Please check your email to confirm your account."
        );
      }
    } catch (err) {
      console.error("Create account error:", err);
      onError("Unable to create account right now. Please try again.");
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
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Full Name
              </FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder="Jane Doe"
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

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Confirm Password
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
          className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 shadow-md shadow-primary/20 cursor-pointer mt-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>
    </Form>
  );
}

export default function AuthForm() {
  const router = useRouter();
  const { data: session, isPending } = useAuthSession();
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/dashboard");
    }
  }, [session, isPending, router]);

  const handleSuccess = () => {
    router.push("/dashboard");
    router.refresh();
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
            {isSignUp ? "Create an account" : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {isSignUp
              ? "Enter your details to start your NxtGen journey"
              : "Please enter your account details"}
          </p>
        </div>

        {authError && (
          <div className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
            {authError}
          </div>
        )}

        {isSignUp ? (
          <SignUpFormFields
            key="signup"
            onError={setAuthError}
            onSuccess={handleSuccess}
          />
        ) : (
          <SignInFormFields
            key="signin"
            onError={setAuthError}
            onSuccess={handleSuccess}
          />
        )}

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

      {/* Bottom Toggle */}
      <div className="text-left text-sm text-muted-foreground">
        {isSignUp ? "Already have an account?" : "New to NxtGen Academy?"}{" "}
        <button
          type="button"
          onClick={() => {
            setIsSignUp((prev) => !prev);
            setAuthError("");
          }}
          className="font-semibold text-primary hover:underline cursor-pointer"
        >
          {isSignUp ? "Sign in" : "Create an account"}
        </button>
      </div>
    </div>
  );
}

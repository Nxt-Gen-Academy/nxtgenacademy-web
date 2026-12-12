"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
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

const setPasswordSchema = z
  .object({
    password: z
      .string()
      .min(10, "Password must be at least 10 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type SetPasswordValues = z.infer<typeof setPasswordSchema>;

export default function SetPasswordForm({ email }: { email: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");

  const form = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: SetPasswordValues) => {
    setServerError("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setServerError("Authentication service is not configured.");
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      });

      if (error) {
        setServerError(error.message || "Could not update password.");
        return;
      }

      toast.success("Password set! Welcome to NxtGen Academy.");
      router.replace("/dashboard/overview");
      router.refresh();
    } catch {
      setServerError("Unable to set password right now. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md space-y-8">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <Image
            src="/logo.png"
            alt="NxtGen Academy"
            width={36}
            height={36}
            className="h-8 w-auto object-contain rounded-lg"
          />
          <span className="font-heading text-base font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
            NxtGen Academy
          </span>
        </Link>

        <div className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <KeyRound className="h-5 w-5" />
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
            Set your password
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {email
              ? `Create a strong password for ${email} to finish setting up your NxtGen account.`
              : "Create a strong password to finish setting up your NxtGen account."}
          </p>
        </div>

        {serverError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
            {serverError}
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    New Password
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="At least 10 characters"
                        disabled={isSubmitting}
                        className="h-11 rounded-xl border-border bg-background px-3.5 pr-10 text-sm"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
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
                    <div className="relative">
                      <Input
                        type={showConfirm ? "text" : "password"}
                        placeholder="Re-enter your password"
                        disabled={isSubmitting}
                        className="h-11 rounded-xl border-border bg-background px-3.5 pr-10 text-sm"
                        {...field}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        aria-label={
                          showConfirm ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {showConfirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-auto h-11 px-6 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 shadow-md shadow-primary/20 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving password...
                </>
              ) : (
                "Save Password & Go to Dashboard"
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}

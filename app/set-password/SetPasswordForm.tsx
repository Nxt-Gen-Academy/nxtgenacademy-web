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

export interface InitialOnboardingProfile {
  full_name: string;
  experience: string;
  domain: string;
  target_role: string;
  skills: string;
}

const onboardingSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name must be 120 characters or fewer."),
    target_role: z
      .string()
      .trim()
      .min(2, "Please enter your target role.")
      .max(120, "Target role must be 120 characters or fewer."),
    experience: z.string().trim().max(200).optional().or(z.literal("")),
    domain: z.string().trim().max(200).optional().or(z.literal("")),
    skills: z.string().trim().max(500).optional().or(z.literal("")),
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

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

export default function SetPasswordForm({
  email,
  initialProfile,
}: {
  email: string;
  initialProfile: InitialOnboardingProfile;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState("");

  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      full_name: initialProfile.full_name,
      target_role: initialProfile.target_role,
      experience: initialProfile.experience,
      domain: initialProfile.domain,
      skills: initialProfile.skills,
      password: "",
      confirmPassword: "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = async (values: OnboardingFormValues) => {
    setServerError("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setServerError("Authentication service is not configured.");
      return;
    }

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setServerError("Your session expired. Please sign in again.");
        return;
      }

      const { error: passwordError } = await supabase.auth.updateUser({
        password: values.password,
        data: { full_name: values.full_name.trim() },
      });

      if (passwordError) {
        setServerError(passwordError.message || "Could not update password.");
        return;
      }

      const parsedSkills = (values.skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        full_name: values.full_name.trim(),
        experience: values.experience?.trim() || null,
        domain: values.domain?.trim() || null,
        target_role: values.target_role.trim(),
        skills: parsedSkills,
        updated_at: new Date().toISOString(),
      });

      if (profileError) {
        setServerError(
          profileError.message || "Could not save your career profile."
        );
        return;
      }

      toast.success("Account setup complete! Welcome to NxtGen Academy.");
      router.replace("/dashboard/overview");
      router.refresh();
    } catch {
      setServerError("Unable to complete setup right now. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg space-y-8">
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
            Complete your account setup
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {email
              ? `Set a strong password and personalize your career profile for ${email}.`
              : "Set a strong password and personalize your career profile."}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Full Name <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Aarav Sharma"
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
                name="target_role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Target Role <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. AI Product Manager"
                        disabled={isSubmitting}
                        className="h-11 rounded-xl border-border bg-background px-3.5 text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="experience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Experience
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. 4 years in analytics"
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
                name="domain"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Domain / Industry
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Healthcare, Finance, IT"
                        disabled={isSubmitting}
                        className="h-11 rounded-xl border-border bg-background px-3.5 text-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="skills"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Current Skills (comma-separated)
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Excel, SQL, stakeholder management"
                      disabled={isSubmitting}
                      className="h-11 rounded-xl border-border bg-background px-3.5 text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border/70">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      New Password <span className="text-destructive">*</span>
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
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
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
                      Confirm Password <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showConfirm ? "text" : "password"}
                          placeholder="Re-enter password"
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
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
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
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-auto h-11 px-7 bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving profile &amp; password...
                </>
              ) : (
                "Save Profile & Go to Dashboard"
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}

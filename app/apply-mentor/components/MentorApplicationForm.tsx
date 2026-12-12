"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { ArrowRight, Loader2, ShieldCheck, UserCheck } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EXPERTISE_OPTIONS } from "../data";
import { mentorFormSchema, type MentorFormValues } from "../schema";

export default function MentorApplicationForm() {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<MentorFormValues>({
    resolver: zodResolver(mentorFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      linkedin: "",
      expertise: "",
      experience: 0,
      goals: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: MentorFormValues) => {
      const response = await axios.post("/api/apply-mentor", data);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Application Sent!", {
        description: "Our team will contact you shortly.",
      });
      reset();
    },
    onError: (error: unknown) => {
      console.error("Submission error:", error);
      const message = axios.isAxiosError<{ error?: string }>(error)
        ? error.response?.data?.error ||
          "Failed to submit application. Please try again."
        : "Failed to submit application. Please try again.";
      toast.error("Submission Failed", {
        description: message,
      });
    },
  });

  const onSubmit = (data: MentorFormValues) => {
    mutation.mutate(data);
  };

  return (
    <Card className="w-full rounded-2xl bg-card/95 backdrop-blur-xl border-border/80 shadow-lg">
      <CardContent className="p-6 sm:p-8">
        <div className="mb-5 sm:mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/25 bg-primary/10 text-xs font-semibold text-primary mb-2.5">
            <UserCheck className="h-3.5 w-3.5" />
            <span>Mentor Application</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-heading font-medium tracking-tight text-foreground">
            Ready to Join Us?
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Share your expertise with eager learners. We will review your
            profile within 24 hours.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label
                htmlFor="fullName"
                className="text-foreground text-[11px] font-semibold uppercase tracking-wider"
              >
                Full Name
              </Label>
              <Input
                id="fullName"
                {...register("fullName")}
                className="bg-background/90 border-input text-foreground focus-visible:ring-primary/50 h-10 text-sm transition-all focus:border-primary"
                placeholder="e.g. John Doe"
              />
              {errors.fullName && (
                <p className="text-destructive text-xs">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-foreground text-[11px] font-semibold uppercase tracking-wider"
              >
                Work or Personal Email
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                className="bg-background/90 border-input text-foreground focus-visible:ring-primary/50 h-10 text-sm transition-all focus:border-primary"
                placeholder="john@example.com"
              />
              {errors.email && (
                <p className="text-destructive text-xs">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label
                htmlFor="phone"
                className="text-foreground text-[11px] font-semibold uppercase tracking-wider"
              >
                Phone / WhatsApp
              </Label>
              <Input
                id="phone"
                type="tel"
                {...register("phone")}
                className="bg-background/90 border-input text-foreground focus-visible:ring-primary/50 h-10 text-sm transition-all focus:border-primary"
                placeholder="+91 98765 43210"
              />
              {errors.phone && (
                <p className="text-destructive text-xs">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="linkedin"
                className="text-foreground text-[11px] font-semibold uppercase tracking-wider"
              >
                LinkedIn Profile URL
              </Label>
              <Input
                id="linkedin"
                type="url"
                {...register("linkedin")}
                className="bg-background/90 border-input text-foreground focus-visible:ring-primary/50 h-10 text-sm transition-all focus:border-primary"
                placeholder="https://linkedin.com/in/username"
              />
              {errors.linkedin && (
                <p className="text-destructive text-xs">
                  {errors.linkedin.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label className="text-foreground text-[11px] font-semibold uppercase tracking-wider">
                Area of Expertise
              </Label>
              <Controller
                control={control}
                name="expertise"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="w-full bg-background/90 border-input text-foreground focus:ring-primary/50 h-10 text-sm transition-all focus:border-primary">
                      <SelectValue placeholder="Select primary domain" />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPERTISE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.expertise && (
                <p className="text-destructive text-xs">
                  {errors.expertise.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="experience"
                className="text-foreground text-[11px] font-semibold uppercase tracking-wider"
              >
                Years of Experience
              </Label>
              <Input
                id="experience"
                type="number"
                min="0"
                {...register("experience", { valueAsNumber: true })}
                className="bg-background/90 border-input text-foreground focus-visible:ring-primary/50 h-10 text-sm transition-all focus:border-primary"
                placeholder="e.g. 5"
              />
              {errors.experience && (
                <p className="text-destructive text-xs">
                  {errors.experience.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="goals"
              className="text-foreground text-[11px] font-semibold uppercase tracking-wider"
            >
              Mentorship Goals &amp; Availability
            </Label>
            <Textarea
              id="goals"
              rows={2}
              {...register("goals")}
              className="bg-background/90 border-input text-foreground focus-visible:ring-primary/50 resize-none text-sm transition-all focus:border-primary"
              placeholder="Preferred topics, availability, or how you want to guide learners..."
            />
            {errors.goals && (
              <p className="text-destructive text-xs">{errors.goals.message}</p>
            )}
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="w-full h-11 font-semibold text-sm sm:text-base bg-primary text-primary-foreground hover:bg-primary/95 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : (
                <>
                  <span>Submit Mentor Application</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground pt-0.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
            <span>
              Protected by our privacy and mentor network guidelines.
            </span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

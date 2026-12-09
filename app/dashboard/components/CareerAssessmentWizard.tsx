"use client";

import { useState } from "react";
import { useAuthSession } from "@/lib/use-auth-session";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Clock,
  GraduationCap,
  Heart,
  Layers,
  Loader2,
  Pencil,
  Target,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  DEFAULT_ASSESSMENT,
  EDUCATION_OPTIONS,
  INDUSTRY_OPTIONS,
  LEARNING_HOURS_OPTIONS,
  LEARNING_STYLE_OPTIONS,
  ROLE_OPTIONS,
  TARGET_CAREER_OPTIONS,
  TIMELINE_OPTIONS,
  type AssessmentState,
} from "../data";

const STEPS = [
  { number: 1, title: "Your Background" },
  { number: 2, title: "Career Preferences" },
  { number: 3, title: "Review & Generate" },
] as const;

function IconSelectField({
  label,
  required = true,
  helperText,
  icon: Icon,
  value,
  placeholder,
  options,
  onChange,
}: {
  label: string;
  required?: boolean;
  helperText?: string;
  icon: typeof GraduationCap;
  value: string;
  placeholder: string;
  options: string[];
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-foreground">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      <Select
        value={value}
        onValueChange={(v) => {
          if (v) onChange(v);
        }}
      >
        <SelectTrigger className="w-full min-h-11 px-3.5 rounded-xl border border-border/80 bg-background shadow-2xs text-sm text-foreground hover:border-foreground/25 focus:ring-2 focus:ring-primary/20 transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="truncate">
              <SelectValue placeholder={placeholder} />
            </span>
          </div>
        </SelectTrigger>
        <SelectContent className="rounded-xl">
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {helperText && (
        <p className="text-[11px] text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}

function ChipTagInput({
  label,
  helperText,
  icon: Icon,
  items,
  placeholder,
  onAdd,
  onRemove,
}: {
  label: string;
  helperText?: string;
  icon: typeof Layers;
  items: string[];
  placeholder: string;
  onAdd: (val: string) => void;
  onRemove: (val: string) => void;
}) {
  const [draft, setDraft] = useState("");

  const commitDraft = () => {
    const trimmed = draft.trim().replace(/,+$/, "").trim();
    if (!trimmed) {
      setDraft("");
      return;
    }
    const exists = items.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      onAdd(trimmed);
    }
    setDraft("");
  };

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-foreground">
        {label} <span className="text-red-500">*</span>
      </Label>

      <div className="min-h-11 rounded-xl border border-border/80 bg-background shadow-2xs px-3.5 py-2 flex flex-wrap items-center gap-1.5 focus-within:ring-2 focus-within:ring-primary/20 transition-colors">
        <Icon className="h-4 w-4 text-muted-foreground shrink-0 mr-1" />
        {items.map((item) => (
          <Badge
            key={item}
            variant="secondary"
            className="rounded-md bg-background text-foreground border border-border/80 px-2 py-0.5 text-xs font-medium flex items-center gap-1.5"
          >
            <span>{item}</span>
            <button
              type="button"
              onClick={() => onRemove(item)}
              aria-label={`Remove ${item}`}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}

        <div className="flex items-center flex-1 min-w-[160px] gap-1.5">
          <Input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                commitDraft();
              } else if (
                e.key === "Backspace" &&
                !draft &&
                items.length > 0
              ) {
                onRemove(items[items.length - 1]);
              }
            }}
            onBlur={commitDraft}
            placeholder={placeholder}
            style={{ backgroundColor: "transparent" }}
            className="h-7 px-1 border-0 !bg-transparent shadow-none outline-none focus-visible:ring-0 focus-visible:border-transparent text-sm text-foreground w-full rounded-none"
          />
          {draft.trim() && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onMouseDown={(e) => {
                e.preventDefault();
                commitDraft();
              }}
              className="h-6 px-2 text-xs text-primary hover:text-primary font-medium cursor-pointer shrink-0"
            >
              + Add
            </Button>
          )}
        </div>
      </div>
      {helperText && (
        <p className="text-[11px] text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}

function mapTimelineToMonths(timeline: string): number {
  if (timeline.includes("Within 3 months")) return 3;
  if (timeline.includes("3 – 6")) return 6;
  if (timeline.includes("6 – 12")) return 9;
  return 12;
}

function mapHoursToNumber(hours: string): number {
  if (hours.includes("Less than 5")) return 4;
  if (hours.includes("5 – 10")) return 8;
  if (hours.includes("10 – 15")) return 12;
  return 18;
}

function mapRoleToExperienceYears(role: string): number {
  if (role.toLowerCase().includes("student")) return 0;
  return 3;
}

export default function CareerAssessmentWizard({
  onComplete,
}: {
  onComplete?: (result: { state: AssessmentState; reportId?: string }) => void;
}) {
  const { data: session } = useAuthSession();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customIndustryError, setCustomIndustryError] = useState("");
  const [formState, setFormState] =
    useState<AssessmentState>(DEFAULT_ASSESSMENT);

  const updateField = <K extends keyof AssessmentState>(
    key: K,
    value: AssessmentState[K]
  ) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const resolvedIndustry =
    formState.industry === "Others"
      ? formState.customIndustry?.trim() || "Others"
      : formState.industry;

  const validateStepOne = () => {
    if (
      formState.industry === "Others" &&
      !formState.customIndustry?.trim()
    ) {
      setCustomIndustryError("Please enter your industry");
      toast.error("Please enter your industry before continuing.");
      return false;
    }
    setCustomIndustryError("");

    if (formState.skills.length === 0) {
      toast.error("Please add at least one skill.");
      return false;
    }
    if (formState.interests.length === 0) {
      toast.error("Please add at least one career interest.");
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (step === 1 && !validateStepOne()) return;
    setStep((s) => (s < 3 ? ((s + 1) as 2 | 3) : s));
  };

  const handleGenerate = async () => {
    if (!validateStepOne()) {
      setStep(1);
      return;
    }

    const apiPayload = {
      fullName: session?.user.name || "NxtGen Learner",
      education: formState.education,
      experienceYears: mapRoleToExperienceYears(formState.currentRole),
      currentRole: formState.currentRole,
      industry: formState.industry,
      customIndustry: formState.customIndustry?.trim() || undefined,
      skills: formState.skills,
      interests: formState.interests,
      targetRole: formState.targetCareer,
      targetTimelineMonths: mapTimelineToMonths(formState.timeline),
      preferredLearningHoursPerWeek: mapHoursToNumber(formState.learningHours),
      location: "India",
      learningStyle: formState.learningStyle,
      careerGoalNote: formState.careerGoalNote,
    };

    const persistedState: AssessmentState = {
      ...formState,
      industry: resolvedIndustry,
    };

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/career-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiPayload),
      });

      const result = (await response.json()) as {
        error?: string;
        reportId?: string;
      };

      if (!response.ok) {
        toast.error(result.error || "Unable to submit career assessment.");
        return;
      }

      toast.success(
        `Personalized ${formState.targetCareer} roadmap generated!`
      );
      onComplete?.({ state: persistedState, reportId: result.reportId });
    } catch {
      toast.error("Network error while submitting your career assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title + Progress Header */}
      <div className="space-y-5 pb-6 border-b border-border/70">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-foreground">
            {step === 1
              ? "Tell us about your career goals"
              : step === 2
              ? "Customize your learning preferences"
              : "Review & Generate Roadmap"}
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            {step === 1
              ? "Share your education, current role, and aspirations so our AI Career Coach can build your roadmap."
              : step === 2
              ? "Choose how you prefer to learn and add any specific career goals."
              : "Confirm your details below to generate your personalized NxtGen Career Report."}
          </p>
        </div>

        {/* Clean Stepper + Progress Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 overflow-x-auto">
            {STEPS.map((item, idx) => {
              const isActive = step === item.number;
              const isDone = step > item.number;
              return (
                <div
                  key={item.number}
                  className="flex items-center gap-2.5 min-w-fit"
                >
                  <button
                    type="button"
                    onClick={() => setStep(item.number)}
                    className="flex items-center gap-2 text-left cursor-pointer group"
                  >
                    <span
                      className={cn(
                        "h-6 w-6 rounded-full text-[11px] font-semibold flex items-center justify-center border transition-colors shrink-0",
                        isActive || isDone
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted text-muted-foreground border-border"
                      )}
                    >
                      {isDone ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        item.number
                      )}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium whitespace-nowrap transition-colors",
                        isActive
                          ? "text-foreground font-semibold"
                          : "text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      {item.title}
                    </span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <span className="text-border hidden sm:inline">/</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step 1: Grouped Clean Card Sections */}
      {step === 1 && (
        <div className="space-y-6">
          {/* Group 1: Academic & Role Background */}
          <section className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-6">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-heading text-base font-medium text-foreground">
                  Academic &amp; Role Background
                </h2>
                <p className="text-xs text-muted-foreground">
                  Your current foundation helps calibrate the starting level of
                  your roadmap.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <IconSelectField
                label="Education"
                icon={GraduationCap}
                value={formState.education}
                placeholder="Select education"
                options={EDUCATION_OPTIONS}
                onChange={(v) => updateField("education", v)}
              />
              <IconSelectField
                label="Current Role"
                icon={Briefcase}
                value={formState.currentRole}
                placeholder="Select current role"
                options={ROLE_OPTIONS}
                onChange={(v) => updateField("currentRole", v)}
              />
              <div className="md:col-span-2 space-y-3">
                <IconSelectField
                  label="Industry"
                  icon={Building2}
                  value={formState.industry}
                  placeholder="Select industry"
                  options={INDUSTRY_OPTIONS}
                  onChange={(v) => {
                    updateField("industry", v);
                    if (v !== "Others") {
                      updateField("customIndustry", "");
                      setCustomIndustryError("");
                    }
                  }}
                />

                {formState.industry === "Others" && (
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="custom-industry"
                      className="text-xs font-medium text-foreground"
                    >
                      Specify Your Industry{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Building2 className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="custom-industry"
                        type="text"
                        value={formState.customIndustry || ""}
                        onChange={(e) => {
                          updateField("customIndustry", e.target.value);
                          if (e.target.value.trim()) setCustomIndustryError("");
                        }}
                        placeholder="Enter your industry (e.g., Manufacturing, Media, Logistics)"
                        className={cn(
                          "h-11 pl-9 pr-3.5 rounded-xl bg-background shadow-2xs text-sm",
                          customIndustryError
                            ? "border-red-500"
                            : "border-border/80"
                        )}
                      />
                    </div>
                    {customIndustryError && (
                      <p className="text-xs text-red-500">
                        {customIndustryError}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Group 2: Skills & Interests */}
          <section className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-6">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Layers className="h-4 w-4" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-heading text-base font-medium text-foreground">
                  Skills &amp; Career Interests
                </h2>
                <p className="text-xs text-muted-foreground">
                  Select your existing strengths and the domains you want to
                  explore.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <ChipTagInput
                label="Skills"
                icon={Layers}
                items={formState.skills}
                placeholder="Type a skill and press Enter..."
                helperText="Type any skill and press Enter or comma (e.g., SQL, Python, Figma)."
                onAdd={(val) =>
                  updateField("skills", [...formState.skills, val])
                }
                onRemove={(val) =>
                  updateField(
                    "skills",
                    formState.skills.filter((s) => s !== val)
                  )
                }
              />

              <ChipTagInput
                label="Interests"
                icon={Heart}
                items={formState.interests}
                placeholder="Type an interest and press Enter..."
                helperText="Type any career track or domain and press Enter or comma."
                onAdd={(val) =>
                  updateField("interests", [...formState.interests, val])
                }
                onRemove={(val) =>
                  updateField(
                    "interests",
                    formState.interests.filter((s) => s !== val)
                  )
                }
              />
            </div>
          </section>

          {/* Group 3: Target & Commitment */}
          <section className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-6">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Target className="h-4 w-4" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-heading text-base font-medium text-foreground">
                  Target Role &amp; Commitment
                </h2>
                <p className="text-xs text-muted-foreground">
                  Define your destination role and weekly study pace.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <IconSelectField
                label="Target Career"
                icon={Target}
                value={formState.targetCareer}
                placeholder="Select target career"
                options={TARGET_CAREER_OPTIONS}
                onChange={(v) => updateField("targetCareer", v)}
              />
              <IconSelectField
                label="Available Learning Hours"
                icon={Clock}
                value={formState.learningHours}
                placeholder="Select weekly hours"
                options={LEARNING_HOURS_OPTIONS}
                onChange={(v) => updateField("learningHours", v)}
              />
              <IconSelectField
                label="Career Transition Timeline"
                icon={Calendar}
                value={formState.timeline}
                placeholder="Select timeline"
                options={TIMELINE_OPTIONS}
                onChange={(v) => updateField("timeline", v)}
              />
            </div>
          </section>
        </div>
      )}

      {/* Step 2: Learning Preferences */}
      {step === 2 && (
        <section className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-6">
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-heading text-base font-medium text-foreground">
                Learning Preferences
              </h2>
              <p className="text-xs text-muted-foreground">
                Customize how you prefer to learn and share any specific goals.
              </p>
            </div>
          </div>

          <div className="space-y-5 max-w-2xl">
            <IconSelectField
              label="Preferred Learning Format"
              required={false}
              icon={Layers}
              value={formState.learningStyle}
              placeholder="Select learning style"
              options={LEARNING_STYLE_OPTIONS}
              onChange={(v) => updateField("learningStyle", v)}
            />

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">
                Specific Career Goals or Challenges (Optional)
              </Label>
              <Textarea
                rows={4}
                placeholder="E.g., I want to transition into AI Product Management with real portfolio case studies and mock interview prep..."
                value={formState.careerGoalNote}
                onChange={(e) => updateField("careerGoalNote", e.target.value)}
                className="rounded-xl border-border/80 bg-background shadow-2xs text-sm resize-none"
              />
              <p className="text-[11px] text-muted-foreground">
                Any context here helps your AI Career Coach tailor project
                recommendations.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Step 3: Review & Generate */}
      {step === 3 && (
        <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/60">
            <div className="space-y-1">
              <h2 className="font-heading text-base font-medium text-foreground">
                Assessment Summary
              </h2>
              <p className="text-xs text-muted-foreground">
                Verify your details before generating your personalized AI
                Career Report.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStep(1)}
              className="rounded-lg text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Details
            </Button>
          </div>

          {/* Target Goal Highlight */}
          <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                <Target className="h-5 w-5" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs text-muted-foreground">
                  Target Career
                </div>
                <div className="font-heading text-base font-medium text-primary truncate">
                  {formState.targetCareer}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="rounded-full text-xs font-normal gap-1.5 px-3 py-1 bg-background border border-border/70"
              >
                <Clock className="h-3 w-3 text-primary" />
                {formState.learningHours}
              </Badge>
              <Badge
                variant="secondary"
                className="rounded-full text-xs font-normal gap-1.5 px-3 py-1 bg-background border border-border/70"
              >
                <Calendar className="h-3 w-3 text-primary" />
                {formState.timeline}
              </Badge>
            </div>
          </div>

          {/* Background Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: GraduationCap,
                label: "Education",
                value: formState.education,
              },
              {
                icon: Briefcase,
                label: "Current Role",
                value: formState.currentRole,
              },
              {
                icon: Building2,
                label: "Industry",
                value: resolvedIndustry,
              },
              {
                icon: BookOpen,
                label: "Preferred Format",
                value: formState.learningStyle,
              },
            ].map((item) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-border/80 bg-background p-4 flex items-start gap-3"
                >
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <ItemIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs text-muted-foreground">
                      {item.label}
                    </div>
                    <div className="text-sm font-medium text-foreground leading-snug">
                      {item.value}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Skills & Interests */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-border/60">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Layers className="h-3.5 w-3.5 text-primary" />
                <span>Selected Skills ({formState.skills.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {formState.skills.map((s) => (
                  <Badge
                    key={s}
                    variant="secondary"
                    className="rounded-md font-normal text-xs"
                  >
                    {s}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Heart className="h-3.5 w-3.5 text-primary" />
                <span>Career Interests ({formState.interests.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {formState.interests.map((interest) => (
                  <Badge
                    key={interest}
                    variant="outline"
                    className="rounded-md font-normal text-xs bg-background"
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Career Goal Note */}
          {formState.careerGoalNote.trim() && (
            <div className="rounded-xl border border-border/70 bg-muted/20 p-4 space-y-1.5">
              <div className="text-xs text-muted-foreground">
                Additional Goal Context
              </div>
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                {formState.careerGoalNote}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="pt-6 border-t border-border/70 flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={step === 1}
          onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2) : s))}
          className="rounded-lg h-10 px-4 text-sm cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Previous
        </Button>

        <div className="flex items-center gap-2.5 ml-auto">
          {step < 3 ? (
            <Button
              type="button"
              onClick={handleNextStep}
              className="rounded-lg h-10 px-5 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-semibold cursor-pointer"
            >
              <span>
                {step === 1
                  ? "Next: Career Preferences"
                  : "Next: Review & Generate"}
              </span>
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={isSubmitting}
              onClick={handleGenerate}
              className="rounded-lg h-10 px-5 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  Generate Career Roadmap
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

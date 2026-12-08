"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Clock,
  GraduationCap,
  Heart,
  Layers,
  Save,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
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
  INTEREST_OPTIONS,
  LEARNING_HOURS_OPTIONS,
  LEARNING_STYLE_OPTIONS,
  ROLE_OPTIONS,
  SKILL_OPTIONS,
  TARGET_CAREER_OPTIONS,
  TIMELINE_OPTIONS,
  type AssessmentState,
} from "../data";

const STORAGE_KEY = "nxtgen_career_assessment_v1";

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
        <SelectTrigger className="w-full min-h-10 px-3 rounded-lg border border-input bg-background shadow-2xs text-sm text-foreground hover:border-foreground/25 focus:ring-2 focus:ring-primary/20 transition-colors">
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

function ChipMultiSelect({
  label,
  helperText,
  icon: Icon,
  items,
  options,
  placeholder,
  onAdd,
  onRemove,
}: {
  label: string;
  helperText?: string;
  icon: typeof Layers;
  items: string[];
  options: string[];
  placeholder: string;
  onAdd: (val: string) => void;
  onRemove: (val: string) => void;
}) {
  const available = options.filter((opt) => !items.includes(opt));

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-foreground">
        {label} <span className="text-red-500">*</span>
      </Label>

      <div className="min-h-11 rounded-lg border border-input bg-background shadow-2xs px-3 py-2 flex flex-wrap items-center gap-1.5 focus-within:ring-2 focus-within:ring-primary/20 transition-colors">
        <Icon className="h-4 w-4 text-muted-foreground shrink-0 mr-1" />
        {items.map((item) => (
          <Badge
            key={item}
            variant="secondary"
            className="rounded-md bg-muted/80 text-foreground border border-border/70 px-2 py-0.5 text-xs font-medium flex items-center gap-1.5"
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

        {available.length > 0 && (
          <Select
            value=""
            onValueChange={(val) => {
              if (val) onAdd(val);
            }}
          >
            <SelectTrigger className="h-7 w-auto min-w-[115px] border-0 bg-transparent shadow-none px-1.5 text-xs text-primary font-medium focus:ring-0">
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {available.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {helperText && (
        <p className="text-[11px] text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}

export default function CareerAssessmentWizard({
  onComplete,
}: {
  onComplete?: (state: AssessmentState) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formState, setFormState] =
    useState<AssessmentState>(DEFAULT_ASSESSMENT);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AssessmentState>;
        setFormState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage read errors (e.g., Safari Private Browsing)
    }
  }, []);

  const progress = step === 1 ? 33 : step === 2 ? 67 : 100;

  const updateField = <K extends keyof AssessmentState>(
    key: K,
    value: AssessmentState[K]
  ) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveProgress = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formState));
      toast.success("Progress saved!");
    } catch {
      toast.error("Unable to save progress in this browser session.");
    }
  };

  const handleGenerate = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formState));
    } catch {}
    toast.success(`Personalized ${formState.targetCareer} roadmap generated!`);
    onComplete?.(formState);
  };

  return (
    <div className="space-y-8">
      {/* Page Title + Top Action / Progress Header */}
      <div className="space-y-5 pb-6 border-b border-border/70">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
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

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSaveProgress}
              className="rounded-lg h-9 px-3.5 text-xs font-medium cursor-pointer"
            >
              <Save className="h-3.5 w-3.5 mr-1.5" />
              Save Progress
            </Button>
          </div>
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

          <div className="flex items-center gap-2.5 sm:min-w-[190px]">
            <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
              Step {step} of 3
            </span>
            <Progress value={progress} className="h-1.5 flex-1" />
            <span className="text-[11px] font-semibold text-foreground w-8 text-right">
              {progress}%
            </span>
          </div>
        </div>
      </div>

      {/* Step 1: Grouped Clean Sections */}
      {step === 1 && (
        <div className="space-y-8">
          {/* Group 1: Academic & Role Background */}
          <section className="space-y-4">
            <div>
              <h2 className="font-heading text-sm font-semibold text-foreground">
                Academic &amp; Role Background
              </h2>
              <p className="text-xs text-muted-foreground">
                Your current foundation helps calibrate the starting level of
                your roadmap.
              </p>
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
              <div className="md:col-span-2">
                <IconSelectField
                  label="Industry"
                  icon={Building2}
                  value={formState.industry}
                  placeholder="Select industry"
                  options={INDUSTRY_OPTIONS}
                  onChange={(v) => updateField("industry", v)}
                />
              </div>
            </div>
          </section>

          <Separator className="bg-border/60" />

          {/* Group 2: Skills & Interests */}
          <section className="space-y-4">
            <div>
              <h2 className="font-heading text-sm font-semibold text-foreground">
                Skills &amp; Career Interests
              </h2>
              <p className="text-xs text-muted-foreground">
                Select your existing strengths and the domains you want to
                explore.
              </p>
            </div>

            <div className="space-y-4">
              <ChipMultiSelect
                label="Skills"
                icon={Layers}
                items={formState.skills}
                options={SKILL_OPTIONS}
                placeholder="+ Add skill"
                helperText="Add 2–5 core technical or analytical skills you already use."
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

              <ChipMultiSelect
                label="Interests"
                icon={Heart}
                items={formState.interests}
                options={INTEREST_OPTIONS}
                placeholder="+ Add interest"
                helperText="Pick the tracks and problem spaces that excite you most."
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

          <Separator className="bg-border/60" />

          {/* Group 3: Target & Commitment */}
          <section className="space-y-4">
            <div>
              <h2 className="font-heading text-sm font-semibold text-foreground">
                Target Role &amp; Commitment
              </h2>
              <p className="text-xs text-muted-foreground">
                Define your destination role and weekly study pace.
              </p>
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
        <section className="space-y-5 max-w-2xl">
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
              className="rounded-lg border-input bg-background shadow-2xs text-sm resize-none"
            />
            <p className="text-[11px] text-muted-foreground">
              Any context here helps your AI Career Coach tailor project
              recommendations.
            </p>
          </div>
        </section>
      )}

      {/* Step 3: Review & Generate */}
      {step === 3 && (
        <div className="rounded-xl border border-border bg-muted/20 p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <div className="text-xs text-muted-foreground">Education</div>
            <div className="font-medium text-foreground mt-0.5">
              {formState.education}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Current Role</div>
            <div className="font-medium text-foreground mt-0.5">
              {formState.currentRole}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Industry</div>
            <div className="font-medium text-foreground mt-0.5">
              {formState.industry}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Target Career</div>
            <div className="font-semibold text-primary mt-0.5">
              {formState.targetCareer}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">
              Weekly Commitment &amp; Timeline
            </div>
            <div className="font-medium text-foreground mt-0.5">
              {formState.learningHours} • {formState.timeline}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">
              Preferred Format
            </div>
            <div className="font-medium text-foreground mt-0.5">
              {formState.learningStyle}
            </div>
          </div>
          <div className="sm:col-span-2">
            <div className="text-xs text-muted-foreground mb-1.5">
              Selected Skills
            </div>
            <div className="flex flex-wrap gap-1.5">
              {formState.skills.map((s) => (
                <Badge key={s} variant="secondary" className="rounded-md">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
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
              onClick={() =>
                setStep((s) => (s < 3 ? ((s + 1) as 2 | 3) : s))
              }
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
              onClick={handleGenerate}
              className="rounded-lg h-10 px-5 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-semibold cursor-pointer"
            >
              <Sparkles className="h-4 w-4 mr-1.5" />
              Generate Career Roadmap
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

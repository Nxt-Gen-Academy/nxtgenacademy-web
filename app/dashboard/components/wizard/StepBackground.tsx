"use client";

import {
  Briefcase,
  Building2,
  Calendar,
  Clock,
  GraduationCap,
  Heart,
  Layers,
  Target,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  EDUCATION_OPTIONS,
  INDUSTRY_OPTIONS,
  LEARNING_HOURS_OPTIONS,
  ROLE_OPTIONS,
  TARGET_CAREER_OPTIONS,
  TIMELINE_OPTIONS,
  type AssessmentState,
} from "../../data";
import ChipTagInput from "./ChipTagInput";
import IconSelectField from "./IconSelectField";

interface StepBackgroundProps {
  formState: AssessmentState;
  customIndustryError: string;
  onUpdateField: <K extends keyof AssessmentState>(
    key: K,
    value: AssessmentState[K]
  ) => void;
  onClearIndustryError: () => void;
}

export default function StepBackground({
  formState,
  customIndustryError,
  onUpdateField,
  onClearIndustryError,
}: StepBackgroundProps) {
  return (
    <div className="space-y-6">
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
              Your current foundation helps calibrate the starting level of your
              roadmap.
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
            onChange={(v) => onUpdateField("education", v)}
          />
          <IconSelectField
            label="Current Role"
            icon={Briefcase}
            value={formState.currentRole}
            placeholder="Select current role"
            options={ROLE_OPTIONS}
            onChange={(v) => onUpdateField("currentRole", v)}
          />
          <div className="md:col-span-2 space-y-3">
            <IconSelectField
              label="Industry"
              icon={Building2}
              value={formState.industry}
              placeholder="Select industry"
              options={INDUSTRY_OPTIONS}
              onChange={(v) => {
                onUpdateField("industry", v);
                if (v !== "Others") {
                  onUpdateField("customIndustry", "");
                  onClearIndustryError();
                }
              }}
            />

            {formState.industry === "Others" && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="custom-industry"
                  className="text-xs font-medium text-foreground"
                >
                  Specify Your Industry <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Building2 className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="custom-industry"
                    type="text"
                    value={formState.customIndustry || ""}
                    onChange={(e) => {
                      onUpdateField("customIndustry", e.target.value);
                      if (e.target.value.trim()) onClearIndustryError();
                    }}
                    placeholder="Enter your industry (e.g., Manufacturing, Media, Logistics)"
                    className={cn(
                      "h-11 pl-9 pr-3.5 rounded-xl bg-background text-sm",
                      customIndustryError
                        ? "border-red-500"
                        : "border-border/80"
                    )}
                  />
                </div>
                {customIndustryError && (
                  <p className="text-xs text-red-500">{customIndustryError}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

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
              onUpdateField("skills", [...formState.skills, val])
            }
            onRemove={(val) =>
              onUpdateField(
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
              onUpdateField("interests", [...formState.interests, val])
            }
            onRemove={(val) =>
              onUpdateField(
                "interests",
                formState.interests.filter((s) => s !== val)
              )
            }
          />
        </div>
      </section>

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
            onChange={(v) => onUpdateField("targetCareer", v)}
          />
          <IconSelectField
            label="Available Learning Hours"
            icon={Clock}
            value={formState.learningHours}
            placeholder="Select weekly hours"
            options={LEARNING_HOURS_OPTIONS}
            onChange={(v) => onUpdateField("learningHours", v)}
          />
          <IconSelectField
            label="Career Transition Timeline"
            icon={Calendar}
            value={formState.timeline}
            placeholder="Select timeline"
            options={TIMELINE_OPTIONS}
            onChange={(v) => onUpdateField("timeline", v)}
          />
        </div>
      </section>
    </div>
  );
}

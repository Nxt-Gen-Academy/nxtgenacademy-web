"use client";

import type { FormEvent } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CURRENT_ROLES, EXPERIENCE_LABELS, GOALS } from "./data";

interface PlannerFormProps {
  currentRole: string;
  targetGoal: string;
  expIndex: number;
  errorMessage: string;
  onCurrentRoleChange: (value: string) => void;
  onTargetGoalChange: (value: string) => void;
  onExpChange: (index: number) => void;
  onSubmit: (e: FormEvent) => void;
}

export default function PlannerForm({
  currentRole,
  targetGoal,
  expIndex,
  errorMessage,
  onCurrentRoleChange,
  onTargetGoalChange,
  onExpChange,
  onSubmit,
}: PlannerFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="lg:col-span-5 flex flex-col justify-between h-full space-y-6"
    >
      <div>
        <div className="mb-6">
          <label className="flex items-center gap-2.5 text-sm sm:text-base font-medium text-foreground mb-2.5">
            <span className="w-6 h-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center">
              1
            </span>
            Your Current Role
          </label>
          <div className="relative">
            <select
              value={currentRole}
              onChange={(e) => onCurrentRoleChange(e.target.value)}
              className="w-full appearance-none px-4 py-3.5 rounded-xl border border-border/80 bg-background text-foreground text-sm font-medium shadow-xs transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary cursor-pointer pr-10"
              aria-label="Current role"
            >
              <option value="">Select your current role</option>
              {CURRENT_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div className="mb-6">
          <label className="flex items-center gap-2.5 text-sm sm:text-base font-medium text-foreground mb-2.5">
            <span className="w-6 h-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center">
              2
            </span>
            Your Career Goal
          </label>
          <div className="relative">
            <select
              value={targetGoal}
              onChange={(e) => onTargetGoalChange(e.target.value)}
              className="w-full appearance-none px-4 py-3.5 rounded-xl border border-border/80 bg-background text-foreground text-sm font-medium shadow-xs transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary cursor-pointer pr-10"
              aria-label="Target role"
            >
              <option value="">Select your target role</option>
              {Object.keys(GOALS).map((goal) => (
                <option key={goal} value={goal}>
                  {goal}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <div className="mb-6">
          <label className="flex items-center gap-2.5 text-sm sm:text-base font-medium text-foreground mb-2.5">
            <span className="w-6 h-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center">
              3
            </span>
            Experience Level
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {EXPERIENCE_LABELS.map((label, idx) => {
              const isActive = expIndex === idx;
              return (
                <Button
                  key={label}
                  type="button"
                  variant={isActive ? "default" : "outline"}
                  onClick={() => onExpChange(idx)}
                  aria-pressed={isActive}
                  className={`py-3 px-2 h-auto rounded-xl text-xs sm:text-sm font-medium transition-all text-center cursor-pointer ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-background text-muted-foreground border-border/80 hover:text-foreground hover:border-primary/40"
                  }`}
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <Button
          type="submit"
          className="w-full py-4 px-6 h-auto rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-sm sm:text-base shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <span>Get My Personalized Roadmap</span>
          <ArrowRight className="h-4 w-4" />
        </Button>

        {errorMessage && (
          <div
            className="text-destructive text-xs sm:text-sm font-medium mt-3"
            role="alert"
          >
            {errorMessage}
          </div>
        )}
      </div>
    </form>
  );
}

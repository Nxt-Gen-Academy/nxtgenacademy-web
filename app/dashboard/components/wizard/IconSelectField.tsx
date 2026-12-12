"use client";

import type { LucideIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface IconSelectFieldProps {
  label: string;
  required?: boolean;
  helperText?: string;
  icon: LucideIcon;
  value: string;
  placeholder: string;
  options: string[];
  onChange: (val: string) => void;
}

export default function IconSelectField({
  label,
  required = true,
  helperText,
  icon: Icon,
  value,
  placeholder,
  options,
  onChange,
}: IconSelectFieldProps) {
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
        <SelectTrigger className="w-full min-h-11 px-3.5 rounded-xl border border-border/80 bg-background text-sm text-foreground hover:border-foreground/25 focus:ring-2 focus:ring-primary/20 transition-colors">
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

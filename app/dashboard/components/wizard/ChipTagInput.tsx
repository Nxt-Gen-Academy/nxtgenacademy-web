"use client";

import { useState } from "react";
import { X, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ChipTagInputProps {
  label: string;
  helperText?: string;
  icon: LucideIcon;
  items: string[];
  placeholder: string;
  onAdd: (val: string) => void;
  onRemove: (val: string) => void;
}

export default function ChipTagInput({
  label,
  helperText,
  icon: Icon,
  items,
  placeholder,
  onAdd,
  onRemove,
}: ChipTagInputProps) {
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

      <div className="min-h-11 rounded-xl border border-border/80 bg-background px-3.5 py-2 flex flex-wrap items-center gap-1.5 focus-within:ring-2 focus-within:ring-primary/20 transition-colors">
        <Icon className="h-4 w-4 text-muted-foreground shrink-0 mr-1" />
        {items.map((item) => (
          <Badge
            key={item}
            variant="secondary"
            className="rounded-md bg-background text-foreground border border-border/80 px-2 py-0.5 text-xs font-medium flex items-center gap-1.5"
          >
            <span>{item}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onRemove(item)}
              aria-label={`Remove ${item}`}
              className="h-4 w-4 p-0 text-muted-foreground hover:text-foreground hover:bg-transparent cursor-pointer"
            >
              <X className="h-3 w-3" />
            </Button>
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
              } else if (e.key === "Backspace" && !draft && items.length > 0) {
                onRemove(items[items.length - 1]);
              }
            }}
            onBlur={commitDraft}
            placeholder={
              items.length === 0 ? placeholder : "Add another and press Enter..."
            }
            className="h-7 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 text-sm"
          />
          {draft.trim() && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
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

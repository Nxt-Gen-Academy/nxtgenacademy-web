"use client";

import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EnquirySuccessStateProps {
  name: string;
  course: string;
  onReset: () => void;
}

export default function EnquirySuccessState({
  name,
  course,
  onReset,
}: EnquirySuccessStateProps) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center p-6 text-center border border-border bg-card/60 rounded-2xl space-y-4">
      <CheckCircle className="h-12 w-12 text-primary animate-bounce" />
      <h3 className="font-heading text-lg font-medium text-foreground">
        Enquiry Submitted!
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Thank you, <strong>{name}</strong>. Your interest in{" "}
        <em>{course}</em> has been registered. We will contact you shortly.
      </p>
      <Button
        type="button"
        onClick={onReset}
        variant="outline"
        className="mt-2 rounded-xl text-xs cursor-pointer"
      >
        Submit another enquiry
      </Button>
    </div>
  );
}

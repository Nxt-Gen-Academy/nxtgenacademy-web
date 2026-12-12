"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { useSignupDialog } from "./SignupDialogProvider";

interface OpenSignupButtonProps
  extends Omit<ComponentProps<typeof Button>, "onClick"> {
  program?: string;
}

export default function OpenSignupButton({
  program,
  children,
  ...props
}: OpenSignupButtonProps) {
  const { openSignupDialog } = useSignupDialog();

  return (
    <Button
      type="button"
      onClick={() => openSignupDialog(program)}
      {...props}
    >
      {children}
    </Button>
  );
}

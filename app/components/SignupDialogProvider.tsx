"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SignUpForm from "./SignUpForm";

interface SignupDialogContextValue {
  isOpen: boolean;
  selectedProgram: string | undefined;
  openSignupDialog: (program?: string) => void;
  closeSignupDialog: () => void;
}

const SignupDialogContext = createContext<SignupDialogContextValue | null>(null);

export function SignupDialogProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<string | undefined>(
    undefined
  );

  const openSignupDialog = useCallback((program?: string) => {
    setSelectedProgram(program);
    setIsOpen(true);
  }, []);

  const closeSignupDialog = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      selectedProgram,
      openSignupDialog,
      closeSignupDialog,
    }),
    [isOpen, selectedProgram, openSignupDialog, closeSignupDialog]
  );

  return (
    <SignupDialogContext.Provider value={value}>
      {children}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl sm:max-w-2xl p-6 sm:p-7 rounded-2xl border border-border bg-card shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-center font-heading text-xl font-medium text-foreground">
              Book a Live Class, For Free!
            </DialogTitle>
          </DialogHeader>

          <SignUpForm idPrefix="modal-" />

          <p className="mt-4 text-[11px] text-muted-foreground text-center">
            By continuing, you agree to Terms &amp; Conditions for Signup
          </p>
        </DialogContent>
      </Dialog>
    </SignupDialogContext.Provider>
  );
}

export function useSignupDialog(): SignupDialogContextValue {
  const ctx = useContext(SignupDialogContext);
  if (!ctx) {
    throw new Error(
      "useSignupDialog must be used within a SignupDialogProvider."
    );
  }
  return ctx;
}

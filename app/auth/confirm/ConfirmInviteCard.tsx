"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ConfirmInviteCardProps {
  tokenHash: string | null;
  type: string | null;
}

export default function ConfirmInviteCard({
  tokenHash,
  type,
}: ConfirmInviteCardProps) {
  const router = useRouter();
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isValidInviteParams = Boolean(tokenHash && type === "invite");

  const handleAcceptInvite = async () => {
    if (!tokenHash) return;
    setErrorMsg("");
    setIsVerifying(true);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setErrorMsg("Authentication service is not configured.");
        setIsVerifying(false);
        return;
      }

      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: "invite",
      });

      if (error) {
        setErrorMsg(
          error.message ||
            "This invitation link has expired or was already used. Ask your administrator for a new invite."
        );
        setIsVerifying(false);
        return;
      }

      toast.success("Invitation verified! Please set your password.");
      router.replace("/set-password");
      router.refresh();
    } catch {
      setErrorMsg("Unable to verify invitation right now. Please try again.");
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="NxtGen Academy"
              width={40}
              height={40}
              className="h-9 w-auto object-contain rounded-lg"
            />
            <span className="font-heading text-lg font-semibold tracking-tight">
              NxtGen Academy
            </span>
          </Link>
        </div>

        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="space-y-2 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isValidInviteParams ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-destructive" />
              )}
            </div>
            <CardTitle className="font-heading text-2xl font-medium tracking-tight">
              {isValidInviteParams
                ? "Accept Your Invitation"
                : "Invalid Invitation Link"}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {isValidInviteParams
                ? "Confirm your NxtGen Academy student invitation below to activate your account and set your password."
                : "This invitation link is missing required verification details or is malformed."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {errorMsg && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
                {errorMsg}
              </div>
            )}

            {isValidInviteParams ? (
              <Button
                type="button"
                onClick={handleAcceptInvite}
                disabled={isVerifying}
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 shadow-md shadow-primary/20 cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Verifying invitation...
                  </>
                ) : (
                  <>
                    Accept Invitation &amp; Continue
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                className="w-full h-11 rounded-xl font-medium text-sm"
              >
                <Link href="/login">Back to Sign In</Link>
              </Button>
            )}

            <p className="text-center text-xs text-muted-foreground">
              Verification happens only when you click the button above to
              protect your one-time invite link.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

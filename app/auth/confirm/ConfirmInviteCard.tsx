"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

interface ConfirmInviteCardProps {
  tokenHash: string | null;
  type: string | null;
}

interface HashTokens {
  accessToken: string;
  refreshToken: string;
}

export default function ConfirmInviteCard({
  tokenHash,
  type,
}: ConfirmInviteCardProps) {
  const router = useRouter();
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [hashError, setHashError] = useState("");
  const [hashTokens, setHashTokens] = useState<HashTokens | null>(null);

  useEffect(() => {
    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    if (!hash) return;

    const params = new URLSearchParams(hash);
    const errDesc = params.get("error_description");
    const errCode = params.get("error_code");
    const err = params.get("error");

    if (err || errCode || errDesc) {
      setHashError(
        errDesc
          ? `${errDesc}. Please ask your administrator for a new invitation.`
          : "This invitation link has expired or was already used. Ask your administrator for a new invite."
      );
      return;
    }

    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    if (accessToken && refreshToken) {
      setHashTokens({ accessToken, refreshToken });
    }
  }, []);

  const isValidTokenHashParams = Boolean(tokenHash && type === "invite");
  const canAcceptInvite =
    !hashError && (isValidTokenHashParams || Boolean(hashTokens));

  const handleAcceptInvite = async () => {
    setErrorMsg("");
    setIsVerifying(true);

    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setErrorMsg("Authentication service is not configured.");
        setIsVerifying(false);
        return;
      }

      if (tokenHash && type === "invite") {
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
      } else if (hashTokens) {
        const { error } = await supabase.auth.setSession({
          access_token: hashTokens.accessToken,
          refresh_token: hashTokens.refreshToken,
        });

        if (error) {
          setErrorMsg(
            error.message ||
              "This invitation link has expired or was already used. Ask your administrator for a new invite."
          );
          setIsVerifying(false);
          return;
        }
      } else {
        setErrorMsg("Missing invitation verification details.");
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
    <div className="min-h-screen w-full bg-background text-foreground flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md space-y-8">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <Image
            src="/logo.png"
            alt="NxtGen Academy"
            width={36}
            height={36}
            className="h-8 w-auto object-contain rounded-lg"
          />
          <span className="font-heading text-base font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
            NxtGen Academy
          </span>
        </Link>

        <div className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {canAcceptInvite ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-destructive" />
            )}
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
            {canAcceptInvite
              ? "Accept your invitation"
              : hashError
                ? "Invitation link expired"
                : "Invalid invitation link"}
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {canAcceptInvite
              ? "Confirm your NxtGen Academy student invitation below to activate your account and set your password."
              : hashError ||
                "This invitation link is missing required verification details or is malformed."}
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
            {errorMsg}
          </div>
        )}

        <div className="space-y-4">
          {canAcceptInvite ? (
            <Button
              type="button"
              onClick={handleAcceptInvite}
              disabled={isVerifying}
              className="w-auto h-11 px-7 bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 cursor-pointer"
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
              className="w-auto h-11 px-7 font-medium text-sm"
            >
              <Link href="/login">Back to Sign In</Link>
            </Button>
          )}

          <p className="text-xs text-muted-foreground leading-relaxed">
            Verification happens only when you click the button above to protect
            your one-time invite link.
          </p>
        </div>
      </div>
    </div>
  );
}

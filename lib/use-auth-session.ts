"use client";

import { useEffect, useState } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { authClient } from "@/lib/auth-client";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

export interface AuthSessionState {
  data: { user: AuthUser } | null;
  isPending: boolean;
  provider: "supabase" | "better-auth" | null;
}

function mapSupabaseUser(user: SupabaseUser): AuthUser {
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    name:
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      user.email?.split("@")[0] ||
      "Learner",
    email: user.email || "",
    image:
      (typeof meta.avatar_url === "string" && meta.avatar_url) ||
      (typeof meta.picture === "string" && meta.picture) ||
      null,
  };
}

export function useAuthSession(): AuthSessionState {
  const { data: betterSession, isPending: betterPending } =
    authClient.useSession();
  const [supabaseUser, setSupabaseUser] = useState<AuthUser | null>(null);
  const [supabasePending, setSupabasePending] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setSupabasePending(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!mounted) return;
        setSupabaseUser(data.user ? mapSupabaseUser(data.user) : null);
        setSupabasePending(false);
      })
      .catch(() => {
        if (!mounted) return;
        setSupabaseUser(null);
        setSupabasePending(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setSupabaseUser(session?.user ? mapSupabaseUser(session.user) : null);
      setSupabasePending(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (supabaseUser) {
    return {
      data: { user: supabaseUser },
      isPending: false,
      provider: "supabase",
    };
  }

  if (betterSession?.user) {
    return {
      data: {
        user: {
          id: betterSession.user.id,
          name: betterSession.user.name,
          email: betterSession.user.email,
          image: betterSession.user.image,
        },
      },
      isPending: false,
      provider: "better-auth",
    };
  }

  return {
    data: null,
    isPending: betterPending || supabasePending,
    provider: null,
  };
}

export async function signOutAll() {
  const supabase = getSupabaseBrowserClient();
  await Promise.allSettled([
    supabase ? supabase.auth.signOut() : Promise.resolve(),
    authClient.signOut(),
  ]);
}

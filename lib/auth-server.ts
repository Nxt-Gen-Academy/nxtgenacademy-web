import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  try {
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const meta = data.user.user_metadata ?? {};
        const name =
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          data.user.email?.split("@")[0] ||
          "Learner";
        return {
          id: data.user.id,
          email: data.user.email || "",
          name,
        };
      }
    }
  } catch {
    // Fall through to Better Auth check
  }

  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (session?.user) {
      return {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
      };
    }
  } catch {
    // Unauthenticated
  }

  return null;
}

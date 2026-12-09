import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return null;

    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;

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
  } catch {
    return null;
  }
}

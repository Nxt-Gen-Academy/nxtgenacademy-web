import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import SetPasswordForm, {
  type InitialOnboardingProfile,
} from "./SetPasswordForm";

export const dynamic = "force-dynamic";

export default async function SetPasswordPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const supabase = await getSupabaseServerClient();
  let profileData: {
    full_name: string | null;
    experience: string | null;
    domain: string | null;
    target_role: string | null;
    skills: string[] | null;
  } | null = null;

  if (supabase) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, experience, domain, target_role, skills")
      .eq("id", user.id)
      .maybeSingle();
    profileData = data;
  }

  const initialProfile: InitialOnboardingProfile = {
    full_name: profileData?.full_name || user.name || "",
    experience: profileData?.experience || "",
    domain: profileData?.domain || "",
    target_role: profileData?.target_role || "",
    skills: Array.isArray(profileData?.skills)
      ? profileData.skills.join(", ")
      : "",
  };

  return <SetPasswordForm email={user.email} initialProfile={initialProfile} />;
}

import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth-server";
import SetPasswordForm from "./SetPasswordForm";

export default async function SetPasswordPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  return <SetPasswordForm email={user.email} />;
}

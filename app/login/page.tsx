import { redirect } from "next/navigation";
import { getServerAuthStatus } from "@/lib/auth-server";
import { getAuthErrorMessage } from "@/lib/auth-constants";
import AuthForm from "./components/AuthForm";
import AuthShowcase from "./components/AuthShowcase";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{
    access?: string;
    error?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const authStatus = await getServerAuthStatus();

  if (authStatus.state === "authorized") {
    redirect(authStatus.redirectTo);
  }

  const queryError = getAuthErrorMessage(params.error, params.access);
  const initialError =
    queryError ||
    (authStatus.state === "denied" ? authStatus.errorMessage : "");

  return (
    <div className="min-h-screen w-full bg-background text-foreground p-4 sm:p-6 lg:p-8 flex">
      <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <AuthForm initialError={initialError} />
        <AuthShowcase />
      </div>
    </div>
  );
}

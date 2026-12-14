import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { evaluateUserAuthorization } from "@/lib/auth-server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const oauthError = searchParams.get("error");
  const code = searchParams.get("code");

  if (oauthError || !code) {
    return NextResponse.redirect(`${origin}/login?error=oauth_callback_failed`);
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=auth_unavailable`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    console.error("[Supabase OAuth Callback] Exchange error:", error?.message);
    return NextResponse.redirect(`${origin}/login?error=oauth_callback_failed`);
  }

  const evaluation = await evaluateUserAuthorization(supabase, data.user);
  if (!evaluation.authorized) {
    await supabase.auth.signOut();
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(evaluation.errorCode)}`
    );
  }

  return NextResponse.redirect(`${origin}${evaluation.redirectTo}`);
}

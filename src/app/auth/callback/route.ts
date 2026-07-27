import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function GET(req: NextRequest) {
  const { searchParams, origin } = req.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const errorUrl = `${origin}/admin/login?error=auth_failed`;

  if (code) {
    const res = NextResponse.redirect(`${origin}/admin`);
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => req.cookies.getAll(),
          setAll: (cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) =>
            cookiesToSet.forEach(({ name, value, options }) =>
              res.cookies.set(name, value, options as Parameters<typeof res.cookies.set>[2])
            ),
        },
      }
    );
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return res;
    console.error("[auth/callback] exchangeCodeForSession error:", error.message);
    return NextResponse.redirect(errorUrl);
  }

  if (tokenHash && type) {
    const res = NextResponse.redirect(`${origin}/admin`);
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => req.cookies.getAll(),
          setAll: (cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) =>
            cookiesToSet.forEach(({ name, value, options }) =>
              res.cookies.set(name, value, options as Parameters<typeof res.cookies.set>[2])
            ),
        },
      }
    );
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as "email",
    });
    if (!error) return res;
    console.error("[auth/callback] verifyOtp error:", error.message);
    return NextResponse.redirect(errorUrl);
  }

  return NextResponse.redirect(errorUrl);
}

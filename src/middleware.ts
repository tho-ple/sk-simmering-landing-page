import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const ALLOWED_EMAILS = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function createSupabaseClient(req: NextRequest, res: NextResponse) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        // Keep Supabase's own cookie options (notably maxAge). Dropping them turns the
        // auth cookies into session cookies, which logs the user out when the browser closes.
        // They must also stay readable by the browser client used on /login.
        setAll: (cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) =>
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, {
              path: "/",
              sameSite: "lax",
              ...options,
              secure: process.env.NODE_ENV === "production",
            } as Parameters<typeof res.cookies.set>[2])
          ),
      },
    }
  );
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isProtectedPage =
    pathname.startsWith("/admin") &&
    !pathname.startsWith("/login") &&
    !pathname.startsWith("/auth/callback");

  const isProtectedAPI = pathname.startsWith("/api/admin/");

  if (!isProtectedPage && !isProtectedAPI) {
    return NextResponse.next();
  }

  const res = NextResponse.next();
  const supabase = createSupabaseClient(req, res);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (isProtectedAPI) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  const email = user.email?.toLowerCase() ?? "";
  if (!ALLOWED_EMAILS.includes(email)) {
    if (isProtectedAPI) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("error", "not_allowed");
    return NextResponse.redirect(loginUrl);
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};

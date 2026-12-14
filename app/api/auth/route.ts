import { NextResponse } from "next/server";
import { getUserRole } from "@/lib/auth-roles";
import {
  createSupabaseAuthClient,
  getAuthenticatedStaff,
} from "@/lib/supabase-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthenticatedStaff();
    return NextResponse.json({ ok: true, user });
  } catch {
    return NextResponse.json({ ok: true, user: null });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const supabase = await createSupabaseAuthClient();

    if (body.action === "signin") {
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const password = typeof body.password === "string" ? body.password : "";
      if (!email || !password) {
        return NextResponse.json(
          { ok: false, error: "Email and password are required." },
          { status: 400 }
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error || !data.user?.email) {
        return NextResponse.json(
          { ok: false, error: error?.message ?? "Invalid email or password." },
          { status: 401 }
        );
      }

      const signedEmail = data.user.email.trim().toLowerCase();
      return NextResponse.json({
        ok: true,
        user: {
          email: signedEmail,
          role: getUserRole(signedEmail, process.env.SUPERVISOR_EMAILS),
        },
      });
    }

    if (body.action === "signup") {
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const password = typeof body.password === "string" ? body.password : "";
      if (!email || password.length < 6) {
        return NextResponse.json(
          { ok: false, error: "Enter a valid email and a password of at least 6 characters." },
          { status: 400 }
        );
      }

      const forwardedHost = request.headers.get("x-forwarded-host");
      const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
      const origin =
        process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
        (forwardedHost ? `${forwardedProto}://${forwardedHost}` : new URL(request.url).origin);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
        },
      });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
      }

      const needsConfirmation = !data.session;
      const signedEmail = data.user?.email?.trim().toLowerCase() ?? email.toLowerCase();
      return NextResponse.json({
        ok: true,
        needsConfirmation,
        user: needsConfirmation
          ? null
          : {
              email: signedEmail,
              role: getUserRole(signedEmail, process.env.SUPERVISOR_EMAILS),
            },
      });
    }

    if (body.action === "signout") {
      await supabase.auth.signOut();
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: "Unknown auth action." }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication error.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getUserRole, type UserRole } from "./auth-roles";

export type AuthenticatedStaff = {
  email: string;
  role: UserRole;
};

/**
 * Lazily creates a server-side Supabase Auth client backed by HTTP-only cookies.
 */
export async function createSupabaseAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase Auth is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local and Vercel Environment Variables."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot mutate cookies directly; proxy.ts refreshes sessions.
        }
      },
    },
  });
}

/**
 * Verifies the active Supabase JWT with Supabase Auth (via getUser, not getSession)
 * and computes the staff role from SUPERVISOR_EMAILS.
 */
export async function getAuthenticatedStaff(): Promise<AuthenticatedStaff | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email) {
    return null;
  }

  const email = data.user.email.trim().toLowerCase();
  const role = getUserRole(email, process.env.SUPERVISOR_EMAILS);
  return { email, role };
}

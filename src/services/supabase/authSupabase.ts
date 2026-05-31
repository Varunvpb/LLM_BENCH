import type {
  User,
  AuthCredentials,
  RegisterData,
  ServiceResult,
  UserRole,
} from "@/types";
import { createClient } from "@/lib/supabase/client";

function mapUser(row: {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar_url?: string | null;
  created_at: string;
  experiments_run: number;
  datasets_created: number;
}): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role as UserRole,
    avatarUrl: row.avatar_url ?? undefined,
    joinDate: row.created_at,
    experimentsRun: row.experiments_run,
    datasetsCreated: row.datasets_created,
  };
}

export async function supabaseLogin(
  credentials: AuthCredentials
): Promise<ServiceResult<User>> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  });

  if (error) return { data: null, error: error.message };

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("*")
    .eq("id", data.user.id)
    .single();

  if (profileError || !profile) {
    return { data: null, error: "Failed to load user profile" };
  }

  return { data: mapUser(profile), error: null };
}

export async function supabaseRegister(
  data: RegisterData
): Promise<ServiceResult<User>> {
  const supabase = createClient();
  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: { name: data.name, role: "Researcher" },
    },
  });

  if (error) return { data: null, error: error.message };
  if (!authData.user) return { data: null, error: "Registration failed" };

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", authData.user.id)
    .single();

  if (profile) return { data: mapUser(profile), error: null };

  return {
    data: {
      id: authData.user.id,
      email: data.email,
      name: data.name,
      role: "Researcher",
      joinDate: new Date().toISOString(),
      experimentsRun: 0,
      datasetsCreated: 0,
    },
    error: null,
  };
}

export async function supabaseGuestLogin(): Promise<ServiceResult<User>> {
  return {
    data: null,
    error: "Guest login is only available in mock mode. Please sign in or register.",
  };
}

export async function supabaseLogout(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
}

export async function supabaseGetCurrentUser(): Promise<ServiceResult<User>> {
  const supabase = createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) return { data: null, error: "Not authenticated" };

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return { data: null, error: "Failed to load user profile" };
  }

  return { data: mapUser(profile), error: null };
}

export async function supabaseUpdateProfile(
  userId: string,
  updates: Partial<Pick<User, "name">>
): Promise<ServiceResult<User>> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("users")
    .update({ name: updates.name })
    .eq("id", userId)
    .select()
    .single();

  if (error || !data) return { data: null, error: error?.message ?? "Update failed" };
  return { data: mapUser(data), error: null };
}

export async function supabaseResetPassword(
  email: string
): Promise<ServiceResult<boolean>> {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login`,
  });
  if (error) return { data: null, error: error.message };
  return { data: true, error: null };
}

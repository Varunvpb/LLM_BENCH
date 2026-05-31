import { isMockMode } from "@/lib/config";
import type { User, AuthCredentials, RegisterData, ServiceResult } from "@/types";
import * as mock from "./mock/authMock";
import * as supabase from "./supabase/authSupabase";

export async function login(credentials: AuthCredentials): Promise<ServiceResult<User>> {
  return isMockMode() ? mock.mockLogin(credentials) : supabase.supabaseLogin(credentials);
}

export async function register(data: RegisterData): Promise<ServiceResult<User>> {
  return isMockMode() ? mock.mockRegister(data) : supabase.supabaseRegister(data);
}

export async function guestLogin(): Promise<ServiceResult<User>> {
  return isMockMode() ? mock.mockGuestLogin() : supabase.supabaseGuestLogin();
}

export async function logout(): Promise<void> {
  return isMockMode() ? mock.mockLogout() : supabase.supabaseLogout();
}

export async function getCurrentUser(): Promise<ServiceResult<User>> {
  return isMockMode() ? mock.mockGetCurrentUser() : supabase.supabaseGetCurrentUser();
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<User, "name">>
): Promise<ServiceResult<User>> {
  return isMockMode()
    ? mock.mockUpdateProfile(userId, updates)
    : supabase.supabaseUpdateProfile(userId, updates);
}

export async function resetPassword(email: string): Promise<ServiceResult<boolean>> {
  return isMockMode() ? mock.mockResetPassword(email) : supabase.supabaseResetPassword(email);
}

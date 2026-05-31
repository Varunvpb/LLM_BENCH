import type {
  User,
  AuthCredentials,
  RegisterData,
  ServiceResult,
} from "@/types";
import { mockUsers, mockPasswords } from "@/mock/users";
import { delay, generateId } from "@/lib/utils";

const SESSION_KEY = "llmbench-mock-session";

function getStoredSession(): User | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as User;
  } catch {
    return null;
  }
}

function setStoredSession(user: User | null): void {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export async function mockLogin(
  credentials: AuthCredentials
): Promise<ServiceResult<User>> {
  await delay(800);
  const user = mockUsers.find(
    (u) => u.email.toLowerCase() === credentials.email.toLowerCase()
  );
  const password = mockPasswords[credentials.email.toLowerCase()] ?? mockPasswords[credentials.email];

  if (!user || password !== credentials.password) {
    return { data: null, error: "Invalid email or password" };
  }

  setStoredSession(user);
  return { data: user, error: null };
}

export async function mockRegister(
  data: RegisterData
): Promise<ServiceResult<User>> {
  await delay(1000);
  const existing = mockUsers.find(
    (u) => u.email.toLowerCase() === data.email.toLowerCase()
  );
  if (existing) {
    return { data: null, error: "An account with this email already exists" };
  }

  const newUser: User = {
    id: generateId(),
    email: data.email,
    name: data.name,
    role: "Researcher",
    joinDate: new Date().toISOString(),
    experimentsRun: 0,
    datasetsCreated: 0,
  };

  mockUsers.push(newUser);
  mockPasswords[data.email] = data.password;
  setStoredSession(newUser);
  return { data: newUser, error: null };
}

export async function mockGuestLogin(): Promise<ServiceResult<User>> {
  await delay(600);
  const guest: User = {
    id: "guest-" + generateId(),
    email: "guest@llmeval.com",
    name: "Guest User",
    role: "Viewer",
    joinDate: new Date().toISOString(),
    experimentsRun: 0,
    datasetsCreated: 0,
  };
  setStoredSession(guest);
  return { data: guest, error: null };
}

export async function mockLogout(): Promise<void> {
  await delay(300);
  setStoredSession(null);
}

export async function mockGetCurrentUser(): Promise<ServiceResult<User>> {
  await delay(400);
  const user = getStoredSession();
  if (!user) {
    return { data: null, error: "Not authenticated" };
  }
  const fresh = mockUsers.find((u) => u.id === user.id) ?? user;
  return { data: fresh, error: null };
}

export async function mockUpdateProfile(
  userId: string,
  updates: Partial<Pick<User, "name">>
): Promise<ServiceResult<User>> {
  await delay(600);
  const idx = mockUsers.findIndex((u) => u.id === userId);
  if (idx === -1) return { data: null, error: "User not found" };
  mockUsers[idx] = { ...mockUsers[idx], ...updates };
  setStoredSession(mockUsers[idx]);
  return { data: mockUsers[idx], error: null };
}

export async function mockResetPassword(
  _email: string
): Promise<ServiceResult<boolean>> {
  await delay(800);
  return { data: true, error: null };
}

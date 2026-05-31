import type { User } from "@/types";

export const mockUsers: User[] = [
  {
    id: "user-demo-1",
    email: "demo1@llmeval.com",
    name: "Alex Chen",
    role: "Researcher",
    avatarUrl: undefined,
    joinDate: "2025-01-15T00:00:00Z",
    experimentsRun: 12,
    datasetsCreated: 4,
  },
  {
    id: "user-demo-2",
    email: "demo2@llmeval.com",
    name: "Sarah Mitchell",
    role: "Analyst",
    avatarUrl: undefined,
    joinDate: "2025-02-20T00:00:00Z",
    experimentsRun: 8,
    datasetsCreated: 2,
  },
  {
    id: "user-demo-3",
    email: "demo3@llmeval.com",
    name: "James Wilson",
    role: "Viewer",
    avatarUrl: undefined,
    joinDate: "2025-03-10T00:00:00Z",
    experimentsRun: 3,
    datasetsCreated: 1,
  },
];

export const mockPasswords: Record<string, string> = {
  "demo1@llmeval.com": "Demo@123",
  "demo2@llmeval.com": "Demo@123",
  "demo3@llmeval.com": "Demo@123",
};

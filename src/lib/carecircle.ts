import type { Tables } from "@/integrations/supabase/types";

export type Assistance = Tables<"assistance_requests">;
export type Role = "elderly" | "volunteer" | "admin";
export const categories = [
  "Hospital / medical",
  "Medicine pickup",
  "Groceries",
  "Transportation",
  "Digital assistance",
  "Other",
] as const;
export function nextStatus(status: string): string | null {
  if (status === "Pending") return "Accepted";
  if (status === "Accepted") return "In Progress";
  if (status === "In Progress") return "Completed";
  return null;
}
export function canAdvance(
  request: Pick<Assistance, "status" | "elderly_id" | "volunteer_id">,
  userId: string,
  role: Role,
) {
  return (
    role === "volunteer" &&
    (request.status === "Pending"
      ? request.elderly_id !== userId
      : request.volunteer_id === userId && nextStatus(request.status) !== null)
  );
}
export const demoRequests: Assistance[] = [
  {
    id: "demo-1",
    elderly_id: "demo",
    volunteer_id: "demo-volunteer",
    requester_name: "Margaret",
    volunteer_name: "Ananya Sharma",
    category: "Groceries",
    title: "Weekly grocery shopping",
    description:
      "A little help picking up fresh vegetables, milk, and other essentials from the neighborhood market.",
    preferred_at: "2026-12-08T10:00:00",
    location: "Neighborhood market",
    status: "Accepted",
    created_at: "2026-12-07T08:00:00",
  },
  {
    id: "demo-2",
    elderly_id: "demo",
    volunteer_id: null,
    requester_name: "Margaret",
    volunteer_name: null,
    category: "Hospital / medical",
    title: "Ride to my doctor’s appointment",
    description:
      "I need someone to accompany me to my routine check-up and help me get home afterwards.",
    preferred_at: "2026-12-10T09:30:00",
    location: "City Care Hospital",
    status: "Pending",
    created_at: "2026-12-07T08:00:00",
  },
  {
    id: "demo-3",
    elderly_id: "demo",
    volunteer_id: "demo-volunteer",
    requester_name: "Margaret",
    volunteer_name: "Rahul Mehta",
    category: "Medicine pickup",
    title: "Pick up my monthly medicines",
    description: "Collect my prescription from the local pharmacy.",
    preferred_at: "2026-12-05T16:00:00",
    location: "Community pharmacy",
    status: "Completed",
    created_at: "2026-12-04T08:00:00",
  },
];

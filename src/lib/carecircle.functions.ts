import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getCareCircle = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    const [profile, roles, requests, appointments, contacts, feedback, messages, preferences] =
      await Promise.all([
        db.from("profiles").select("*").eq("id", context.userId).single(),
        db.from("user_roles").select("*").eq("user_id", context.userId),
        db
          .from("assistance_requests")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
        db.from("appointments").select("*").order("scheduled_at").limit(100),
        db.from("emergency_contacts").select("*").limit(100),
        db.from("feedback").select("*").limit(200),
        db.from("messages").select("*").order("created_at").limit(500),
        db.from("volunteer_preferences").select("*").eq("user_id", context.userId).maybeSingle(),
      ]);
    for (const result of [
      profile,
      roles,
      requests,
      appointments,
      contacts,
      feedback,
      messages,
      preferences,
    ])
      if (result.error) throw new Error(result.error.message);
    const role = roles.data?.some((r) => r.role === "admin")
      ? "admin"
      : roles.data?.some((r) => r.role === "volunteer")
        ? "volunteer"
        : "elderly";
    const users = role === "admin" ? await db.from("profiles").select("*").limit(500) : null;
    return {
      userId: context.userId,
      profile: profile.data,
      role,
      requests: requests.data ?? [],
      appointments: appointments.data ?? [],
      contacts: contacts.data ?? [],
      feedback: feedback.data ?? [],
      messages: messages.data ?? [],
      preferences: preferences.data,
      users: users?.data ?? [],
    };
  });

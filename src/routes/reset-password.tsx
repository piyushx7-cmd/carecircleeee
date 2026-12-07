import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HeartHandshake } from "lucide-react";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — CareCircle" },
      { name: "description", content: "Securely reset your CareCircle password." },
      { property: "og:title", content: "Reset your password — CareCircle" },
      { property: "og:description", content: "Securely reset your CareCircle password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPassword,
});
function ResetPassword() {
  const [recovery, setRecovery] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setRecovery(window.location.hash.includes("type=recovery"));
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password !== f.get("confirm")) {
      setMessage("The passwords do not match.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMessage(error.message);
    else {
      setDone(true);
      setMessage("Your password has been updated.");
    }
  };
  return (
    <main className="recovery-page">
      <HeartHandshake size={40} />
      <h1>CareCircle</h1>
      <h2>Reset your password</h2>
      {done ? (
        <>
          <p>{message}</p>
          <Button asChild>
            <Link to="/">Back to my dashboard</Link>
          </Button>
        </>
      ) : recovery ? (
        <form className="dialog-form" onSubmit={submit}>
          <label>
            New password
            <Input type="password" name="password" required minLength={8} />
          </label>
          <label>
            Confirm password
            <Input type="password" name="confirm" required minLength={8} />
          </label>
          <p role="status">{message}</p>
          <Button>Save new password</Button>
        </form>
      ) : (
        <>
          <p>Open the password reset link from your email to continue.</p>
          <Button asChild variant="outline">
            <Link to="/">Back to CareCircle</Link>
          </Button>
        </>
      )}
    </main>
  );
}

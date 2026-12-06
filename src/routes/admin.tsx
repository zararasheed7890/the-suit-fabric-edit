import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { supabase } from "@/integrations/supabase/client";
import { brand } from "@/lib/brand";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: `Admin — ${brand.name}` },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  ssr: false,
  component: AdminPage,
});

type Status = "loading" | "signed-out" | "not-admin" | "admin";

function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    let active = true;
    const check = async (s: Session | null) => {
      if (!active) return;
      setSession(s);
      if (!s) return setStatus("signed-out");
      const { data, error } = await supabase.rpc("has_role", {
        _user_id: s.user.id,
        _role: "admin",
      });
      if (active) setStatus(!error && data ? "admin" : "not-admin");
    };
    supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      void check(s);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (status === "loading") {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-5">
        <p className="text-muted-foreground">Checking your account…</p>
      </main>
    );
  }

  if (status === "signed-out") return <AdminLogin />;

  if (status === "not-admin") {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
        <h1 className="text-3xl">Not an admin account</h1>
        <p className="text-muted-foreground">
          {session?.user.email} is signed in but doesn&apos;t have admin access. If this is the
          owner&apos;s email, confirm it from the email link first.
        </p>
        <button
          type="button"
          className="text-sm text-primary underline"
          onClick={() => supabase.auth.signOut()}
        >
          Sign out
        </button>
      </main>
    );
  }

  return <AdminDashboard email={session?.user.email ?? ""} />;
}

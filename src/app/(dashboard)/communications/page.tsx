import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTemplatesByLodge } from "@/lib/queries/email";
import { seedDefaultTemplates } from "@/lib/actions/email";
import { TemplatesShell } from "./_components/templates-shell";
import type { EmailTemplate } from "@/types/database";

export default async function CommunicationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("lodge_id")
    .eq("id", user.id)
    .single();

  if (!profile?.lodge_id) redirect("/onboarding");

  // Seed default templates if none exist
  let templates = await getTemplatesByLodge(supabase, profile.lodge_id);

  if (templates.length === 0) {
    await seedDefaultTemplates();
    templates = await getTemplatesByLodge(supabase, profile.lodge_id);
  }

  // Fetch full template objects for the editor
  const { data: fullTemplates } = await supabase
    .from("email_templates")
    .select("*")
    .eq("lodge_id", profile.lodge_id)
    .order("created_at");

  return (
    <TemplatesShell
      templates={templates}
      templatesFull={(fullTemplates ?? []) as EmailTemplate[]}
    />
  );
}

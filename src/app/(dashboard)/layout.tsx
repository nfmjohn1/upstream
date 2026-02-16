import { Sidebar } from "@/components/layout/sidebar";
import { TopNav } from "@/components/layout/top-nav";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let userName: string | undefined;
  let userRole: string | undefined;

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("name, role")
      .eq("id", user.id)
      .single();

    userName = profile?.name;
    userRole = profile?.role;
  }

  return (
    <div className="min-h-screen bg-parchment">
      <Sidebar />
      <div className="ml-[260px]">
        <TopNav userName={userName} userRole={userRole} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

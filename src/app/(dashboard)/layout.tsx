import { Sidebar } from "@/components/layout/sidebar";
import { TopNav } from "@/components/layout/top-nav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-parchment">
      <Sidebar />
      <div className="ml-[260px]">
        <TopNav />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const session = store.get("session");
  if (!session) {
    redirect("/login");
  }
  const username = session.value;
  const initial = (username?.[0] || "U").toUpperCase();

  async function logoutAction() {
    "use server";
    const s = await cookies();
    s.set("session", "", { path: "/", httpOnly: true, maxAge: 0 });
    redirect("/login");
  }

  return (
    <div className="h-screen bg-background">
      <div className="flex h-screen">
        <aside className="w-64 border-r bg-card/50 backdrop-blur p-4 overflow-y-auto">
          <div className="mb-6 flex items-center gap-2">
            <div className="text-lg m-2 font-semibold">领主管理中心</div>
          </div>
          <nav className="space-y-1">
            <Link href="/dashboard/players" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground">玩家管理</Link>
            <Link href="/dashboard/codes" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground">兑换码管理</Link>
            <Link href="/dashboard/batches" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground">批次管理</Link>
            <Link href="/dashboard/redemptions" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground">任务与兑换中心</Link>
          </nav>
        </aside>

        <main className="flex-1 flex h-full flex-col overflow-hidden">
          <header className="border-b bg-card/50 backdrop-blur">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary text-sm font-semibold">{initial}</div>
                <div className="leading-tight">
                  <div className="text-sm font-medium">{username || "用户"}</div>
                  <div className="text-xs text-muted-foreground">领主</div>
                </div>
              </div>
              <form action={logoutAction}>
                <Button type="submit" variant="outline">退出登录</Button>
              </form>
            </div>
          </header>
          <section className="flex-1 overflow-y-auto w-full p-6">{children}</section>
        </main>
      </div>
    </div>
  );
}

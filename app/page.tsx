import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import RotatingHeading from "@/components/rotating-heading";

export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  async function enterAction() {
    "use server";
    const store = await cookies();
    const session = store.get("session");
    if (session) {
      redirect("/dashboard");
    }
    redirect("/login");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
      {/* 背景网格（与登录页保持一致） */}
      <div className="pointer-events-none absolute inset-0">
        <svg className="absolute inset-0 h-full w-full opacity-60" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* 主内容 */}
      <div className="relative z-10 w-full max-w-3xl px-6">
        <div className="mb-10 text-center">
          <RotatingHeading />
        </div>

        <div className="flex items-center justify-center gap-3">
          <form action={enterAction}>
            <Button size="lg" className="rounded-full px-8">立即进入</Button>
          </form>
        </div>
      </div>
    </div>
  );
}

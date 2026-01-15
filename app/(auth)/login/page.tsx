import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const dynamic = "force-dynamic";

async function isLoggedIn() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get("session"));
}

export default async function LoginPage() {
  if (await isLoggedIn()) {
    redirect("/dashboard");
  }

  async function loginAction(formData: FormData) {
    "use server";
    const username = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "").trim();

    // Placeholder auth: accept any non-empty credentials
    if (!username || !password) {
      // In a real app, surface errors via redirect/search params or toast
      redirect("/login?error=missing_credentials");
    }

    // Set a demo session cookie. Replace with real auth later.
    const store = await cookies();
    store.set("session", username, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
    });

    redirect("/dashboard");
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
      {/* 渐变背景叠加网格线条，极简风格 */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        <svg className="absolute inset-0 h-full w-full opacity-60" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-sm px-8">
        <div className="mb-8 space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">欢迎登录管理平台</h1>
        </div>
        <form action={loginAction} className="space-y-6">
          <div className="space-y-1.5">
            <Label htmlFor="username">账号</Label>
            <Input
              id="username"
              name="username"
              placeholder="请输入账号"
              className="bg-transparent rounded-none border-0 border-b px-0 focus-visible:ring-0 focus-visible:border-foreground/70"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="请输入密码"
              className="bg-transparent rounded-none border-0 border-b px-0 focus-visible:ring-0 focus-visible:border-foreground/70"
            />
          </div>
          <Button type="submit" className="w-full rounded-full">立即登录</Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">提示：当前为演示登录，任意非空账号与密码均可登录。</p>
      </div>
    </div>
  );
}

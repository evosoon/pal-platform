import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">页面未找到</h1>
        <p className="text-sm text-muted-foreground">抱歉，您访问的页面不存在或已被移除。</p>
      </div>
      <Link href="/">
        <Button className="rounded-full px-6">返回首页</Button>
      </Link>
    </div>
  );
}


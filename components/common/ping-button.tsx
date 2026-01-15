"use client";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import { useToast } from "@/hooks/use-toast";

export function PingButton() {
  const { success, error } = useToast();

  async function onClick() {
    try {
      const res = await api.get<{ ok: boolean; time: number }>("/api/ping", {
        onError: (err) => error("请求失败", err.message),
      });
      if (res.ok) {
        success("请求成功", new Date(res.time).toLocaleString());
      }
    } catch (e) {
      // handled via onError
    }
  }

  return (
    <Button onClick={onClick} variant="outline">测试网络请求</Button>
  );
}


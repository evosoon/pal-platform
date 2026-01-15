"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableCaption } from "@/components/ui/table";
import { playersApi } from "@/lib/api/platform";
import type { Player } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function PlayersPage() {
  const { success, error } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [players, setPlayers] = React.useState<Player[]>([]);
  const [inputId, setInputId] = React.useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await playersApi.list();
      if ("data" in res) setPlayers(res.data);
      else error("加载失败", res.error.message);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    load();
  }, []);

  async function onSync() {
    const id = inputId.trim();
    if (!id) return;
    setLoading(true);
    try {
      const res = await playersApi.sync(id);
      if ("data" in res) {
        success("同步成功", `${res.data.nickname} / 区号${res.data.zone}`);
        await load();
        setInputId("");
      } else {
        error("同步失败", res.error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id: string) {
    setLoading(true);
    try {
      const res = await playersApi.delete(id);
      if ("data" in res) {
        success("已删除", res.data.id);
        setPlayers((prev) => prev.filter((p) => p.id !== id));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">玩家管理</h2>
      <div className="flex items-end gap-2">
        <div className="space-y-1">
          <label className="text-sm">玩家ID</label>
          <Input value={inputId} onChange={(e) => setInputId(e.target.value)} placeholder="输入玩家ID" />
        </div>
        <Button onClick={onSync} disabled={!inputId || loading}>同步/登录</Button>
        <Button variant="outline" onClick={load} disabled={loading}>刷新列表</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>区号</TableHead>
            <TableHead>昵称</TableHead>
            <TableHead>创建时间</TableHead>
            <TableHead>操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.map((p) => (
            <TableRow key={p.id}>
              <TableCell>{p.id}</TableCell>
              <TableCell>{p.zone}</TableCell>
              <TableCell>{p.nickname}</TableCell>
              <TableCell>{new Date(p.createdAt).toLocaleString()}</TableCell>
              <TableCell>
                <Button size="sm" variant="outline" onClick={() => onDelete(p.id)}>删除</Button>
              </TableCell>
            </TableRow>
          ))}
          {players.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">暂无数据</TableCell>
            </TableRow>
          )}
        </TableBody>
        <TableCaption>{loading ? "加载中..." : "共 " + players.length + " 条"}</TableCaption>
      </Table>
    </div>
  );
}

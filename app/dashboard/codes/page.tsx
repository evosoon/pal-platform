"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableCaption } from "@/components/ui/table";
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { cdksApi } from "@/lib/api/platform";
import type { CDK } from "@/lib/types";

function StatusPill({ status }: { status: CDK["status"] }) {
  const color = status === "unused" ? "bg-green-600/20 text-green-700" : status === "redeemed" ? "bg-foreground/10 text-muted-foreground" : "bg-red-600/20 text-red-700";
  const label = status === "unused" ? "未使用" : status === "redeemed" ? "已兑换" : "已过期";
  return <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs ${color}`}>{label}</span>;
}

export default function CodesPage() {
  const { success, error } = useToast();
  const [loading, setLoading] = React.useState(false);
  const [cdks, setCdks] = React.useState<CDK[]>([]);
  const [statusFilter, setStatusFilter] = React.useState<"all" | CDK["status"]>("all");
  const [statusSort, setStatusSort] = React.useState<"none" | "asc" | "desc">("none");
  const [importOpen, setImportOpen] = React.useState(false);
  const [generateOpen, setGenerateOpen] = React.useState(false);
  const [importText, setImportText] = React.useState("");
  const [genCount, setGenCount] = React.useState(5);
  const [genPrefix, setGenPrefix] = React.useState("PAL");

  async function load() {
    setLoading(true);
    try {
      const res = await cdksApi.list();
      if ("data" in res) setCdks(res.data);
      else error("加载失败", res.error.message);
    } finally {
      setLoading(false);
    }
  }
  React.useEffect(() => { load(); }, []);

  async function onImport() {
    const parts = importText.split(/[\n,]/).map((x) => x.trim()).filter(Boolean);
    if (parts.length === 0) return;
    setLoading(true);
    try {
      const res = await cdksApi.import(parts);
      if ("data" in res) {
        success("导入成功", `新增 ${res.data.length} 条`);
        setImportOpen(false);
        setImportText("");
        await load();
      } else error("导入失败", res.error.message);
    } finally { setLoading(false); }
  }

  async function onGenerate() {
    if (!Number.isFinite(genCount) || genCount <= 0) return;
    setLoading(true);
    try {
      const res = await cdksApi.generate({ count: genCount, prefix: genPrefix });
      if ("data" in res) {
        success("生成成功", `新增 ${res.data.length} 条`);
        setGenerateOpen(false);
        await load();
      } else error("生成失败", res.error.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">兑换码管理</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>导入 CDK</Button>
          <Button onClick={() => setGenerateOpen(true)}>生成 CDK</Button>
          <Button variant="outline" onClick={load} disabled={loading}>刷新</Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">筛选状态</span>
          <select className="rounded border bg-transparent p-1 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)}>
            <option value="all">全部</option>
            <option value="unused">未使用</option>
            <option value="redeemed">已兑换</option>
            <option value="expired">已过期</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">排序</span>
          <Button variant={statusSort === "none" ? "default" : "outline"} size="sm" onClick={() => setStatusSort("none")}>无</Button>
          <Button variant={statusSort === "asc" ? "default" : "outline"} size="sm" onClick={() => setStatusSort("asc")}>状态升序</Button>
          <Button variant={statusSort === "desc" ? "default" : "outline"} size="sm" onClick={() => setStatusSort("desc")}>状态降序</Button>
        </div>
      </div>

      {(() => {
        const orderMap: Record<CDK["status"], number> = { unused: 0, redeemed: 1, expired: 2 };
        let rows = cdks.slice();
        if (statusFilter !== "all") rows = rows.filter((c) => c.status === statusFilter);
        if (statusSort !== "none") rows.sort((a, b) => statusSort === "asc" ? orderMap[a.status] - orderMap[b.status] : orderMap[b.status] - orderMap[a.status]);
        return (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>兑换码</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>过期时间</TableHead>
                <TableHead>创建时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
          {rows.map((c) => (
            <TableRow key={c.code}>
              <TableCell className="font-mono">{c.code}</TableCell>
              <TableCell><StatusPill status={c.status} /></TableCell>
              <TableCell>{c.expiresAt ? new Date(c.expiresAt).toLocaleString() : "-"}</TableCell>
              <TableCell>{new Date(c.createdAt).toLocaleString()}</TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">暂无数据</TableCell>
            </TableRow>
          )}
            </TableBody>
            <TableCaption>{loading ? "加载中..." : `共 ${rows.length} 条（总 ${cdks.length} 条）`}</TableCaption>
          </Table>
        );
      })()}

      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogHeader>
          <DialogTitle>导入 CDK</DialogTitle>
          <DialogDescription>支持换行或逗号分隔</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <textarea className="w-full min-h-40 rounded-md border bg-transparent p-2" value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="PAL-XXXX-YYYY\nPAL-AAAA-BBBB" />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setImportOpen(false)}>取消</Button>
          <Button onClick={onImport} disabled={loading}>导入</Button>
        </DialogFooter>
      </Dialog>

      <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
        <DialogHeader>
          <DialogTitle>生成 CDK</DialogTitle>
          <DialogDescription>设置生成数量与前缀</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm">数量</label>
            <Input type="number" value={genCount} onChange={(e) => setGenCount(parseInt(e.target.value || "0", 10))} />
          </div>
          <div>
            <label className="text-sm">前缀</label>
            <Input value={genPrefix} onChange={(e) => setGenPrefix(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setGenerateOpen(false)}>取消</Button>
          <Button onClick={onGenerate} disabled={loading || genCount <= 0}>生成</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

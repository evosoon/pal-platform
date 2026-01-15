"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableCaption } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { playersApi, cdksApi, tasksApi, settingsApi } from "@/lib/api/platform";
import type { Player, CDK, Task } from "@/lib/types";

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-48 rounded bg-muted">
      <div className="h-2 rounded bg-primary transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export default function RedemptionsPage() {
  const { success, error } = useToast();
  const [players, setPlayers] = React.useState<Player[]>([]);
  const [cdks, setCdks] = React.useState<CDK[]>([]);
  const [cdkFilter, setCdkFilter] = React.useState<"all" | CDK["status"]>("unused");
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [selectedPlayers, setSelectedPlayers] = React.useState<string[]>([]);
  const [selectedCodes, setSelectedCodes] = React.useState<string[]>([]);
  const [autoRun, setAutoRun] = React.useState<boolean>(true);

  async function loadAll() {
    const [p, c, t, s] = await Promise.all([playersApi.list(), cdksApi.list(), tasksApi.list(), settingsApi.get()]).catch(() => [] as any);
    if (p && "data" in p) setPlayers(p.data);
    if (c && "data" in c) setCdks(c.data);
    if (t && "data" in t) setTasks(t.data);
    if (s && "data" in s) setAutoRun(s.data.autoRun);
  }

  React.useEffect(() => { loadAll(); }, []);

  // Poll when any task is running
  React.useEffect(() => {
    const hasRunning = tasks.some((t) => t.status === "running");
    if (!hasRunning) return;
    const i = setInterval(async () => {
      const res = await tasksApi.list();
      if ("data" in res) setTasks(res.data);
    }, 1200);
    return () => clearInterval(i);
  }, [tasks]);

  function toggleSelected(list: string[], value: string, set: (v: string[]) => void) {
    set(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  async function createTask() {
    if (selectedPlayers.length === 0 || selectedCodes.length === 0) return;
    const res = await tasksApi.create({ playerIds: selectedPlayers, codes: selectedCodes });
    if ("data" in res) {
      success("任务已创建", res.data.id);
      setTasks((prev) => [res.data, ...prev]);
    } else error("创建失败", res.error.message);
  }

  async function setAutoRunToggle(next: boolean) {
    setAutoRun(next);
    const res = await settingsApi.patch({ autoRun: next });
    if (!("data" in res)) error("设置失败", res.error.message);
  }

  const tabs = [
    { key: "queued", label: "未开始" },
    { key: "running", label: "执行中" },
    { key: "completed", label: "已完成" },
  ] as const;
  const [activeTab, setActiveTab] = React.useState<typeof tabs[number]["key"]>("queued");

  const filtered = tasks.filter((t) => t.status === activeTab);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">任务与兑换中心</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={autoRun} onChange={(e) => setAutoRunToggle(e.target.checked)} /> 定时任务自动执行</label>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="text-sm font-medium">玩家选择器</div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>选择</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>昵称</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {players.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <input type="checkbox" checked={selectedPlayers.includes(p.id)} onChange={() => toggleSelected(selectedPlayers, p.id, setSelectedPlayers)} />
                  </TableCell>
                  <TableCell>{p.id}</TableCell>
                  <TableCell>{p.nickname}</TableCell>
                </TableRow>
              ))}
              {players.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">暂无玩家</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="space-y-3">
          <div className="text-sm font-medium">CDK 选择器</div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">筛选状态</span>
            <select className="rounded border bg-transparent p-1 text-sm" value={cdkFilter} onChange={(e) => setCdkFilter(e.target.value as any)}>
              <option value="all">全部</option>
              <option value="unused">未使用</option>
              <option value="redeemed">已兑换</option>
              <option value="expired">已过期</option>
            </select>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>选择</TableHead>
                <TableHead>兑换码</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(cdkFilter === "all" ? cdks : cdks.filter((x) => x.status === cdkFilter)).map((c) => (
                <TableRow key={c.code}>
                  <TableCell>
                    <input type="checkbox" checked={selectedCodes.includes(c.code)} onChange={() => toggleSelected(selectedCodes, c.code, setSelectedCodes)} />
                  </TableCell>
                  <TableCell className="font-mono">{c.code}</TableCell>
                  <TableCell>{c.status}</TableCell>
                </TableRow>
              ))}
              {(cdkFilter === "all" ? cdks : cdks.filter((x) => x.status === cdkFilter)).length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">暂无CDK</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={createTask} disabled={selectedPlayers.length === 0 || selectedCodes.length === 0}>开始批量兑换</Button>
        <span className="text-sm text-muted-foreground">已选择玩家 {selectedPlayers.length} 人，CDK {selectedCodes.length} 个</span>
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <Button key={t.key} variant={activeTab === t.key ? "default" : "outline"} onClick={() => setActiveTab(t.key)}>{t.label}</Button>
          ))}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>任务ID</TableHead>
              <TableHead>玩家数</TableHead>
              <TableHead>CDK数</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>进度</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-mono">{t.id}</TableCell>
                <TableCell>{t.players.length}</TableCell>
                <TableCell>{t.cdks.length}</TableCell>
                <TableCell>{t.status}</TableCell>
                <TableCell>
                  {t.status === "running" ? (
                    <div className="flex items-center gap-2">
                      <ProgressBar value={t.progress} />
                      <span className="text-xs text-muted-foreground">预计耗时15秒，请稍候…</span>
                    </div>
                  ) : t.status === "completed" ? "100%" : "0%"}
                </TableCell>
                <TableCell>
                  {t.status === "queued" && (<Button size="sm" variant="outline" onClick={async () => {
                    const res = await tasksApi.start(t.id);
                    if ("data" in res) setTasks((prev) => prev.map((x) => x.id === t.id ? res.data : x));
                  }}>开始</Button>)}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">暂无任务</TableCell></TableRow>
            )}
          </TableBody>
          <TableCaption>任务列表</TableCaption>
        </Table>
      </div>
    </div>
  );
}

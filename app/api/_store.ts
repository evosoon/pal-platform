import type { Player, CDK, Task, Settings } from "@/lib/types";

// In-memory mock store (dev only)
export const store = {
  players: [] as Player[],
  cdks: [] as CDK[],
  tasks: [] as Task[],
  settings: { autoRun: true } as Settings,
  timers: new Map<string, NodeJS.Timer>(),
};

function now() {
  return new Date().toISOString();
}

export function syncPlayer(id: string): Player {
  const existing = store.players.find((p) => p.id === id);
  if (existing) return existing;
  const zone = String(1 + Math.floor(Math.random() * 3));
  const nickname = `玩家-${id}`;
  const p: Player = { id, zone, nickname, createdAt: now() };
  store.players.push(p);
  return p;
}

export function importCodes(codes: string[]): CDK[] {
  const created: CDK[] = [];
  const set = new Set(store.cdks.map((c) => c.code));
  for (const raw of codes) {
    const code = raw.trim();
    if (!code || set.has(code)) continue;
    const c: CDK = { code, status: "unused", createdAt: now() };
    store.cdks.push(c);
    created.push(c);
    set.add(code);
  }
  return created;
}

export function generateCodes(count: number, prefix = "PAL", expiresAt?: string): CDK[] {
  const out: CDK[] = [];
  const rand = () => Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(2, 6);
  for (let i = 0; i < Math.max(0, Math.min(count, 1000)); i++) {
    const code = `${prefix}-${rand()}-${rand()}`;
    const c: CDK = { code, status: "unused", createdAt: now() };
    if (expiresAt) c.expiresAt = expiresAt;
    store.cdks.push(c);
    out.push(c);
  }
  return out;
}

export function createTask(playerIds: string[], codes: string[]): Task {
  const players = store.players.filter((p) => playerIds.includes(p.id));
  const cdks = store.cdks.filter((c) => codes.includes(c.code));
  const id = `T-${new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)}`;
  const task: Task = {
    id,
    players,
    cdks,
    status: store.settings.autoRun ? "running" : "queued",
    progress: store.settings.autoRun ? 1 : 0,
    createdAt: now(),
    startedAt: store.settings.autoRun ? now() : undefined,
    message: store.settings.autoRun ? "正在批量兑换..." : "任务已创建",
  };
  store.tasks.unshift(task);
  if (store.settings.autoRun) startTask(task.id);
  return task;
}

export function startTask(id: string): Task | undefined {
  const task = store.tasks.find((t) => t.id === id);
  if (!task) return undefined;
  if (task.status === "completed") return task;
  task.status = "running";
  task.startedAt = task.startedAt || now();
  task.message = "预计耗时15秒，请稍候…";
  if (store.timers.has(id)) return task;

  const interval = setInterval(() => {
    task.progress = Math.min(100, task.progress + Math.floor(5 + Math.random() * 10));
    if (task.progress >= 100) {
      clearInterval(interval);
      store.timers.delete(id);
      task.progress = 100;
      task.status = "completed";
      task.completedAt = now();
      task.message = "兑换完成";
      // Mark codes as redeemed if not expired
      for (const c of task.cdks) {
        const ref = store.cdks.find((x) => x.code === c.code);
        if (ref) {
          const expired = ref.expiresAt && Date.parse(ref.expiresAt) < Date.now();
          ref.status = expired ? "expired" : "redeemed";
        }
      }
    }
  }, 800);
  store.timers.set(id, interval);
  return task;
}


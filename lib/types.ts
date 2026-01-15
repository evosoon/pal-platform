export type Player = {
  id: string;
  zone: string;
  nickname: string;
  createdAt: string;
};

export type CDK = {
  code: string;
  status: "unused" | "redeemed" | "expired";
  expiresAt?: string;
  createdAt: string;
};

export type Task = {
  id: string;
  players: Player[];
  cdks: CDK[];
  status: "queued" | "running" | "completed";
  progress: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  message?: string;
};

export type Settings = {
  autoRun: boolean;
};

export type ApiResponse<T> = { data: T } | { error: { code?: string; message: string } };


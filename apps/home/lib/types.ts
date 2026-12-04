export type Task = { id: string; title: string; note: string; due: string; done: boolean; createdAt: string };
export type AppLink = { id: string; name: string; description: string; url: string; icon: string; createdAt: string };
export type Snapshot = { version: 1; tasks: Task[]; apps: AppLink[] };

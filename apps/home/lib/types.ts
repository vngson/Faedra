export type Task = { id: string; title: string; note: string; due: string; done: boolean; createdAt: string };
export type AppLink = { id: string; name: string; description: string; url: string; icon: string; createdAt: string };
export type FamilyState = {revision:number;members:import('./family-tree.ts').FamilyMember[]};
export type Snapshot = { version: 1; tasks: Task[]; apps: AppLink[]; family?:FamilyState };

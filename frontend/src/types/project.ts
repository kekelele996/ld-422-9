import type { ExpenseCategory, ProjectStatus } from "./enums";

export type ExpenseRecord = {
  id: string;
  projectId: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  date: string;
  operatorId: string;
  receiptUrl?: string;
};

export type ExpenseSummaryItem = {
  category: ExpenseCategory;
  amount: number;
  percentage: number;
};

export type ExpenseSummary = {
  total: number;
  count: number;
  remaining: number;
  byCategory: ExpenseSummaryItem[];
};

export type ResearchProject = {
  id: string;
  name: string;
  projectNo: string;
  leaderId: string;
  direction: "Biology" | "Chemistry" | "Physics" | "Materials" | "CS" | "Other";
  startedAt: string;
  expectedEndAt: string;
  actualEndAt?: string;
  status: ProjectStatus;
  totalBudget: number;
  usedBudget: number;
  expenses?: ExpenseRecord[];
  expenseSummary?: ExpenseSummary;
};

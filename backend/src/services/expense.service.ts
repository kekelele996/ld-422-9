import { expenseRecords } from "../prisma/seeds/seed.ts";
import { ExpenseCategory } from "../types/enums.ts";
import type { ExpenseRecord } from "../types/interfaces.ts";
import { ApiError } from "../utils/response.ts";

export const expenseService = {
  listByProject(projectId: string) {
    return expenseRecords
      .filter((expense) => expense.projectId === projectId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  detail(id: string) {
    const expense = expenseRecords.find((item) => item.id === id);
    if (!expense) throw new ApiError(404, "EXPENSE_NOT_FOUND", "支出记录不存在");
    return expense;
  },

  create(projectId: string, input: Partial<ExpenseRecord>) {
    const expense: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      projectId,
      category: (input.category as ExpenseRecord["category"]) ?? ExpenseCategory.Other,
      amount: Number(input.amount ?? 0),
      description: input.description ?? "",
      date: input.date ?? new Date().toISOString().slice(0, 10),
      operatorId: input.operatorId ?? "u-pi",
      receiptUrl: input.receiptUrl
    };
    expenseRecords.unshift(expense);
    return expense;
  },

  update(id: string, input: Partial<ExpenseRecord>) {
    const index = expenseRecords.findIndex((item) => item.id === id);
    if (index === -1) throw new ApiError(404, "EXPENSE_NOT_FOUND", "支出记录不存在");
    expenseRecords[index] = { ...expenseRecords[index], ...input };
    return expenseRecords[index];
  },

  remove(id: string) {
    const index = expenseRecords.findIndex((item) => item.id === id);
    if (index === -1) throw new ApiError(404, "EXPENSE_NOT_FOUND", "支出记录不存在");
    expenseRecords.splice(index, 1);
    return { success: true };
  },

  summaryByProject(projectId: string) {
    const expenses = this.listByProject(projectId);
    const categoryTotals: Record<string, number> = {};
    expenses.forEach((expense) => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] ?? 0) + expense.amount;
    });
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    return {
      total,
      count: expenses.length,
      byCategory: Object.entries(categoryTotals).map(([category, amount]) => ({
        category,
        amount,
        percentage: total > 0 ? Number(((amount / total) * 100).toFixed(2)) : 0
      })).sort((a, b) => b.amount - a.amount)
    };
  },

  summaryAll() {
    const categoryTotals: Record<string, number> = {};
    expenseRecords.forEach((expense) => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] ?? 0) + expense.amount;
    });
    const total = expenseRecords.reduce((sum, e) => sum + e.amount, 0);
    return {
      total,
      count: expenseRecords.length,
      byCategory: Object.entries(categoryTotals).map(([category, amount]) => ({
        category,
        amount,
        percentage: total > 0 ? Number(((amount / total) * 100).toFixed(2)) : 0
      })).sort((a, b) => b.amount - a.amount)
    };
  }
};

import { experiments, expenseRecords, members, projects } from "../prisma/seeds/seed.ts";
import { ProjectStatus } from "../types/enums.ts";
import type { ResearchProject } from "../types/interfaces.ts";
import { ApiError } from "../utils/response.ts";

export const projectService = {
  list(status = "") {
    return status ? projects.filter((project) => project.status === status) : projects;
  },
  detail(id: string) {
    const project = projects.find((item) => item.id === id);
    if (!project) throw new ApiError(404, "PROJECT_NOT_FOUND", "项目不存在");

    const expenses = expenseRecords
      .filter((expense) => expense.projectId === id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const categoryTotals: Record<string, number> = {};
    expenses.forEach((expense) => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] ?? 0) + expense.amount;
    });
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const expenseSummary = {
      total: totalSpent,
      count: expenses.length,
      remaining: project.totalBudget - totalSpent,
      byCategory: Object.entries(categoryTotals).map(([category, amount]) => ({
        category,
        amount,
        percentage: totalSpent > 0 ? Number(((amount / totalSpent) * 100).toFixed(2)) : 0
      })).sort((a, b) => b.amount - a.amount)
    };

    return {
      ...project,
      members: members.filter((member) => member.projectId === id),
      timeline: experiments.filter((experiment) => experiment.projectId === id),
      expenses,
      expenseSummary
    };
  },
  create(input: Partial<ResearchProject>) {
    const project: ResearchProject = {
      id: `pr-${Date.now()}`,
      name: input.name ?? "新研究项目",
      projectNo: input.projectNo ?? `RL-${Date.now()}`,
      leaderId: input.leaderId ?? "u-pi",
      direction: input.direction ?? "Other",
      startedAt: input.startedAt ?? new Date().toISOString().slice(0, 10),
      expectedEndAt: input.expectedEndAt ?? "2027-12-31",
      status: input.status ?? ProjectStatus.Proposal,
      totalBudget: Number(input.totalBudget ?? 0),
      usedBudget: Number(input.usedBudget ?? 0)
    };
    projects.unshift(project);
    return project;
  }
};

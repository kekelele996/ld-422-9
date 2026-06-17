import { experiments, expenseRecords, projects, reagents } from "../prisma/seeds/seed.ts";
import { ExpenseCategory, ReviewStatus } from "../types/enums.ts";

export const dashboardService = {
  summary() {
    const sevenDaysAgo = Date.now() - 7 * 86400000;

    const budgetByCategory: Record<string, number> = {};
    expenseRecords.forEach((expense) => {
      budgetByCategory[expense.category] = (budgetByCategory[expense.category] ?? 0) + expense.amount;
    });
    const totalBudget = expenseRecords.reduce((sum, e) => sum + e.amount, 0);
    const budgetDistribution = Object.entries(ExpenseCategory).map(([key, value]) => ({
      category: value,
      categoryName: key,
      amount: budgetByCategory[value] ?? 0,
      percentage: totalBudget > 0 ? Number(((budgetByCategory[value] ?? 0) / totalBudget * 100).toFixed(2)) : 0
    })).sort((a, b) => b.amount - a.amount);

    const projectBudgetStats = projects.map((project) => {
      const projectExpenses = expenseRecords.filter((e) => e.projectId === project.id);
      const spent = projectExpenses.reduce((sum, e) => sum + e.amount, 0);
      return {
        id: project.id,
        name: project.name,
        totalBudget: project.totalBudget,
        spent,
        remaining: project.totalBudget - spent,
        usageRate: project.totalBudget > 0 ? Number((spent / project.totalBudget * 100).toFixed(2)) : 0
      };
    });

    return {
      activeProjects: projects.filter((project) => project.status === "Active"),
      recentExperimentCount: experiments.filter((record) => new Date(record.experimentDate).getTime() >= sevenDaysAgo).length,
      lowStockReagents: reagents.filter((reagent) => reagent.stock < reagent.minStock),
      pendingReviews: experiments.filter((record) => record.reviewStatus === ReviewStatus.Submitted).length,
      budgetDistribution,
      totalBudget,
      projectBudgetStats
    };
  }
};

import type { User } from "../types/interfaces.ts";
import { expenseService } from "../services/expense.service.ts";
import { auditLogMiddleware } from "../middlewares/auditLog.middleware.ts";
import { rbacMiddleware } from "../middlewares/rbac.middleware.ts";

export const expenseController = {
  listByProject(projectId: string) {
    return expenseService.listByProject(projectId);
  },

  summaryByProject(projectId: string) {
    return expenseService.summaryByProject(projectId);
  },

  detail(id: string) {
    return expenseService.detail(id);
  },

  create(user: User, projectId: string, body: Record<string, unknown>) {
    rbacMiddleware(user, ["Admin", "PI", "SubPI"]);
    const expense = expenseService.create(projectId, body);
    auditLogMiddleware(user, "CREATE_EXPENSE", "ExpenseRecord", expense.id);
    return expense;
  },

  update(user: User, id: string, body: Record<string, unknown>) {
    rbacMiddleware(user, ["Admin", "PI", "SubPI"]);
    const expense = expenseService.update(id, body);
    auditLogMiddleware(user, "UPDATE_EXPENSE", "ExpenseRecord", id);
    return expense;
  },

  remove(user: User, id: string) {
    rbacMiddleware(user, ["Admin", "PI"]);
    auditLogMiddleware(user, "DELETE_EXPENSE", "ExpenseRecord", id);
    return expenseService.remove(id);
  }
};

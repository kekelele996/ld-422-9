import { API_PATHS } from "../constants/apiPaths";
import { request } from "../utils/request";
import type { ExpenseRecord, ExpenseSummary } from "../types/project";

export const expenseApi = {
  listByProject: (projectId: string) => request<ExpenseRecord[]>(`${API_PATHS.projects}/${projectId}/expenses`),
  summaryByProject: (projectId: string) => request<ExpenseSummary>(`${API_PATHS.projects}/${projectId}/expenses/summary`),
  create: (projectId: string, payload: Partial<ExpenseRecord>) =>
    request<ExpenseRecord>(`${API_PATHS.projects}/${projectId}/expenses`, { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<ExpenseRecord>) =>
    request<ExpenseRecord>(`${API_PATHS.expenses}/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  remove: (id: string) => request<void>(`${API_PATHS.expenses}/${id}`, { method: "DELETE" })
};

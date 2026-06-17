import { expenseController } from "../controllers/expense.controller.ts";

export function expenseRoutes(
  method: string,
  path: string,
  query: URLSearchParams,
  user: never,
  body: Record<string, unknown>
) {
  const parts = path.split("/");
  if (method === "GET" && path.startsWith("/api/projects/") && path.endsWith("/expenses") && parts.length === 5) {
    return expenseController.listByProject(parts[3]);
  }
  if (method === "GET" && path.startsWith("/api/projects/") && path.endsWith("/expenses/summary") && parts.length === 6) {
    return expenseController.summaryByProject(parts[3]);
  }
  if (method === "POST" && path.startsWith("/api/projects/") && path.endsWith("/expenses") && parts.length === 5) {
    return expenseController.create(user as never, parts[3], body);
  }
  if (method === "GET" && path.startsWith("/api/expenses/") && parts.length === 4) {
    return expenseController.detail(parts[2]);
  }
  if (method === "PATCH" && path.startsWith("/api/expenses/") && parts.length === 4) {
    return expenseController.update(user as never, parts[2], body);
  }
  if (method === "DELETE" && path.startsWith("/api/expenses/") && parts.length === 4) {
    return expenseController.remove(user as never, parts[2]);
  }
  return undefined;
}

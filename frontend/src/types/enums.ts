export type ProjectStatus = "Proposal" | "Active" | "Suspended" | "Completed" | "Archived";
export type ReviewStatus = "Draft" | "Submitted" | "Approved" | "Rejected" | "RevisionRequired";
export type HazardLevel = "Safe" | "Irritant" | "Corrosive" | "Flammable" | "Toxic" | "Explosive";
export type StorageCondition = "RoomTemp" | "Refrigerated" | "Frozen" | "Dark" | "Ventilated";
export type ExpenseCategory = "Equipment" | "Consumables" | "Testing" | "Service" | "Travel" | "Other";
export type UserRole = "Admin" | "PI" | "SubPI" | "Researcher" | "Student";

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  Equipment: "设备",
  Consumables: "耗材",
  Testing: "测试",
  Service: "服务",
  Travel: "差旅",
  Other: "其他"
};

export const EXPENSE_CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Equipment: "#409EFF",
  Consumables: "#67C23A",
  Testing: "#E6A23C",
  Service: "#909399",
  Travel: "#F56C6C",
  Other: "#9C27B0"
};

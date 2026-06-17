<template>
  <section class="project-manage">
    <el-card v-loading="loading" class="project-header">
      <template #header>
        <div class="header-content">
          <span class="project-name">{{ project?.name ?? "项目详情" }}</span>
          <StatusBadge :value="project?.status ?? 'Active'" />
        </div>
      </template>
      <div class="budget-overview">
        <div class="budget-item">
          <div class="budget-label">总预算</div>
          <div class="budget-value total">¥{{ formatNumber(project?.totalBudget ?? 0) }}</div>
        </div>
        <div class="budget-item">
          <div class="budget-label">已支出</div>
          <div class="budget-value spent">¥{{ formatNumber(project?.expenseSummary?.total ?? 0) }}</div>
        </div>
        <div class="budget-item">
          <div class="budget-label">剩余</div>
          <div class="budget-value remaining">¥{{ formatNumber(project?.expenseSummary?.remaining ?? 0) }}</div>
        </div>
        <div class="budget-item progress-item">
          <div class="budget-label">使用率</div>
          <ProgressBar :used="project?.expenseSummary?.total ?? 0" :total="project?.totalBudget ?? 1" />
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" class="content-row">
      <el-col :span="8">
        <el-card class="category-summary">
          <template #header>
            <div class="card-header">
              <span>支出分类汇总</span>
              <el-button type="primary" size="small" @click="openAddDialog">
                <el-icon><Plus /></el-icon>
                新增支出
              </el-button>
            </div>
          </template>
          <div v-if="project?.expenseSummary?.byCategory?.length" class="category-list">
            <div
              v-for="item in project.expenseSummary.byCategory"
              :key="item.category"
              class="category-item"
            >
              <div class="category-info">
                <span
                  class="category-dot"
                  :style="{ backgroundColor: EXPENSE_CATEGORY_COLORS[item.category] }"
                ></span>
                <span class="category-name">{{ EXPENSE_CATEGORY_LABELS[item.category] }}</span>
                <span class="category-percent">{{ item.percentage }}%</span>
              </div>
              <div class="category-amount">¥{{ formatNumber(item.amount) }}</div>
              <el-progress
                :percentage="item.percentage"
                :show-text="false"
                :color="EXPENSE_CATEGORY_COLORS[item.category]"
                :stroke-width="6"
              />
            </div>
          </div>
          <EmptyState v-else description="暂无支出记录" />
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card class="expense-list-card">
          <template #header>
            <div class="card-header">
              <span>支出流水 ({{ project?.expenses?.length ?? 0 }} 笔)</span>
            </div>
          </template>
          <div v-if="project?.expenses?.length" class="expense-table-wrapper">
            <el-table :data="project.expenses" stripe>
              <el-table-column prop="date" label="日期" width="120">
                <template #default="{ row }">{{ formatDate(row.date) }}</template>
              </el-table-column>
              <el-table-column prop="category" label="类别" width="100">
                <template #default="{ row }">
                  <el-tag :color="EXPENSE_CATEGORY_COLORS[row.category]" effect="light">
                    {{ EXPENSE_CATEGORY_LABELS[row.category] }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="支出说明" min-width="200" />
              <el-table-column prop="amount" label="金额" width="140" align="right">
                <template #default="{ row }">
                  <span class="amount-text">¥{{ formatNumber(row.amount) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="operatorId" label="操作人" width="100">
                <template #default="{ row }">{{ getOperatorName(row.operatorId) }}</template>
              </el-table-column>
              <el-table-column label="附件" width="80">
                <template #default="{ row }">
                  <el-link v-if="row.receiptUrl" :href="row.receiptUrl" target="_blank" type="primary">
                    <el-icon><Document /></el-icon>
                  </el-link>
                  <span v-else class="no-receipt">-</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <EmptyState v-else description="暂无支出记录" />
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" title="新增支出" width="500px">
      <el-form :model="expenseForm" label-width="80px">
        <el-form-item label="类别">
          <el-select v-model="expenseForm.category" placeholder="请选择类别" style="width: 100%">
            <el-option
              v-for="(label, key) in EXPENSE_CATEGORY_LABELS"
              :key="key"
              :label="label"
              :value="key"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number
            v-model="expenseForm.amount"
            :min="0"
            :precision="2"
            :step="100"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="expenseForm.description" type="textarea" :rows="3" placeholder="请输入支出说明" />
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker
            v-model="expenseForm.date"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitExpense">确认添加</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Plus, Document } from "@element-plus/icons-vue";
import StatusBadge from "../components/common/StatusBadge.vue";
import ProgressBar from "../components/common/ProgressBar.vue";
import EmptyState from "../components/common/EmptyState.vue";
import { projectApi } from "../api/project";
import { expenseApi } from "../api/expense";
import { EXPENSE_CATEGORY_LABELS, EXPENSE_CATEGORY_COLORS } from "../types/enums";
import type { ResearchProject, ExpenseRecord } from "../types/project";

const loading = ref(false);
const project = ref<ResearchProject | null>(null);
const dialogVisible = ref(false);
const expenseForm = reactive<Partial<ExpenseRecord>>({
  category: "Consumables",
  amount: 0,
  description: "",
  date: new Date().toISOString().slice(0, 10)
});

const operatorNames: Record<string, string> = {
  "u-admin": "平台管理员",
  "u-pi": "王教授",
  "u-researcher": "李博士",
  "u-student": "赵同学"
};

function formatNumber(num: number): string {
  return num.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateStr: string): string {
  return dateStr;
}

function getOperatorName(operatorId: string): string {
  return operatorNames[operatorId] ?? operatorId;
}

async function loadProject() {
  loading.value = true;
  try {
    const data = await projectApi.detail("pr-immune");
    project.value = data;
  } catch (error) {
    ElMessage.error("加载项目数据失败");
  } finally {
    loading.value = false;
  }
}

function openAddDialog() {
  expenseForm.category = "Consumables";
  expenseForm.amount = 0;
  expenseForm.description = "";
  expenseForm.date = new Date().toISOString().slice(0, 10);
  dialogVisible.value = true;
}

async function submitExpense() {
  if (!expenseForm.amount || expenseForm.amount <= 0) {
    ElMessage.warning("请输入有效金额");
    return;
  }
  if (!expenseForm.description?.trim()) {
    ElMessage.warning("请输入支出说明");
    return;
  }
  try {
    await expenseApi.create("pr-immune", expenseForm);
    ElMessage.success("支出记录添加成功");
    dialogVisible.value = false;
    loadProject();
  } catch (error) {
    ElMessage.error("添加失败，请重试");
  }
}

onMounted(() => {
  loadProject();
});
</script>

<style scoped>
.project-manage {
  padding: 20px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.project-name {
  font-size: 18px;
  font-weight: 600;
}

.budget-overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.budget-item {
  text-align: center;
}

.budget-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 8px;
}

.budget-value {
  font-size: 28px;
  font-weight: 600;
}

.budget-value.total {
  color: #303133;
}

.budget-value.spent {
  color: #e6a23c;
}

.budget-value.remaining {
  color: #67c23a;
}

.progress-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.content-row {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.category-item {
  margin-bottom: 16px;
}

.category-item:last-child {
  margin-bottom: 0;
}

.category-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.category-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.category-name {
  flex: 1;
  font-size: 14px;
}

.category-percent {
  font-size: 12px;
  color: #909399;
}

.category-amount {
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.expense-table-wrapper {
  max-height: 500px;
  overflow-y: auto;
}

.amount-text {
  font-weight: 600;
  color: #f56c6c;
}

.no-receipt {
  color: #c0c4cc;
}
</style>

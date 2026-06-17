<template>
  <section class="dashboard">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon active">
            <el-icon><DataAnalysis /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">进行中项目</div>
            <div class="stat-value">{{ dashboardData?.activeProjects?.length ?? 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon experiment">
            <el-icon><Experiment /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">近7天实验</div>
            <div class="stat-value">{{ dashboardData?.recentExperimentCount ?? 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon warning">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">库存预警</div>
            <div class="stat-value">{{ dashboardData?.lowStockReagents?.length ?? 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon pending">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">待审核</div>
            <div class="stat-value">{{ dashboardData?.pendingReviews ?? 0 }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header-title">经费类别分布</div>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header-title">项目预算使用情况</div>
          </template>
          <div ref="barChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="detail-row">
      <el-col :span="24">
        <el-card class="detail-card">
          <template #header>
            <div class="card-header-title">支出分类明细</div>
          </template>
          <div v-if="dashboardData?.budgetDistribution?.length" class="category-detail">
            <el-row :gutter="20">
              <el-col
                v-for="item in dashboardData.budgetDistribution"
                :key="item.category"
                :span="4"
              >
                <div class="category-stat">
                  <div
                    class="category-color"
                    :style="{ backgroundColor: EXPENSE_CATEGORY_COLORS[item.category] }"
                  ></div>
                  <div class="category-info">
                    <div class="category-name">{{ EXPENSE_CATEGORY_LABELS[item.category] }}</div>
                    <div class="category-amount">¥{{ formatNumber(item.amount) }}</div>
                    <div class="category-percent">{{ item.percentage }}%</div>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from "vue";
import * as echarts from "echarts";
import { DataAnalysis, Experiment, Warning, Clock } from "@element-plus/icons-vue";
import { EXPENSE_CATEGORY_LABELS, EXPENSE_CATEGORY_COLORS } from "../types/enums";
import { request } from "../utils/request";
import { API_PATHS } from "../constants/apiPaths";

interface BudgetDistributionItem {
  category: string;
  categoryName: string;
  amount: number;
  percentage: number;
}

interface ProjectBudgetStat {
  id: string;
  name: string;
  totalBudget: number;
  spent: number;
  remaining: number;
  usageRate: number;
}

interface DashboardData {
  activeProjects: unknown[];
  recentExperimentCount: number;
  lowStockReagents: unknown[];
  pendingReviews: number;
  budgetDistribution: BudgetDistributionItem[];
  totalBudget: number;
  projectBudgetStats: ProjectBudgetStat[];
}

const pieChartRef = ref<HTMLElement | null>(null);
const barChartRef = ref<HTMLElement | null>(null);
let pieChart: echarts.ECharts | null = null;
let barChart: echarts.ECharts | null = null;

const dashboardData = ref<DashboardData | null>(null);

function formatNumber(num: number): string {
  return num.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function initPieChart() {
  if (!pieChartRef.value || !dashboardData.value) return;

  pieChart = echarts.init(pieChartRef.value);
  const data = dashboardData.value.budgetDistribution.map((item) => ({
    value: item.amount,
    name: EXPENSE_CATEGORY_LABELS[item.category as keyof typeof EXPENSE_CATEGORY_LABELS],
    itemStyle: {
      color: EXPENSE_CATEGORY_COLORS[item.category as keyof typeof EXPENSE_CATEGORY_COLORS]
    }
  }));

  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: ¥{c} ({d}%)"
    },
    legend: {
      orient: "vertical",
      right: "5%",
      top: "center"
    },
    series: [
      {
        type: "pie",
        radius: ["40%", "70%"],
        center: ["35%", "50%"],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: "#fff",
          borderWidth: 2
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: "bold"
          }
        },
        data
      }
    ]
  };

  pieChart.setOption(option);
}

function initBarChart() {
  if (!barChartRef.value || !dashboardData.value) return;

  barChart = echarts.init(barChartRef.value);
  const stats = dashboardData.value.projectBudgetStats;
  const names = stats.map((s) => s.name);
  const spentData = stats.map((s) => s.spent);
  const remainingData = stats.map((s) => s.remaining);

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow"
      },
      formatter: (params: unknown) => {
        const p = params as Array<{ seriesName: string; value: number; name: string }>;
        let result = `<div>${p[0]?.name}</div>`;
        p.forEach((item) => {
          result += `<div>${item.seriesName}: ¥${formatNumber(item.value)}</div>`;
        });
        return result;
      }
    },
    legend: {
      data: ["已支出", "剩余"]
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true
    },
    xAxis: {
      type: "value",
      axisLabel: {
        formatter: (value: number) => `¥${(value / 10000).toFixed(0)}万`
      }
    },
    yAxis: {
      type: "category",
      data: names
    },
    series: [
      {
        name: "已支出",
        type: "bar",
        stack: "total",
        itemStyle: {
          color: "#f56c6c"
        },
        data: spentData
      },
      {
        name: "剩余",
        type: "bar",
        stack: "total",
        itemStyle: {
          color: "#67c23a"
        },
        data: remainingData
      }
    ]
  };

  barChart.setOption(option);
}

async function loadDashboard() {
  try {
    dashboardData.value = await request<DashboardData>(API_PATHS.dashboard);
    await nextTick();
    initPieChart();
    initBarChart();
  } catch (error) {
    console.error("加载仪表盘数据失败", error);
  }
}

function handleResize() {
  pieChart?.resize();
  barChart?.resize();
}

onMounted(() => {
  loadDashboard();
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
  pieChart?.dispose();
  barChart?.dispose();
});
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
}

.stat-icon.active {
  background: linear-gradient(135deg, #409eff, #66b1ff);
}

.stat-icon.experiment {
  background: linear-gradient(135deg, #67c23a, #85ce61);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #e6a23c, #f0c472);
}

.stat-icon.pending {
  background: linear-gradient(135deg, #f56c6c, #f89898);
}

.stat-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-card {
  height: 400px;
}

.card-header-title {
  font-weight: 600;
  font-size: 16px;
}

.chart-container {
  width: 100%;
  height: 320px;
}

.category-detail {
  padding: 10px 0;
}

.category-stat {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.category-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.category-info {
  flex: 1;
}

.category-name {
  font-size: 14px;
  color: #606266;
  margin-bottom: 4px;
}

.category-amount {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 2px;
}

.category-percent {
  font-size: 12px;
  color: #909399;
}
</style>

<template>
  <div class="stats-view">
    <div class="page-header">
      <h2>满意度统计</h2>
    </div>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="8">
        <el-card>
          <div class="stat-card">
            <div class="stat-value">{{ stats.totalConversations }}</div>
            <div class="stat-label">总对话数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <div class="stat-card">
            <div class="stat-value">{{ stats.transferredCount }}</div>
            <div class="stat-label">转接人工数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <div class="stat-card">
            <div class="stat-value">{{ stats.averageSatisfaction.toFixed(1) }}</div>
            <div class="stat-label">平均满意度</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">意图分布</div>
          </template>
          <div class="intent-distribution">
            <div
              v-for="item in stats.intentDistribution"
              :key="item.intent"
              class="intent-item"
            >
              <span class="intent-name">{{ getIntentLabel(item.intent) }}</span>
              <el-progress
                :percentage="getPercentage(item.count, stats.totalConversations)"
                :color="getIntentColor(item.intent)"
              />
              <span class="intent-count">{{ item.count }} 次</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">满意度分布</div>
          </template>
          <div class="satisfaction-distribution">
            <div
              v-for="item in stats.satisfactionDistribution"
              :key="item.rating"
              class="satisfaction-item"
            >
              <span class="rating-label">{{ item.rating }} 星</span>
              <el-progress
                :percentage="getPercentage(item.count, stats.totalConversations)"
                color="#409eff"
              />
              <span class="rating-count">{{ item.count }} 次</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getSatisfactionStats } from '@/api/chat'
import type { StatsData, IntentType } from '@/types/chat'

const stats = ref<StatsData>({
  totalConversations: 0,
  transferredCount: 0,
  averageSatisfaction: 0,
  intentDistribution: [],
  satisfactionDistribution: []
})

const fetchStats = async () => {
  try {
    const response = await getSatisfactionStats()
    if (response.data.success) {
      stats.value = response.data.data
    }
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  }
}

const getIntentLabel = (intent: IntentType) => {
  const map: Record<IntentType, string> = {
    refund: '退款',
    order_query: '订单查询',
    tech_support: '技术支持',
    unknown: '未知'
  }
  return map[intent] || '未知'
}

const getIntentColor = (intent: IntentType) => {
  const map: Record<IntentType, string> = {
    refund: '#f56c6c',
    order_query: '#409eff',
    tech_support: '#67c23a',
    unknown: '#909399'
  }
  return map[intent] || '#909399'
}

const getPercentage = (count: number, total: number) => {
  if (total === 0) return 0
  return Math.round((count / total) * 100)
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped>
.stats-view {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.charts {
  margin-top: 20px;
}

.card-header {
  font-weight: bold;
  color: #303133;
}

.intent-distribution,
.satisfaction-distribution {
  padding: 10px 0;
}

.intent-item,
.satisfaction-item {
  margin-bottom: 15px;
}

.intent-name,
.rating-label {
  display: inline-block;
  width: 80px;
  font-size: 14px;
  color: #606266;
}

.intent-count,
.rating-count {
  margin-left: 10px;
  font-size: 14px;
  color: #909399;
}
</style>

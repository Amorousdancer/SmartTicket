<template>
  <div class="conversations-view">
    <div class="page-header">
      <h2>对话记录</h2>
    </div>

    <el-table :data="conversations" style="width: 100%">
      <el-table-column prop="id" label="对话ID" width="220" />
      <el-table-column prop="userId" label="用户ID" width="180" />
      <el-table-column prop="intent" label="意图" width="120">
        <template #default="scope">
          <el-tag :type="getIntentTagType(scope.row.intent)">
            {{ getIntentLabel(scope.row.intent) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="120">
        <template #default="scope">
          <el-tag :type="getStatusTagType(scope.row.status)">
            {{ getStatusLabel(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="satisfaction" label="满意度" width="120">
        <template #default="scope">
          <el-rate
            v-if="scope.row.satisfaction"
            :model-value="scope.row.satisfaction"
            disabled
            show-score
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="180">
        <template #default="scope">
          {{ formatTime(scope.row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="120">
        <template #default="scope">
          <el-button type="primary" size="small" @click="viewDetail(scope.row)">
            查看详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getConversations } from '@/api/chat'
import type { Conversation, IntentType, ConversationStatus } from '@/types/chat'

const router = useRouter()
const conversations = ref<Conversation[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

const fetchConversations = async () => {
  try {
    const response = await getConversations(currentPage.value, pageSize.value)
    if (response.data.success) {
      conversations.value = response.data.data.list
      total.value = response.data.data.total
    }
  } catch (error) {
    ElMessage.error('获取对话记录失败')
  }
}

const getIntentTagType = (intent: IntentType) => {
  const map: Record<IntentType, string> = {
    refund: 'danger',
    order_query: 'primary',
    tech_support: 'success',
    unknown: 'info'
  }
  return map[intent] || 'info'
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

const getStatusTagType = (status: ConversationStatus) => {
  const map: Record<ConversationStatus, string> = {
    active: 'primary',
    transferred: 'warning',
    closed: 'success'
  }
  return map[status] || 'info'
}

const getStatusLabel = (status: ConversationStatus) => {
  const map: Record<ConversationStatus, string> = {
    active: '进行中',
    transferred: '已转接',
    closed: '已结束'
  }
  return map[status] || '未知'
}

const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleString('zh-CN')
}

const viewDetail = (conversation: Conversation) => {
  // TODO: 实现查看详情功能
  ElMessage.info('查看详情功能开发中')
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchConversations()
}

onMounted(() => {
  fetchConversations()
})
</script>

<style scoped>
.conversations-view {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

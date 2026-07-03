<template>
  <div class="conversations-view">
    <div class="page-header">
      <h2>对话记录</h2>
    </div>

    <el-table :data="conversations" style="width: 100%" v-loading="tableLoading">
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

    <!-- 对话详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="对话详情"
      width="700px"
      top="5vh"
    >
      <div v-loading="detailLoading">
        <el-descriptions :column="2" border size="small" class="detail-info">
          <el-descriptions-item label="对话ID">{{ detailData?.id }}</el-descriptions-item>
          <el-descriptions-item label="用户ID">{{ detailData?.userId }}</el-descriptions-item>
          <el-descriptions-item label="意图">
            <el-tag :type="getIntentTagType(detailData?.intent)" size="small">
              {{ getIntentLabel(detailData?.intent) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(detailData?.status)" size="small">
              {{ getStatusLabel(detailData?.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="客服ID">{{ detailData?.agentId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="满意度">
            <el-rate
              v-if="detailData?.satisfaction"
              :model-value="detailData.satisfaction"
              disabled
              show-score
            />
            <span v-else>-</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">消息记录</el-divider>

        <div v-if="detailData && detailData.messages.length > 0" class="message-list">
          <MessageBubble
            v-for="msg in detailData.messages"
            :key="msg.id"
            :message="msg"
          />
        </div>
        <el-empty v-else description="暂无消息记录" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getConversations, getConversationDetail } from '@/api/chat'
import MessageBubble from '@/components/MessageBubble.vue'
import type { Conversation, IntentType, ConversationStatus } from '@/types/chat'

const conversations = ref<Conversation[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const tableLoading = ref(false)

// 详情弹窗状态
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailData = ref<Conversation | null>(null)

const fetchConversations = async () => {
  tableLoading.value = true
  try {
    const response = await getConversations(currentPage.value, pageSize.value)
    if (response.data.success) {
      conversations.value = response.data.data.list
      total.value = response.data.data.total
    }
  } catch (error) {
    ElMessage.error('获取对话记录失败')
  } finally {
    tableLoading.value = false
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

const viewDetail = async (conversation: Conversation) => {
  detailVisible.value = true
  detailLoading.value = true
  detailData.value = null
  try {
    const response = await getConversationDetail(conversation.id)
    if (response.data.success) {
      detailData.value = response.data.data
    } else {
      ElMessage.error('获取对话详情失败')
    }
  } catch (error) {
    ElMessage.error('获取对话详情失败')
  } finally {
    detailLoading.value = false
  }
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

.detail-info {
  margin-bottom: 10px;
}

.message-list {
  max-height: 400px;
  overflow-y: auto;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 8px;
}
</style>

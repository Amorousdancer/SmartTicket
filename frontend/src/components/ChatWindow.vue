<template>
  <div class="chat-window">
    <div class="header">
      <h2>智能客服 Agent</h2>
      <div class="intent-tag" v-if="currentIntent">
        <el-tag :type="intentTagType">{{ intentLabel }}</el-tag>
      </div>
    </div>

    <div class="messages-container" ref="messagesContainer">
      <MessageBubble
        v-for="msg in messages"
        :key="msg.id"
        :message="msg"
      />
      <div v-if="isLoading" class="loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>正在思考...</span>
      </div>
    </div>

    <div class="faq-section" v-if="faqResults.length > 0">
      <div class="faq-title">相关 FAQ：</div>
      <div
        v-for="faq in faqResults"
        :key="faq.id"
        class="faq-item"
        @click="useFAQ(faq)"
      >
        <el-icon><QuestionFilled /></el-icon>
        <span>{{ faq.question }}</span>
      </div>
    </div>

    <div class="input-area">
      <div class="transfer-btn" v-if="!isTransferred">
        <el-button type="warning" size="small" @click="handleTransfer">
          转接人工客服
        </el-button>
      </div>
      <div class="input-wrapper">
        <el-input
          v-model="inputMessage"
          placeholder="请输入您的问题..."
          @keyup.enter="sendMessage"
          :disabled="isLoading || isTransferred"
        >
          <template #append>
            <el-button @click="sendMessage" :loading="isLoading">
              发送
            </el-button>
          </template>
        </el-input>
      </div>
    </div>

    <div class="satisfaction-section" v-if="showSatisfaction">
      <el-divider>对话结束，请评价</el-divider>
      <div class="satisfaction-rating">
        <span class="label">满意度：</span>
        <el-rate v-model="satisfactionRating" show-text />
        <el-button type="primary" size="small" @click="submitSatisfaction">
          提交评价
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading, QuestionFilled } from '@element-plus/icons-vue'
import MessageBubble from './MessageBubble.vue'
import { sendMessage as sendMessageApi, searchFAQ, requestTransfer, submitSatisfaction as submitSatisfactionApi } from '@/api/chat'
import type { Message, FAQItem, IntentType } from '@/types/chat'

const messages = ref<Message[]>([])
const inputMessage = ref('')
const isLoading = ref(false)
const isTransferred = ref(false)
const currentIntent = ref<IntentType>('unknown')
const faqResults = ref<FAQItem[]>([])
const showSatisfaction = ref(false)
const satisfactionRating = ref(0)
const messagesContainer = ref<HTMLElement>()

const conversationId = ref(`conv_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`)

const intentTagType = computed(() => {
  const map: Record<IntentType, string> = {
    refund: 'danger',
    order_query: 'primary',
    tech_support: 'success',
    unknown: 'info'
  }
  return map[currentIntent.value]
})

const intentLabel = computed(() => {
  const map: Record<IntentType, string> = {
    refund: '退款问题',
    order_query: '订单查询',
    tech_support: '技术支持',
    unknown: '未知意图'
  }
  return map[currentIntent.value]
})

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return

  const userMessage: Message = {
    id: `msg_${Date.now()}`,
    role: 'user',
    content: inputMessage.value,
    timestamp: Date.now()
  }

  messages.value.push(userMessage)
  inputMessage.value = ''
  isLoading.value = true

  await scrollToBottom()

  try {
    const response = await sendMessageApi(conversationId.value, userMessage.content)
    if (response.data.success) {
      const conv = response.data.data
      currentIntent.value = conv.intent

      const assistantMessage: Message = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        role: 'assistant',
        content: conv.messages.length > 0 ? conv.messages[conv.messages.length - 1].content : '（无回复）',
        timestamp: Date.now(),
        isTransfer: conv.status === 'transferred'
      }

      messages.value.push(assistantMessage)
      isTransferred.value = conv.status === 'transferred'

      if (conv.status === 'closed') {
        showSatisfaction.value = true
      }

      // 搜索相关 FAQ
      const faqResponse = await searchFAQ(userMessage.content)
      if (faqResponse.data.success) {
        faqResults.value = faqResponse.data.data.slice(0, 3)
      }
    }
  } catch (error) {
    ElMessage.error('发送消息失败，请重试')
  } finally {
    isLoading.value = false
    await scrollToBottom()
  }
}

const useFAQ = (faq: FAQItem) => {
  inputMessage.value = faq.question
}

const handleTransfer = async () => {
  try {
    const response = await requestTransfer(conversationId.value)
    if (response.data.success) {
      isTransferred.value = true
      ElMessage.success('已为您转接人工客服')
    }
  } catch (error) {
    ElMessage.error('转接失败，请重试')
  }
}

const submitSatisfaction = async () => {
  if (satisfactionRating.value === 0) {
    ElMessage.warning('请先选择满意度评分')
    return
  }

  try {
    await submitSatisfactionApi({
      conversationId: conversationId.value,
      rating: satisfactionRating.value
    })
    ElMessage.success('感谢您的评价！')
    showSatisfaction.value = false
  } catch (error) {
    ElMessage.error('提交评价失败')
  }
}

onMounted(() => {
  // 添加欢迎消息
  messages.value.push({
    id: 'msg_welcome',
    role: 'assistant',
    content: '您好！我是智能客服 Agent，请问有什么可以帮您？',
    timestamp: Date.now()
  })
})
</script>

<style scoped>
.chat-window {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 900px;
  margin: 0 auto;
  background-color: white;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.header {
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h2 {
  margin: 0;
  color: #303133;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px 0;
}

.loading {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  color: #909399;
}

.faq-section {
  padding: 10px 20px;
  border-top: 1px solid #e4e7ed;
  background-color: #f9f9f9;
}

.faq-title {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.faq-item {
  padding: 8px 12px;
  margin-bottom: 4px;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.faq-item:hover {
  background-color: #ecf5ff;
}

.input-area {
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}

.transfer-btn {
  margin-bottom: 10px;
}

.input-wrapper {
  display: flex;
}

.satisfaction-section {
  padding: 20px;
  border-top: 1px solid #e4e7ed;
}

.satisfaction-rating {
  display: flex;
  align-items: center;
  gap: 12px;
}

.label {
  font-size: 14px;
  color: #606266;
}
</style>

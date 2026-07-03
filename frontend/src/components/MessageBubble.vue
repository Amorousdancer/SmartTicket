<template>
  <div :class="['message-bubble', message.role]">
    <div class="avatar">
      <el-avatar :size="40" :src="avatarSrc" />
    </div>
    <div class="content-wrapper">
      <div class="sender-name">{{ senderName }}</div>
      <div class="bubble">
        <div class="text">{{ message.content }}</div>
        <div v-if="message.isTransfer" class="transfer-notice">
          <el-tag type="warning" size="small">已转接人工客服</el-tag>
        </div>
      </div>
      <div class="timestamp">{{ formatTime(message.timestamp) }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Message } from '@/types/chat'

const props = defineProps<{
  message: Message
}>()

const avatarSrc = computed(() => {
  return props.message.role === 'user'
    ? 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    : 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
})

const senderName = computed(() => {
  return props.message.role === 'user' ? '用户' : '智能客服'
})

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.message-bubble {
  display: flex;
  margin-bottom: 20px;
  padding: 0 20px;
}

.message-bubble.user {
  flex-direction: row-reverse;
}

.avatar {
  flex-shrink: 0;
}

.content-wrapper {
  max-width: 70%;
  margin: 0 12px;
}

.sender-name {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
  text-align: left;
}

.message-bubble.user .sender-name {
  text-align: right;
}

.bubble {
  padding: 12px 16px;
  border-radius: 12px;
  background-color: #f4f4f5;
  word-break: break-word;
  line-height: 1.6;
}

.message-bubble.user .bubble {
  background-color: #409eff;
  color: white;
}

.transfer-notice {
  margin-top: 8px;
}

.timestamp {
  font-size: 11px;
  color: #c0c4cc;
  margin-top: 4px;
  text-align: left;
}

.message-bubble.user .timestamp {
  text-align: right;
}
</style>

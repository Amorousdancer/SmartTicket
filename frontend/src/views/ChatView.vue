<template>
  <div class="chat-view">
    <ChatWindow />
  </div>
</template>

<script setup lang="ts">
import ChatWindow from '@/components/ChatWindow.vue'
</script>

<style scoped>
.chat-view {
  width: 100%;
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>

import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Chat',
      component: () => import('@/views/ChatView.vue'),
      meta: { title: '智能客服' }
    },
    {
      path: '/admin',
      name: 'Admin',
      component: () => import('@/views/AdminView.vue'),
      meta: { title: '管理后台' },
      redirect: '/admin/conversations',
      children: [
        {
          path: 'conversations',
          name: 'AdminConversations',
          component: () => import('@/views/ConversationsView.vue'),
          meta: { title: '对话记录' }
        },
        {
          path: 'stats',
          name: 'AdminStats',
          component: () => import('@/views/StatsView.vue'),
          meta: { title: '满意度统计' }
        },
        {
          path: 'faq',
          name: 'AdminFAQ',
          component: () => import('@/views/FAQManagementView.vue'),
          meta: { title: 'FAQ 知识库' }
        }
      ]
    }
  ]
})

router.beforeEach((to, from, next) => {
  document.title = (to.meta.title as string) || '智能客服 Agent'
  next()
})

export default router

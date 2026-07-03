<template>
  <div class="faq-management">
    <div class="page-header">
      <h2>FAQ 知识库管理</h2>
      <el-button type="primary" @click="showAddDialog">
        <el-icon><Plus /></el-icon>
        添加 FAQ
      </el-button>
    </div>

    <el-table :data="faqList" v-loading="loading" stripe border>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="category" label="分类" width="100">
        <template #default="{ row }">
          <el-tag :type="categoryTagType(row.category)">{{ categoryLabel(row.category) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="question" label="问题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="answer" label="答案" min-width="300" show-overflow-tooltip />
      <el-table-column prop="keywords" label="关键词" width="150" show-overflow-tooltip />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" link @click="showEditDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑 FAQ' : '添加 FAQ'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="form" label-width="80px" ref="formRef">
        <el-form-item label="分类" required>
          <el-select v-model="form.category" placeholder="选择分类">
            <el-option label="退款问题" value="refund" />
            <el-option label="订单查询" value="order_query" />
            <el-option label="技术支持" value="tech_support" />
            <el-option label="其他" value="unknown" />
          </el-select>
        </el-form-item>
        <el-form-item label="问题" required>
          <el-input v-model="form.question" placeholder="例如：如何申请退款？" />
        </el-form-item>
        <el-form-item label="答案" required>
          <el-input
            v-model="form.answer"
            type="textarea"
            :rows="4"
            placeholder="输入标准答案...&#10;&#10;AI 会严格按此答案回复用户。"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="form.keywords"
            placeholder="用逗号分隔，如：退款,退货,申请退款"
          />
          <div class="form-tip">用于 FAQ 检索匹配，留空则只匹配问题文本</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">{{ editingId ? '更新' : '添加' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import axios from 'axios'

interface FAQItem {
  id: number
  question: string
  answer: string
  category: string
  keywords: string
}

const faqList = ref<FAQItem[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)

const form = ref({
  category: 'unknown',
  question: '',
  answer: '',
  keywords: ''
})

const categoryTagType = (cat: string) => {
  const map: Record<string, string> = {
    refund: 'danger',
    order_query: 'primary',
    tech_support: 'success',
    unknown: 'info'
  }
  return map[cat] || 'info'
}

const categoryLabel = (cat: string) => {
  const map: Record<string, string> = {
    refund: '退款',
    order_query: '订单',
    tech_support: '技术支持',
    unknown: '其他'
  }
  return map[cat] || cat
}

const loadFAQs = async () => {
  loading.value = true
  try {
    const res = await axios.get('/api/faq/list')
    faqList.value = res.data.data || []
  } catch (e) {
    ElMessage.error('加载 FAQ 列表失败')
  } finally {
    loading.value = false
  }
}

const showAddDialog = () => {
  editingId.value = null
  form.value = { category: 'unknown', question: '', answer: '', keywords: '' }
  dialogVisible.value = true
}

const showEditDialog = (row: FAQItem) => {
  editingId.value = row.id
  form.value = {
    category: row.category,
    question: row.question,
    answer: row.answer,
    keywords: row.keywords
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!form.value.question || !form.value.answer) {
    ElMessage.warning('问题和答案不能为空')
    return
  }
  try {
    if (editingId.value) {
      await axios.put(`/api/faq/update/${editingId.value}`, form.value)
      ElMessage.success('更新成功')
    } else {
      await axios.post('/api/faq/add', form.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    await loadFAQs()
  } catch (e) {
    ElMessage.error(editingId.value ? '更新失败' : '添加失败')
  }
}

const handleDelete = async (row: FAQItem) => {
  try {
    await ElMessageBox.confirm('确定删除该 FAQ？', '警告', { type: 'warning' })
    await axios.delete(`/api/faq/delete/${row.id}`)
    ElMessage.success('删除成功')
    await loadFAQs()
  } catch (e: any) {
    if (e !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(() => {
  loadFAQs()
})
</script>

<style scoped>
.faq-management {
  padding: 20px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.page-header h2 {
  margin: 0;
}
.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>

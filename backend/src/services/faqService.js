import { query } from '../db/sqlite.js'

export const searchFAQ = async (queryText) => {
  // 简单的关键词匹配搜索
  const keywords = queryText.split('').join('%')  // 简单的中文分词
  
  const sql = `
    SELECT * FROM faq 
    WHERE question LIKE ? OR answer LIKE ? OR keywords LIKE ?
    ORDER BY 
      CASE 
        WHEN question LIKE ? THEN 3
        WHEN keywords LIKE ? THEN 2
        WHEN answer LIKE ? THEN 1
        ELSE 0
      END DESC
    LIMIT 5
  `
  
  const searchPattern = `%${queryText}%`
  
  try {
    const results = await query(sql, [
      searchPattern, searchPattern, searchPattern,
      searchPattern, searchPattern, searchPattern
    ])
    
    return results.map(item => ({
      id: item.id.toString(),
      question: item.question,
      answer: item.answer,
      category: item.category,
      keywords: item.keywords ? item.keywords.split(',') : [],
      score: 0.8  // 默认相似度评分
    }))
  } catch (error) {
    console.error('FAQ 搜索失败:', error)
    return []
  }
}

export const getAllFAQs = async () => {
  try {
    const results = await query('SELECT * FROM faq ORDER BY category, id')
    return results
  } catch (error) {
    console.error('获取 FAQ 列表失败:', error)
    return []
  }
}

export const addFAQ = async (question, answer, category, keywords) => {
  const sql = `
    INSERT INTO faq (question, answer, category, keywords)
    VALUES (?, ?, ?, ?)
  `
  
  try {
    const result = await query(sql, [question, answer, category, keywords])
    return result
  } catch (error) {
    console.error('添加 FAQ 失败:', error)
    throw error
  }
}

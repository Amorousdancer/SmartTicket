import { query, run } from '../db/sqlite.js'

export const searchFAQ = async (queryText) => {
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

    return results.map((item, index) => ({
      id: item.id.toString(),
      question: item.question,
      answer: item.answer,
      category: item.category,
      keywords: item.keywords ? item.keywords.split(',') : [],
      // 基于匹配位置动态计算分数：第 1 名 0.95，逐名递减 0.08
      score: Math.max(0.5, 0.95 - index * 0.08)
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
    // 使用 run（db.run）执行 INSERT，可拿到 lastID 和 changes
    // 此前误用 query（db.all）执行 INSERT，返回空数组无法判断结果
    const result = await run(sql, [question, answer, category, keywords])
    return result
  } catch (error) {
    console.error('添加 FAQ 失败:', error)
    throw error
  }
}

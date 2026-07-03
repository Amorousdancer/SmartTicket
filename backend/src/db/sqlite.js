import initSqlJs from 'sql.js'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let db = null
let SQL = null

export const initDatabase = async () => {
  const dbPath = process.env.DATABASE_PATH || './database.sqlite'
  const schemaPath = path.join(__dirname, 'schema.sql')

  try {
    // 初始化 SQL.js（加载 WASM）
    SQL = await initSqlJs()
    console.log('SQL.js WASM 初始化成功')

    // 检查数据库文件是否存在
    let dbExists = false
    try {
      fs.accessSync(dbPath)
      dbExists = true
    } catch (e) {
      // 数据库文件不存在，将创建新数据库
    }

    // 创建或打开数据库
    const dbData = dbExists ? fs.readFileSync(dbPath) : undefined
    db = new SQL.Database(dbData)
    console.log('数据库连接成功')

    // 如果是新数据库，执行 schema
    if (!dbExists) {
      const schema = fs.readFileSync(schemaPath, 'utf8')
      db.run(schema)
      console.log('数据库 schema 初始化完成')
    }

    // 保存数据库到磁盘的辅助函数
    const saveToDisk = () => {
      try {
        const data = db.export()
        const buffer = Buffer.from(data)
        fs.writeFileSync(dbPath, buffer)
      } catch (e) {
        console.error('保存数据库失败:', e)
      }
    }

    // 定期自动保存（每 10 秒）
    setInterval(saveToDisk, 10000)

    // 进程退出时保存
    process.on('beforeExit', saveToDisk)
    process.on('SIGINT', () => {
      saveToDisk()
      process.exit(0)
    })

    return db
  } catch (error) {
    console.error('数据库初始化失败:', error)
    throw error
  }
}

export const getDb = () => {
  if (!db) {
    throw new Error('数据库未初始化')
  }
  return db
}

// 执行查询返回行数组
export const query = (sql, params = []) => {
  try {
    if (params.length > 0) {
      // 参数化查询
      const stmt = db.prepare(sql)
      stmt.bind(params)
      const results = []
      while (stmt.step()) {
        results.push(stmt.getAsObject())
      }
      stmt.free()
      return results
    } else {
      // 简单查询
      const results = db.exec(sql)
      return results.length > 0 ? results[0].values.map(row => {
        const obj = {}
        results[0].columns.forEach((col, idx) => obj[col] = row[idx])
        return obj
      }) : []
    }
  } catch (error) {
    console.error('查询失败:', error)
    throw error
  }
}

// 执行 INSERT/UPDATE/DELETE
export const run = (sql, params = []) => {
  try {
    db.run(sql, params)
    return {
      id: db.getRowsModified() > 0 ? 1 : 0, // sql.js 不支持 lastInsertRowid
      changes: db.getRowsModified()
    }
  } catch (error) {
    console.error('执行失败:', error)
    throw error
  }
}

// 查询单行
export const get = (sql, params = []) => {
  try {
    const rows = query(sql, params)
    return rows.length > 0 ? rows[0] : undefined
  } catch (error) {
    console.error('查询单行失败:', error)
    throw error
  }
}

// 关闭数据库并保存
export const closeDatabase = () => {
  if (db) {
    try {
      const data = db.export()
      const buffer = Buffer.from(data)
      const dbPath = process.env.DATABASE_PATH || './database.sqlite'
      fs.writeFileSync(dbPath, buffer)
      console.log(`数据库已保存到 ${dbPath}`)
    } catch (e) {
      console.error('保存数据库失败:', e)
    }
    db.close()
    console.log('数据库连接已关闭')
    db = null
  }
}

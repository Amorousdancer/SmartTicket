import sqlite3 from 'sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let db = null

export const initDatabase = async () => {
  const dbPath = process.env.DATABASE_PATH || './database.sqlite'
  const schemaPath = path.join(__dirname, 'schema.sql')

  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('数据库连接失败:', err)
        reject(err)
        return
      }
      console.log('数据库连接成功')

      // 用 db.exec 一次性执行整个 schema 文件
      // db.exec 会在全部 SQL 语句执行完毕后调用回调，避免 db.serialize 的竞态问题
      // （db.serialize 只保证串行排队，但本身同步返回，不等待语句完成）
      const schema = fs.readFileSync(schemaPath, 'utf8')
      db.exec(schema, (execErr) => {
        if (execErr) {
          console.error('执行 schema 失败:', execErr)
          reject(execErr)
          return
        }
        console.log('数据库 schema 初始化完成')
        resolve(db)
      })
    })
  })
}

export const getDb = () => {
  if (!db) {
    throw new Error('数据库未初始化')
  }
  return db
}

export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })
}

export const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err)
      } else {
        resolve({ id: this.lastID, changes: this.changes })
      }
    })
  })
}

export const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err)
      } else {
        resolve(row)
      }
    })
  })
}

export const closeDatabase = () => {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          reject(err)
        } else {
          console.log('数据库连接已关闭')
          resolve()
        }
      })
    } else {
      resolve()
    }
  })
}

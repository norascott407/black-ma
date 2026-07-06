/**
 * 数据库模块（主进程）
 * 使用 better-sqlite3 操作 SQLite 数据库
 * 采用惰性初始化，在第一次调用时创建连接
 */
const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')

let db = null
let initialized = false

function getDb() {
  if (db) return db

  // 生产环境用 app.getPath('userData')（打包后指向 %AppData%/heiima-jiizhang）
  // 开发环境回退到项目 data 目录
  let userDataPath
  try {
    const { app } = require('electron')
    userDataPath = app.getPath('userData')
  } catch {
    userDataPath = path.join(__dirname, '../data')
  }

  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true })
  }
  const dbPath = path.join(userDataPath, 'jiizhang.db')

  try {
    db = new Database(dbPath, {
      // 不直接报错，如果文件打不开就返回 null
      fileMustExist: false,
    })
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')

    if (!initialized) {
      initTables()
      initialized = true
    }
  } catch (err) {
    console.error('[DB] 打开数据库失败:', err.message)
    // 抛出一个带标记的错误对象，调用方可以判断是 DB 故障
    throw Object.assign(new Error('数据库初始化失败: ' + err.message), { isDbError: true })
  }

  return db
}

function initTables() {
  if (!db) return
  db.exec(`
    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      note TEXT DEFAULT '',
      date TEXT NOT NULL,
      createdAt INTEGER NOT NULL
    )
  `)
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_bills_date ON bills(date);
    CREATE INDEX IF NOT EXISTS idx_bills_type ON bills(type);
  `)
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      isDefault INTEGER DEFAULT 0,
      sortOrder INTEGER DEFAULT 0
    )
  `)
  const count = db.prepare('SELECT COUNT(*) as count FROM categories').get()
  if (count && count.count === 0) {
    insertDefaultCategories()
  }
}

function insertDefaultCategories() {
  const expenseCats = [
    { name: '餐饮', icon: '🍜', color: '#FF6B6B', sort: 1 },
    { name: '交通', icon: '🚗', color: '#4ECDC4', sort: 2 },
    { name: '购物', icon: '🛒', color: '#45B7D1', sort: 3 },
    { name: '住房', icon: '🏠', color: '#96CEB4', sort: 4 },
    { name: '娱乐', icon: '🎮', color: '#FFEAA7', sort: 5 },
    { name: '医疗', icon: '💊', color: '#DDA0DD', sort: 6 },
    { name: '教育', icon: '📚', color: '#98D8C8', sort: 7 },
    { name: '通讯', icon: '📱', color: '#F7DC6F', sort: 8 },
    { name: '服饰', icon: '👔', color: '#BB8FCE', sort: 9 },
    { name: '其他支出', icon: '📦', color: '#AEB6BF', sort: 10 },
  ]
  const incomeCats = [
    { name: '工资', icon: '💰', color: '#2ECC71', sort: 1 },
    { name: '奖金', icon: '🎁', color: '#F39C12', sort: 2 },
    { name: '兼职', icon: '💼', color: '#1ABC9C', sort: 3 },
    { name: '投资', icon: '📈', color: '#3498DB', sort: 4 },
    { name: '理财', icon: '🏦', color: '#E74C3C', sort: 5 },
    { name: '其他收入', icon: '💵', color: '#95A5A6', sort: 6 },
  ]
  const insertCat = db.prepare(
    'INSERT INTO categories (type, name, icon, color, isDefault, sortOrder) VALUES (?, ?, ?, ?, 1, ?)'
  )
  const batch = db.transaction((cats, type) => {
    cats.forEach(cat => insertCat.run(type, cat.name, cat.icon, cat.color, cat.sort))
  })
  batch(expenseCats, 'expense')
  batch(incomeCats, 'income')
}

// ==================== 账单 CRUD ====================

function addBill(bill) {
  const d = getDb()
  const stmt = d.prepare(
    'INSERT INTO bills (type, amount, category, note, date, createdAt) VALUES (?, ?, ?, ?, ?, ?)'
  )
  return stmt.run(bill.type, bill.amount, bill.category, bill.note || '', bill.date, Date.now())
}

function updateBill(id, bill) {
  const d = getDb()
  const stmt = d.prepare(
    'UPDATE bills SET type=?, amount=?, category=?, note=?, date=? WHERE id=?'
  )
  return stmt.run(bill.type, bill.amount, bill.category, bill.note || '', bill.date, id)
}

function deleteBill(id) {
  const d = getDb()
  return d.prepare('DELETE FROM bills WHERE id=?').run(id)
}

function getBills(options = {}) {
  const d = getDb()
  const { type = 'all', category = '', month = '', page = 1, pageSize = 50 } = options
  let sql = 'SELECT * FROM bills WHERE 1=1'
  const params = []
  if (type !== 'all') { sql += ' AND type = ?'; params.push(type) }
  if (category) { sql += ' AND category = ?'; params.push(category) }
  if (month) { sql += " AND strftime('%Y-%m', date) = ?"; params.push(month) }
  sql += ' ORDER BY date DESC, createdAt DESC LIMIT ? OFFSET ?'
  params.push(pageSize, (page - 1) * pageSize)
  return d.prepare(sql).all(...params)
}

function getCount(options = {}) {
  const d = getDb()
  let sql = 'SELECT COUNT(*) as total FROM bills WHERE 1=1'
  const params = []
  if (options.type !== 'all') { sql += ' AND type = ?'; params.push(options.type) }
  if (options.month) { sql += " AND strftime('%Y-%m', date) = ?"; params.push(options.month) }
  const result = d.prepare(sql).get(...params)
  return result ? result.total : 0
}

function getMonthSummary(month) {
  const d = getDb()
  const result = d.prepare(`
    SELECT COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE 0 END), 0) as incomeTotal,
           COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END), 0) as expenseTotal,
           COUNT(*) as totalCount
    FROM bills WHERE strftime('%Y-%m', date) = ?
  `).get(month)
  return result || { incomeTotal: 0, expenseTotal: 0, totalCount: 0 }
}

function getCategoryRanking(month, limit = 5) {
  const d = getDb()
  return d.prepare(`
    SELECT category, SUM(amount) as total FROM bills
    WHERE type='expense' AND strftime('%Y-%m', date) = ?
    GROUP BY category ORDER BY total DESC LIMIT ?
  `).all(month, limit)
}

function getDailyData(month) {
  const d = getDb()
  return d.prepare(`
    SELECT date,
           SUM(CASE WHEN type='income' THEN amount ELSE 0 END) as income,
           SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) as expense
    FROM bills WHERE strftime('%Y-%m', date) = ?
    GROUP BY date ORDER BY date
  `).all(month)
}

function getAllCategories(type = '') {
  const d = getDb()
  if (type) return d.prepare('SELECT * FROM categories WHERE type=? ORDER BY sortOrder ASC').all(type)
  return d.prepare('SELECT * FROM categories ORDER BY sortOrder ASC').all()
}

function addCategory(cat) {
  const d = getDb()
  return d.prepare(
    'INSERT INTO categories (type, name, icon, color, isDefault, sortOrder) VALUES (?, ?, ?, ?, 0, ?)'
  ).run(cat.type, cat.name, cat.icon, cat.color, cat.sortOrder || 99)
}

function deleteCategory(id) {
  const d = getDb()
  return d.prepare('DELETE FROM categories WHERE id=? AND isDefault=0').run(id)
}

function clearAllData() {
  try {
    const d = getDb()
    // 删除所有数据但保留表结构
    d.prepare('DELETE FROM bills').run()
    d.prepare('DELETE FROM categories').run()
    // 重置自增序列
    d.exec("DELETE FROM sqlite_sequence WHERE name='bills'")
    d.exec("DELETE FROM sqlite_sequence WHERE name='categories'")
    // 重新插入默认分类
    insertDefaultCategories()
    return true
  } catch (err) {
    console.error('[DB] 清除数据失败:', err)
    return false
  }
}

module.exports = {
  addBill, updateBill, deleteBill,
  getBills, getCount,
  getMonthSummary, getCategoryRanking, getDailyData,
  getAllCategories, addCategory, deleteCategory,
  clearAllData,
}

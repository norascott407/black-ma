/**
 * 数据库工具模块（渲染进程）
 * 通过 IPC 调用主进程的 SQLite 操作
 */

function _db() {
  return window.db
}

export function initDatabase() {
  // 数据库表在主进程初始化时已经创建
  // 渲染进程不需要再初始化
}

export function addBill(bill)     { return _db().addBill(bill) }
export function updateBill(id, bill) { return _db().updateBill(id, bill) }
export function deleteBill(id)    { return _db().deleteBill(id) }
export function getBills(opts)    { return _db().getBills(opts) }
export function getCount(opts)    { return _db().getCount(opts) }
export function getMonthSummary(month) { return _db().getMonthSummary(month) }
export function getCategoryRanking(month, limit) { return _db().getCategoryRanking(month, limit) }
export function getDailyData(month) { return _db().getDailyData(month) }
export function getAllCategories(type) { return _db().getAllCategories(type) }
export function addCategory(cat)  { return _db().addCategory(cat) }
export function deleteCategory(id) { return _db().deleteCategory(id) }

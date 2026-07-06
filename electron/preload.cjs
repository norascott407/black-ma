/**
 * 预加载脚本
 * 在主进程和渲染进程之间建立安全的通信桥梁
 */
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  getAppDataDir: () => ipcRenderer.invoke('get-app-data-dir'),
  // 原生对话框（替代 alert/confirm，解决焦点问题）
  showMsg: (text) => ipcRenderer.invoke('dialog:show', text),
  confirmMsg: (text) => ipcRenderer.invoke('dialog:confirm', text),
})

// 暴露数据库操作 API（同步 IPC）
// 只暴露必要的 CRUD 操作，不暴露 exec/close 等危险方法
contextBridge.exposeInMainWorld('db', {
  addBill:          (bill)     => ipcRenderer.sendSync('db:addBill', bill),
  updateBill:       (id, bill) => ipcRenderer.sendSync('db:updateBill', id, bill),
  deleteBill:       (id)       => ipcRenderer.sendSync('db:deleteBill', id),
  getBills:         (opts)     => ipcRenderer.sendSync('db:getBills', opts),
  getCount:         (opts)     => ipcRenderer.sendSync('db:getCount', opts),
  getMonthSummary:  (month)    => ipcRenderer.sendSync('db:getMonthSummary', month),
  getCategoryRanking: (month, limit) => ipcRenderer.sendSync('db:getCategoryRanking', month, limit),
  getDailyData:     (month)    => ipcRenderer.sendSync('db:getDailyData', month),
  getAllCategories: (type)     => ipcRenderer.sendSync('db:getAllCategories', type),
  addCategory:      (cat)      => ipcRenderer.sendSync('db:addCategory', cat),
  deleteCategory:   (id)       => ipcRenderer.sendSync('db:deleteCategory', id),
  clearAllData:     ()         => ipcRenderer.sendSync('db:clearAllData'),
})

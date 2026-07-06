/**
 * Electron 主进程
 * 负责创建窗口、管理应用生命周期、数据库操作
 */
const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const db = require('./db.cjs')

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// ==================== IPC 数据库处理 ====================

function ipcHandler(handler) {
  return (e, ...args) => {
    try {
      e.returnValue = handler(...args)
    } catch (err) {
      console.error('[IPC] 处理失败:', err.message)
      e.returnValue = { isDbError: true, message: err.message }
    }
  }
}

ipcMain.on('db:addBill', ipcHandler(db.addBill))
ipcMain.on('db:updateBill', (e, id, bill) => { e.returnValue = db.updateBill(id, bill) })
ipcMain.on('db:deleteBill', ipcHandler(db.deleteBill))
ipcMain.on('db:getBills', ipcHandler(db.getBills))
ipcMain.on('db:getCount', ipcHandler(db.getCount))
ipcMain.on('db:getMonthSummary', ipcHandler(db.getMonthSummary))
ipcMain.on('db:getCategoryRanking', (e, month, limit) => { e.returnValue = db.getCategoryRanking(month, limit) })
ipcMain.on('db:getDailyData', ipcHandler(db.getDailyData))
ipcMain.on('db:getAllCategories', ipcHandler(db.getAllCategories))
ipcMain.on('db:addCategory', ipcHandler(db.addCategory))
ipcMain.on('db:deleteCategory', ipcHandler(db.deleteCategory))
ipcMain.on('db:clearAllData', ipcHandler(() => db.clearAllData()))

// ==================== 原生对话框（替代 alert/confirm） ====================
ipcMain.handle('dialog:show', (e, text) => {
  dialog.showMessageBoxSync(mainWindow, { type: 'info', message: text })
})
ipcMain.handle('dialog:confirm', (e, text) => {
  const btn = dialog.showMessageBoxSync(mainWindow, {
    type: 'question',
    buttons: ['取消', '确定'],
    defaultId: 0,
    cancelId: 0,
    message: text,
  })
  return btn === 1
})

// ==================== 应用生命周期 ====================

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

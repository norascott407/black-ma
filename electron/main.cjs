/**
 * Electron 主进程
 * 负责创建窗口、管理应用生命周期、数据库操作
 */
const { app, BrowserWindow, ipcMain } = require('electron')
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

ipcMain.on('db:addBill', (e, bill) => { e.returnValue = db.addBill(bill) })
ipcMain.on('db:updateBill', (e, id, bill) => { e.returnValue = db.updateBill(id, bill) })
ipcMain.on('db:deleteBill', (e, id) => { e.returnValue = db.deleteBill(id) })
ipcMain.on('db:getBills', (e, opts) => { e.returnValue = db.getBills(opts) })
ipcMain.on('db:getCount', (e, opts) => { e.returnValue = db.getCount(opts) })
ipcMain.on('db:getMonthSummary', (e, month) => { e.returnValue = db.getMonthSummary(month) })
ipcMain.on('db:getCategoryRanking', (e, month, limit) => { e.returnValue = db.getCategoryRanking(month, limit) })
ipcMain.on('db:getDailyData', (e, month) => { e.returnValue = db.getDailyData(month) })
ipcMain.on('db:getAllCategories', (e, type) => { e.returnValue = db.getAllCategories(type) })
ipcMain.on('db:addCategory', (e, cat) => { e.returnValue = db.addCategory(cat) })
ipcMain.on('db:deleteCategory', (e, id) => { e.returnValue = db.deleteCategory(id) })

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

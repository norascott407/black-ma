/**
 * Vitest 全局 setup 文件
 * 在这里 mock Electron 模块和 window.db
 */
import { vi } from 'vitest'

// Mock electron 主进程模块
vi.mock('electron', () => ({
  app: {
    getPath: () => '/tmp/test-data',
    whenReady: Promise.resolve(),
  },
  ipcMain: {
    on: vi.fn(),
    handle: vi.fn(),
  },
  BrowserWindow: class MockBrowserWindow {
    constructor() {}
    loadURL() {}
    loadFile() {}
    on() {}
    webContents = { openDevTools: vi.fn() }
  },
}))

// Mock better-sqlite3（原生模块，测试环境不安装）
vi.mock('better-sqlite3', () => ({
  default: vi.fn(),
}))

// Mock window.db — 渲染进程通过 preload 暴露的数据库 API
global.window.db = {
  addBill: vi.fn(),
  updateBill: vi.fn(),
  deleteBill: vi.fn(),
  getBills: vi.fn(),
  getCount: vi.fn(),
  getMonthSummary: vi.fn(),
  getCategoryRanking: vi.fn(),
  getDailyData: vi.fn(),
  getAllCategories: vi.fn(),
  addCategory: vi.fn(),
  deleteCategory: vi.fn(),
}

// Mock ECharts
vi.mock('echarts', () => ({
  default: {
    init: vi.fn(() => ({
      setOption: vi.fn(),
      resize: vi.fn(),
      dispose: vi.fn(),
    })),
  },
}))

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

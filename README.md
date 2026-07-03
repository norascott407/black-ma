# 黑马记账

个人记账桌面应用，基于 Electron + Vue 3 + Vite + SQLite 构建。

## 功能特性

- 收入/支出记账
- 分类管理（餐饮、交通、购物、工资等）
- 月度账单列表，按日期分组
- 统计分析：饼图 + 折线图（ECharts）
- 数据本地存储（SQLite / better-sqlite3）
- 数据导出备份

## 技术栈

- **前端框架**: Vue 3 (Composition API + script setup)
- **状态管理**: Pinia
- **路由**: Vue Router (Hash 模式)
- **图表**: ECharts 6
- **桌面框架**: Electron 32
- **数据库**: better-sqlite3 (SQLite)
- **构建工具**: Vite 8
- **CSS**: Tailwind CSS 4 + 自定义样式

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式（仅 Web）
npm run dev

# Electron 开发模式
npm run electron:dev

# 构建生产版本
npm run build

# 打包 Electron 应用
npm run electron:build
```

## 项目结构

```
├── electron/            # Electron 主进程
│   ├── main.cjs         # 主进程入口
│   ├── preload.cjs      # 预加载脚本（IPC 桥接）
│   └── db.cjs           # SQLite 数据库模块
├── src/
│   ├── views/           # 页面组件
│   │   ├── HomeView.vue     # 首页
│   │   ├── AddBill.vue      # 记账页
│   │   ├── BillList.vue     # 账单列表
│   │   ├── Stats.vue        # 统计分析
│   │   └── Settings.vue     # 设置
│   ├── stores/          # Pinia 状态管理
│   ├── utils/           # 工具函数（IPC 封装）
│   ├── router/          # 路由配置
│   ├── App.vue          # 根组件
│   └── main.js          # 入口文件
├── public/              # 静态资源
├── index.html           # HTML 模板
├── vite.config.cjs      # Vite 配置
└── package.json         # 项目配置
```

## 数据库

使用 SQLite 本地存储，数据库文件位于用户应用数据目录下的 `jizhang.db`。

### 数据表

- **bills**: 账单表（id, type, amount, category, note, date, createdAt）
- **categories**: 分类表（id, type, name, icon, color, isDefault, sortOrder）

## License

MIT

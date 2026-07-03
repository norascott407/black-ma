/**
 * Vite 配置文件（CommonJS）
 * Vite 8 支持 CJS 配置，避免 ESM 打包产生的 sandbox 冲突
 */
const { defineConfig } = require('vite')
const vue = require('@vitejs/plugin-vue')
const tailwindcss = require('@tailwindcss/vite').default || require('@tailwindcss/vite')
const path = require('path')

module.exports = defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  cacheDir: path.resolve(__dirname, './.vite-cache'),
  base: './',
  build: {
    outDir: 'dist',
  },
  envPrefix: 'VITE_',
})

/**
 * Vue Uploader
 * 基于 arale-upload 的 Vue 3 版本
 */
import Uploader from './Uploader.vue'

// 安装函数
const install = (app) => {
  app.component('Uploader', Uploader)
}

// 导出组件和安装函数
export { Uploader }
export default {
  install,
  Uploader
}

import { DefineComponent, Plugin } from 'vue'

export interface UploaderProps {
  /** 上传地址 */
  action?: string
  /** 文件字段名 */
  name?: string
  /** 接受的文件类型 */
  accept?: string
  /** 是否支持多文件 */
  multiple?: boolean
  /** 附加数据 */
  data?: Record<string, any>
  /** 是否禁用 */
  disabled?: boolean
  /** 是否自动上传 */
  autoUpload?: boolean
  /** 触发按钮文字 */
  triggerText?: string
  /** 自定义请求头 */
  headers?: Record<string, string>
  /** 是否携带 cookie */
  withCredentials?: boolean
}

export interface ProgressEvent {
  event: ProgressEvent
  loaded: number
  total: number
  percent: number
  files: File[]
}

export interface CompleteEvent {
  success: boolean
  response?: any
  error?: Error
}

export interface UploaderEvents {
  /** 文件选择变化 */
  onChange?: (files: File[]) => void
  /** 上传进度 */
  onProgress?: (progress: ProgressEvent) => void
  /** 上传成功 */
  onSuccess?: (response: any, files: File[]) => void
  /** 上传失败 */
  onError?: (error: Error, files: File[]) => void
  /** 开始上传 */
  onStart?: (files: File[]) => void
  /** 上传完成 */
  onComplete?: (event: CompleteEvent) => void
}

export interface UploaderSlotProps {
  files: File[]
  progress: number
  uploading: boolean
}

export interface UploaderExpose {
  /** 手动提交上传 */
  submit: () => Promise<any>
  /** 取消上传 */
  abort: () => void
  /** 刷新输入框 */
  refreshInput: () => void
}

declare const Uploader: DefineComponent<UploaderProps, {}, {}, {}, {}, {}, {}, UploaderEvents>

declare const plugin: Plugin & {
  Uploader: typeof Uploader
}

export { Uploader }
export default plugin

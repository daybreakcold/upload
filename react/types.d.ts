import { ForwardRefExoticComponent, RefAttributes, ReactNode, CSSProperties } from 'react'

// ============ 通用类型 ============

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

// ============ Uploader 组件 ============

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
  /** 自定义请求头 */
  headers?: Record<string, string>
  /** 是否携带 cookie */
  withCredentials?: boolean
  /** 自定义类名 */
  className?: string
  /** 自定义样式 */
  style?: CSSProperties
  /** 触发按钮文字 */
  triggerText?: string
  /** 子元素或渲染函数 */
  children?: ReactNode | ((props: UploaderRenderProps) => ReactNode)
  /** 文件选择变化回调 */
  onChange?: (files: File[]) => void
  /** 上传进度回调 */
  onProgress?: (progress: ProgressEvent) => void
  /** 上传成功回调 */
  onSuccess?: (response: any, files: File[]) => void
  /** 上传失败回调 */
  onError?: (error: Error, files: File[]) => void
  /** 开始上传回调 */
  onStart?: (files: File[]) => void
  /** 上传完成回调 */
  onComplete?: (event: CompleteEvent) => void
}

export interface UploaderRenderProps {
  files: File[]
  progress: number
  uploading: boolean
}

export interface UploaderRef {
  /** 手动提交上传 */
  submit: () => Promise<any>
  /** 取消上传 */
  abort: () => void
  /** 刷新输入框 */
  refreshInput: () => void
  /** 获取当前文件列表 */
  getFiles: () => File[]
  /** 是否正在上传 */
  isUploading: () => boolean
}

declare const Uploader: ForwardRefExoticComponent<UploaderProps & RefAttributes<UploaderRef>>

// ============ useUploader Hook ============

export interface UseUploaderOptions {
  /** 上传地址 */
  action?: string
  /** 文件字段名 */
  name?: string
  /** 是否支持多文件 */
  multiple?: boolean
  /** 附加数据 */
  data?: Record<string, any>
  /** 自定义请求头 */
  headers?: Record<string, string>
  /** 是否携带 cookie */
  withCredentials?: boolean
  /** 上传进度回调 */
  onProgress?: (progress: ProgressEvent) => void
  /** 上传成功回调 */
  onSuccess?: (response: any, files: File[]) => void
  /** 上传失败回调 */
  onError?: (error: Error, files: File[]) => void
  /** 开始上传回调 */
  onStart?: (files: File[]) => void
  /** 上传完成回调 */
  onComplete?: (event: CompleteEvent) => void
}

export interface UseUploaderReturn {
  /** 当前文件列表 */
  files: File[]
  /** 是否正在上传 */
  uploading: boolean
  /** 上传进度 (0-100) */
  progress: number
  /** 上传错误 */
  error: Error | null
  /** 上传响应 */
  response: any
  /** 设置文件列表 */
  selectFiles: (files: FileList | File[]) => void
  /** 清空文件列表 */
  clearFiles: () => void
  /** 开始上传 */
  upload: (files?: File[]) => Promise<any>
  /** 取消上传 */
  abort: () => void
  /** 绑定 input 元素 */
  bindInput: (input: HTMLInputElement | null) => void
  /** 处理 input change 事件 */
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  /** input 元素的 props */
  inputProps: {
    type: 'file'
    ref: (input: HTMLInputElement | null) => void
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    multiple: boolean
  }
}

export function useUploader(options?: UseUploaderOptions): UseUploaderReturn

// ============ 默认导出 ============

export { Uploader }
export default Uploader

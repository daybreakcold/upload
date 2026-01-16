/**
 * useUploader Hook
 * React Hook 版本的上传功能
 */
import { useState, useRef, useCallback } from 'react'

/**
 * 检测是否支持 HTML5 上传
 */
const supportHtml5 = typeof FormData !== 'undefined'

/**
 * useUploader Hook
 * @param {Object} options - 配置选项
 * @returns {Object} 上传状态和方法
 */
export function useUploader(options = {}) {
  const {
    action = '/upload',
    name = 'file',
    multiple = false,
    data = {},
    headers = {},
    withCredentials = false,
    onProgress,
    onSuccess,
    onError,
    onStart,
    onComplete
  } = options

  // 状态
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [response, setResponse] = useState(null)

  // Refs
  const xhrRef = useRef(null)
  const inputRef = useRef(null)

  /**
   * 选择文件
   */
  const selectFiles = useCallback((selectedFiles) => {
    const fileArray = Array.isArray(selectedFiles)
      ? selectedFiles
      : Array.from(selectedFiles)
    setFiles(fileArray)
    setError(null)
    setResponse(null)
  }, [])

  /**
   * 清空文件
   */
  const clearFiles = useCallback(() => {
    setFiles([])
    setError(null)
    setResponse(null)
    setProgress(0)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }, [])

  /**
   * 上传文件
   */
  const upload = useCallback((filesToUpload = files) => {
    if (uploading || filesToUpload.length === 0) {
      return Promise.resolve(null)
    }

    if (!supportHtml5) {
      const err = new Error('HTML5 upload not supported, please use Uploader component for iframe fallback')
      setError(err)
      return Promise.reject(err)
    }

    return new Promise((resolve, reject) => {
      setUploading(true)
      setProgress(0)
      setError(null)
      onStart?.(filesToUpload)

      const formData = new FormData()

      // 添加文件
      filesToUpload.forEach((file, index) => {
        const fieldName = multiple ? `${name}[${index}]` : name
        formData.append(fieldName, file)
      })

      // 添加附加数据
      Object.keys(data).forEach(key => {
        formData.append(key, data[key])
      })

      const xhr = new XMLHttpRequest()
      xhrRef.current = xhr

      // 进度监听
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100)
          setProgress(percent)
          onProgress?.({
            event: e,
            loaded: e.loaded,
            total: e.total,
            percent,
            files: filesToUpload
          })
        }
      })

      // 完成处理
      xhr.addEventListener('load', () => {
        setUploading(false)
        setProgress(100)
        xhrRef.current = null

        if (xhr.status >= 200 && xhr.status < 300) {
          let res = xhr.responseText
          try {
            res = JSON.parse(res)
          } catch (e) {
            // 保持原始响应
          }
          setResponse(res)
          onSuccess?.(res, filesToUpload)
          onComplete?.({ success: true, response: res })
          resolve(res)
        } else {
          const err = new Error(`Upload failed with status ${xhr.status}`)
          setError(err)
          onError?.(err, filesToUpload)
          onComplete?.({ success: false, error: err })
          reject(err)
        }
      })

      // 错误处理
      xhr.addEventListener('error', () => {
        setUploading(false)
        xhrRef.current = null
        const err = new Error('Network error')
        setError(err)
        onError?.(err, filesToUpload)
        onComplete?.({ success: false, error: err })
        reject(err)
      })

      // 中断处理
      xhr.addEventListener('abort', () => {
        setUploading(false)
        xhrRef.current = null
        const err = new Error('Upload aborted')
        setError(err)
        onError?.(err, filesToUpload)
        onComplete?.({ success: false, error: err })
        reject(err)
      })

      xhr.open('POST', action, true)

      // 设置自定义请求头
      Object.keys(headers).forEach(key => {
        xhr.setRequestHeader(key, headers[key])
      })

      xhr.withCredentials = withCredentials
      xhr.send(formData)
    })
  }, [files, uploading, action, name, multiple, data, headers, withCredentials, onProgress, onSuccess, onError, onStart, onComplete])

  /**
   * 取消上传
   */
  const abort = useCallback(() => {
    if (xhrRef.current) {
      xhrRef.current.abort()
      xhrRef.current = null
    }
    setUploading(false)
  }, [])

  /**
   * 绑定到 input 元素
   */
  const bindInput = useCallback((input) => {
    inputRef.current = input
  }, [])

  /**
   * 处理 input change 事件
   */
  const handleInputChange = useCallback((e) => {
    const input = e.target
    const fileList = input.files || []
    selectFiles(fileList)
  }, [selectFiles])

  return {
    // 状态
    files,
    uploading,
    progress,
    error,
    response,

    // 方法
    selectFiles,
    clearFiles,
    upload,
    abort,
    bindInput,
    handleInputChange,

    // input props 便捷绑定
    inputProps: {
      type: 'file',
      ref: bindInput,
      onChange: handleInputChange,
      multiple
    }
  }
}

export default useUploader

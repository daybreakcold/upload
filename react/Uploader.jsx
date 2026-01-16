/**
 * React Uploader Component
 * 基于 arale-upload 的 React 版本
 * 支持 HTML5 上传和 iframe 降级
 */
import React, {
  useState,
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
  useMemo
} from 'react'

// 默认样式
const styles = {
  wrapper: {
    position: 'relative',
    display: 'inline-block'
  },
  input: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
    cursor: 'pointer'
  },
  inputDisabled: {
    cursor: 'not-allowed'
  },
  trigger: {
    padding: '8px 16px',
    background: '#1890ff',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  triggerHover: {
    background: '#40a9ff'
  },
  triggerDisabled: {
    background: '#d9d9d9',
    cursor: 'not-allowed'
  },
  hidden: {
    position: 'absolute',
    left: '-9999px',
    top: '-9999px',
    width: 0,
    height: 0,
    border: 'none'
  }
}

/**
 * 检测是否支持 HTML5 上传
 */
const supportHtml5 = typeof FormData !== 'undefined'

/**
 * 生成唯一 ID
 */
let iframeCount = 0
const generateIframeName = () => `uploader-iframe-${Date.now()}-${++iframeCount}`

/**
 * Uploader 组件
 */
const Uploader = forwardRef((props, ref) => {
  const {
    action = '/upload',
    name = 'file',
    accept = '',
    multiple = false,
    data = {},
    disabled = false,
    autoUpload = true,
    headers = {},
    withCredentials = false,
    className = '',
    style = {},
    triggerText = '选择文件',
    children,
    onChange,
    onProgress,
    onSuccess,
    onError,
    onStart,
    onComplete
  } = props

  // 状态
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isHover, setIsHover] = useState(false)

  // Refs
  const inputRef = useRef(null)
  const formRef = useRef(null)
  const iframeRef = useRef(null)
  const xhrRef = useRef(null)
  const iframeNameRef = useRef(generateIframeName())
  const iframeReadyRef = useRef(false)
  const promiseRef = useRef({ resolve: null, reject: null })

  // 是否使用 iframe 模式
  const useIframe = !supportHtml5

  /**
   * 刷新输入框
   */
  const refreshInput = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.value = ''
    }
    setFiles([])
  }, [])

  /**
   * HTML5 FormData 上传
   */
  const html5Upload = useCallback((filesToUpload) => {
    return new Promise((resolve, reject) => {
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
          let response = xhr.responseText
          try {
            response = JSON.parse(response)
          } catch (e) {
            // 保持原始响应
          }
          onSuccess?.(response, filesToUpload)
          onComplete?.({ success: true, response })
          resolve(response)
        } else {
          const error = new Error(`Upload failed with status ${xhr.status}`)
          onError?.(error, filesToUpload)
          onComplete?.({ success: false, error })
          reject(error)
        }

        refreshInput()
      })

      // 错误处理
      xhr.addEventListener('error', () => {
        setUploading(false)
        xhrRef.current = null
        const error = new Error('Network error')
        onError?.(error, filesToUpload)
        onComplete?.({ success: false, error })
        refreshInput()
        reject(error)
      })

      // 中断处理
      xhr.addEventListener('abort', () => {
        setUploading(false)
        xhrRef.current = null
        const error = new Error('Upload aborted')
        onError?.(error, filesToUpload)
        onComplete?.({ success: false, error })
        refreshInput()
        reject(error)
      })

      xhr.open('POST', action, true)

      // 设置自定义请求头
      Object.keys(headers).forEach(key => {
        xhr.setRequestHeader(key, headers[key])
      })

      // 设置 withCredentials
      xhr.withCredentials = withCredentials

      xhr.send(formData)
    })
  }, [action, name, multiple, data, headers, withCredentials, onProgress, onSuccess, onError, onComplete, refreshInput])

  /**
   * iframe 降级上传
   */
  const iframeUpload = useCallback((filesToUpload) => {
    return new Promise((resolve, reject) => {
      promiseRef.current = { resolve, reject }

      const form = formRef.current
      const input = inputRef.current

      if (form && input) {
        // 克隆输入框到表单
        const clonedInput = input.cloneNode(true)
        clonedInput.style.display = 'none'
        form.appendChild(clonedInput)

        iframeReadyRef.current = true
        form.submit()

        // 移除克隆的输入框
        setTimeout(() => {
          if (form.contains(clonedInput)) {
            form.removeChild(clonedInput)
          }
        }, 100)
      }
    })
  }, [])

  /**
   * 处理 iframe 加载完成
   */
  const handleIframeLoad = useCallback(() => {
    if (!iframeReadyRef.current) return

    iframeReadyRef.current = false
    setUploading(false)

    let response = ''
    try {
      const iframe = iframeRef.current
      const doc = iframe.contentDocument || iframe.contentWindow.document
      response = doc.body.innerHTML || doc.body.textContent

      try {
        response = JSON.parse(response)
      } catch (e) {
        // 保持原始响应
      }

      onSuccess?.(response, files)
      onComplete?.({ success: true, response })
      promiseRef.current.resolve?.(response)
    } catch (e) {
      // 跨域情况
      const error = new Error('Cross-domain upload response')
      onError?.(error, files)
      onComplete?.({ success: false, error })
      promiseRef.current.reject?.(error)
    }

    refreshInput()
  }, [files, onSuccess, onError, onComplete, refreshInput])

  /**
   * 提交上传
   */
  const submit = useCallback(() => {
    if (uploading || files.length === 0) {
      return Promise.resolve()
    }

    setUploading(true)
    setProgress(0)
    onStart?.(files)

    if (supportHtml5) {
      return html5Upload(files)
    } else {
      return iframeUpload(files)
    }
  }, [uploading, files, html5Upload, iframeUpload, onStart])

  /**
   * 处理文件选择变化
   */
  const handleChange = useCallback((e) => {
    const input = e.target
    const fileList = input.files || [{ name: input.value }]
    const newFiles = Array.from(fileList)

    setFiles(newFiles)
    onChange?.(newFiles)

    if (autoUpload && newFiles.length > 0) {
      // 延迟执行以确保状态更新
      setTimeout(() => {
        setUploading(true)
        setProgress(0)
        onStart?.(newFiles)

        if (supportHtml5) {
          html5Upload(newFiles)
        } else {
          iframeUpload(newFiles)
        }
      }, 0)
    }
  }, [autoUpload, onChange, onStart, html5Upload, iframeUpload])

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

  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    submit,
    abort,
    refreshInput,
    getFiles: () => files,
    isUploading: () => uploading
  }), [submit, abort, refreshInput, files, uploading])

  // 渲染隐藏输入字段
  const hiddenInputs = useMemo(() => {
    return Object.keys(data).map(key => (
      <input key={key} type="hidden" name={key} value={data[key]} />
    ))
  }, [data])

  // 渲染触发器内容
  const renderTrigger = () => {
    if (children) {
      if (typeof children === 'function') {
        return children({ files, progress, uploading })
      }
      return children
    }

    const buttonStyle = {
      ...styles.trigger,
      ...(isHover && !disabled ? styles.triggerHover : {}),
      ...(disabled ? styles.triggerDisabled : {})
    }

    return (
      <button
        type="button"
        style={buttonStyle}
        disabled={disabled}
        onMouseEnter={() => setIsHover(true)}
        onMouseLeave={() => setIsHover(false)}
      >
        {triggerText}
      </button>
    )
  }

  return (
    <div
      className={`uploader-wrapper ${className}`}
      style={{ ...styles.wrapper, ...style }}
    >
      {renderTrigger()}

      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        style={{
          ...styles.input,
          ...(disabled ? styles.inputDisabled : {})
        }}
        onChange={handleChange}
      />

      {/* iframe 模式的隐藏表单 */}
      {useIframe && (
        <>
          <form
            ref={formRef}
            action={action}
            method="post"
            encType="multipart/form-data"
            target={iframeNameRef.current}
            style={styles.hidden}
          >
            {hiddenInputs}
          </form>
          <iframe
            ref={iframeRef}
            name={iframeNameRef.current}
            style={styles.hidden}
            onLoad={handleIframeLoad}
          />
        </>
      )}
    </div>
  )
})

Uploader.displayName = 'Uploader'

export default Uploader

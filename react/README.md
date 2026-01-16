# arale-upload-react

React 版本的 arale-upload 文件上传组件，支持 HTML5 上传和 iframe 降级。

## 安装

```bash
npm install arale-upload-react
```

## 基础用法

### Uploader 组件

```jsx
import { Uploader } from 'arale-upload-react'

function App() {
  const handleSuccess = (response, files) => {
    console.log('上传成功:', response)
  }

  const handleError = (error, files) => {
    console.error('上传失败:', error)
  }

  const handleProgress = ({ percent }) => {
    console.log('上传进度:', percent + '%')
  }

  return (
    <Uploader
      action="/api/upload"
      onSuccess={handleSuccess}
      onError={handleError}
      onProgress={handleProgress}
    />
  )
}
```

### useUploader Hook

```jsx
import { useUploader } from 'arale-upload-react'

function App() {
  const {
    files,
    uploading,
    progress,
    error,
    response,
    upload,
    inputProps
  } = useUploader({
    action: '/api/upload',
    onSuccess: (res) => console.log('成功:', res),
    onError: (err) => console.error('失败:', err)
  })

  return (
    <div>
      <input {...inputProps} />
      <button onClick={() => upload()} disabled={uploading || files.length === 0}>
        {uploading ? `上传中 ${progress}%` : '上传'}
      </button>
    </div>
  )
}
```

## Uploader Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `action` | string | '/upload' | 上传地址 |
| `name` | string | 'file' | 文件字段名 |
| `accept` | string | '' | 接受的文件类型 |
| `multiple` | boolean | false | 是否支持多文件 |
| `data` | object | {} | 附加数据 |
| `disabled` | boolean | false | 是否禁用 |
| `autoUpload` | boolean | true | 是否自动上传 |
| `triggerText` | string | '选择文件' | 触发按钮文字 |
| `headers` | object | {} | 自定义请求头 |
| `withCredentials` | boolean | false | 是否携带 cookie |
| `className` | string | '' | 自定义类名 |
| `style` | object | {} | 自定义样式 |

## 回调函数

| 回调 | 参数 | 说明 |
|------|------|------|
| `onChange` | (files: File[]) => void | 文件选择变化 |
| `onProgress` | ({ event, loaded, total, percent, files }) => void | 上传进度 |
| `onSuccess` | (response, files) => void | 上传成功 |
| `onError` | (error, files) => void | 上传失败 |
| `onStart` | (files) => void | 开始上传 |
| `onComplete` | ({ success, response?, error? }) => void | 上传完成 |

## Ref 方法

```jsx
import { useRef } from 'react'
import { Uploader } from 'arale-upload-react'

function App() {
  const uploaderRef = useRef(null)

  const handleManualUpload = () => {
    uploaderRef.current.submit()
  }

  return (
    <>
      <Uploader ref={uploaderRef} autoUpload={false} />
      <button onClick={handleManualUpload}>上传</button>
    </>
  )
}
```

| 方法 | 说明 |
|------|------|
| `submit()` | 手动提交上传 |
| `abort()` | 取消上传 |
| `refreshInput()` | 刷新输入框 |
| `getFiles()` | 获取当前文件列表 |
| `isUploading()` | 是否正在上传 |

## 自定义渲染

### 使用 children 函数

```jsx
<Uploader action="/api/upload">
  {({ files, progress, uploading }) => (
    <div className="custom-trigger">
      {uploading ? (
        <span>上传中 {progress}%</span>
      ) : files.length > 0 ? (
        <span>已选择 {files.length} 个文件</span>
      ) : (
        <span>点击选择文件</span>
      )}
    </div>
  )}
</Uploader>
```

### 使用自定义元素

```jsx
<Uploader action="/api/upload">
  <div className="drop-zone">
    <span>拖拽文件到这里</span>
  </div>
</Uploader>
```

## useUploader Hook

### 选项

```typescript
interface UseUploaderOptions {
  action?: string           // 上传地址
  name?: string             // 文件字段名
  multiple?: boolean        // 是否支持多文件
  data?: object             // 附加数据
  headers?: object          // 自定义请求头
  withCredentials?: boolean // 是否携带 cookie
  onProgress?: Function     // 进度回调
  onSuccess?: Function      // 成功回调
  onError?: Function        // 失败回调
  onStart?: Function        // 开始回调
  onComplete?: Function     // 完成回调
}
```

### 返回值

```typescript
interface UseUploaderReturn {
  files: File[]             // 当前文件列表
  uploading: boolean        // 是否正在上传
  progress: number          // 上传进度 (0-100)
  error: Error | null       // 上传错误
  response: any             // 上传响应
  selectFiles: Function     // 设置文件列表
  clearFiles: Function      // 清空文件列表
  upload: Function          // 开始上传
  abort: Function           // 取消上传
  inputProps: object        // input 元素 props
}
```

## 高级示例

### 手动上传

```jsx
import { useRef, useState } from 'react'
import { Uploader } from 'arale-upload-react'

function ManualUpload() {
  const uploaderRef = useRef(null)
  const [hasFile, setHasFile] = useState(false)

  return (
    <>
      <Uploader
        ref={uploaderRef}
        action="/api/upload"
        autoUpload={false}
        onChange={(files) => setHasFile(files.length > 0)}
        onSuccess={(res) => {
          setHasFile(false)
          console.log('成功:', res)
        }}
      />
      <button
        onClick={() => uploaderRef.current.submit()}
        disabled={!hasFile}
      >
        开始上传
      </button>
    </>
  )
}
```

### 图片预览

```jsx
import { useState } from 'react'
import { Uploader } from 'arale-upload-react'

function ImageUpload() {
  const [preview, setPreview] = useState('')

  const handleChange = (files) => {
    if (files[0]) {
      setPreview(URL.createObjectURL(files[0]))
    }
  }

  return (
    <>
      <Uploader
        action="/api/upload"
        accept="image/*"
        onChange={handleChange}
      />
      {preview && <img src={preview} style={{ maxWidth: 200 }} />}
    </>
  )
}
```

### 进度条

```jsx
import { useState } from 'react'
import { Uploader } from 'arale-upload-react'

function ProgressUpload() {
  const [progress, setProgress] = useState(0)

  return (
    <>
      <Uploader
        action="/api/upload"
        onProgress={({ percent }) => setProgress(percent)}
      />
      <div className="progress-bar">
        <div style={{ width: `${progress}%` }} />
      </div>
    </>
  )
}
```

### 使用 Hook 自定义上传

```jsx
import { useUploader } from 'arale-upload-react'

function CustomUpload() {
  const uploader = useUploader({
    action: '/api/upload',
    onSuccess: (res) => console.log('成功:', res)
  })

  return (
    <div>
      <input
        type="file"
        onChange={(e) => uploader.selectFiles(e.target.files)}
      />

      {uploader.files.length > 0 && (
        <div>
          已选择: {uploader.files.map(f => f.name).join(', ')}
        </div>
      )}

      {uploader.uploading && (
        <div>
          上传中: {uploader.progress}%
          <button onClick={uploader.abort}>取消</button>
        </div>
      )}

      <button
        onClick={() => uploader.upload()}
        disabled={uploader.files.length === 0 || uploader.uploading}
      >
        上传
      </button>
    </div>
  )
}
```

## TypeScript 支持

组件提供完整的 TypeScript 类型定义，详见 `types.d.ts`。

## License

MIT

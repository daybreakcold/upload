# arale-upload-vue

Vue 3 版本的 arale-upload 文件上传组件，支持 HTML5 上传和 iframe 降级。

## 安装

```bash
npm install arale-upload-vue
```

## 基础用法

```vue
<template>
  <Uploader
    action="/api/upload"
    @success="handleSuccess"
    @error="handleError"
    @progress="handleProgress"
  />
</template>

<script setup>
import { Uploader } from 'arale-upload-vue'

const handleSuccess = (response, files) => {
  console.log('上传成功:', response)
}

const handleError = (error, files) => {
  console.error('上传失败:', error)
}

const handleProgress = ({ percent }) => {
  console.log('上传进度:', percent + '%')
}
</script>
```

## Props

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

## Events

| 事件 | 参数 | 说明 |
|------|------|------|
| `change` | (files: File[]) | 文件选择变化 |
| `progress` | ({ event, loaded, total, percent, files }) | 上传进度 |
| `success` | (response, files) | 上传成功 |
| `error` | (error, files) | 上传失败 |
| `start` | (files) | 开始上传 |
| `complete` | ({ success, response?, error? }) | 上传完成 |

## Slots

### 默认插槽

```vue
<template>
  <Uploader action="/api/upload" v-slot="{ files, progress, uploading }">
    <div class="custom-trigger">
      <span v-if="uploading">上传中 {{ progress }}%</span>
      <span v-else>点击上传</span>
    </div>
  </Uploader>
</template>
```

## 方法

通过 ref 调用组件方法：

```vue
<template>
  <Uploader ref="uploaderRef" :auto-upload="false" @change="handleChange" />
  <button @click="handleUpload">上传</button>
</template>

<script setup>
import { ref } from 'vue'

const uploaderRef = ref(null)

const handleChange = (files) => {
  console.log('选择了文件:', files)
}

const handleUpload = () => {
  uploaderRef.value.submit()
}
</script>
```

| 方法 | 说明 |
|------|------|
| `submit()` | 手动提交上传 |
| `abort()` | 取消上传 |
| `refreshInput()` | 刷新输入框 |

## 高级示例

### 手动上传

```vue
<template>
  <Uploader
    ref="uploaderRef"
    action="/api/upload"
    :auto-upload="false"
    @change="handleChange"
    @success="handleSuccess"
  />
  <button @click="upload" :disabled="!hasFile">开始上传</button>
</template>

<script setup>
import { ref } from 'vue'

const uploaderRef = ref(null)
const hasFile = ref(false)

const handleChange = (files) => {
  hasFile.value = files.length > 0
}

const upload = () => {
  uploaderRef.value.submit()
}

const handleSuccess = (response) => {
  hasFile.value = false
  console.log('上传成功:', response)
}
</script>
```

### 图片预览

```vue
<template>
  <Uploader
    action="/api/upload"
    accept="image/*"
    @change="handleChange"
  />
  <img v-if="preview" :src="preview" style="max-width: 200px" />
</template>

<script setup>
import { ref } from 'vue'

const preview = ref('')

const handleChange = (files) => {
  if (files[0]) {
    preview.value = URL.createObjectURL(files[0])
  }
}
</script>
```

### 进度条

```vue
<template>
  <Uploader
    action="/api/upload"
    @progress="handleProgress"
  />
  <div class="progress-bar">
    <div :style="{ width: progress + '%' }"></div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const progress = ref(0)

const handleProgress = ({ percent }) => {
  progress.value = percent
}
</script>
```

## 全局注册

```js
import { createApp } from 'vue'
import AraleUploadVue from 'arale-upload-vue'

const app = createApp(App)
app.use(AraleUploadVue)
```

## License

MIT

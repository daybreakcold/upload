<template>
  <div class="uploader-wrapper" ref="wrapperRef">
    <slot :files="files" :progress="uploadProgress" :uploading="uploading">
      <button type="button" class="uploader-trigger" :disabled="disabled">
        {{ triggerText }}
      </button>
    </slot>
    <input
      ref="inputRef"
      type="file"
      :name="name"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      class="uploader-input"
      @change="handleChange"
    />
    <!-- 用于 iframe 上传的隐藏表单 -->
    <form
      v-if="useIframe"
      ref="formRef"
      :action="action"
      method="post"
      enctype="multipart/form-data"
      :target="iframeName"
      class="uploader-form"
    >
      <template v-for="(value, key) in data" :key="key">
        <input type="hidden" :name="key" :value="value" />
      </template>
    </form>
    <iframe
      v-if="useIframe"
      ref="iframeRef"
      :name="iframeName"
      class="uploader-iframe"
      @load="handleIframeLoad"
    ></iframe>
  </div>
</template>

<script>
/**
 * Vue Uploader Component
 * 基于 arale-upload 的 Vue 3 版本
 * 支持 HTML5 上传和 iframe 降级
 */
export default {
  name: 'Uploader',

  props: {
    // 上传地址
    action: {
      type: String,
      default: '/upload'
    },
    // 文件字段名
    name: {
      type: String,
      default: 'file'
    },
    // 接受的文件类型
    accept: {
      type: String,
      default: ''
    },
    // 是否支持多文件
    multiple: {
      type: Boolean,
      default: false
    },
    // 附加数据
    data: {
      type: Object,
      default: () => ({})
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      default: false
    },
    // 是否自动上传
    autoUpload: {
      type: Boolean,
      default: true
    },
    // 触发按钮文字
    triggerText: {
      type: String,
      default: '选择文件'
    },
    // 自定义请求头
    headers: {
      type: Object,
      default: () => ({})
    },
    // 是否携带 cookie
    withCredentials: {
      type: Boolean,
      default: false
    }
  },

  emits: ['change', 'progress', 'success', 'error', 'start', 'complete'],

  data() {
    return {
      files: [],
      uploading: false,
      uploadProgress: 0,
      iframeName: `uploader-iframe-${Date.now()}`,
      iframeReady: false
    }
  },

  computed: {
    // 检测是否支持 HTML5 上传
    supportHtml5() {
      return typeof FormData !== 'undefined'
    },
    // 是否使用 iframe 模式
    useIframe() {
      return !this.supportHtml5
    }
  },

  methods: {
    /**
     * 处理文件选择变化
     */
    handleChange(e) {
      const input = e.target
      const fileList = input.files || [{ name: input.value }]

      this.files = Array.from(fileList)
      this.$emit('change', this.files)

      if (this.autoUpload && this.files.length > 0) {
        this.submit()
      }
    },

    /**
     * 提交上传
     */
    submit() {
      if (this.uploading || this.files.length === 0) {
        return Promise.resolve()
      }

      this.uploading = true
      this.uploadProgress = 0
      this.$emit('start', this.files)

      if (this.supportHtml5) {
        return this.html5Upload()
      } else {
        return this.iframeUpload()
      }
    },

    /**
     * HTML5 FormData 上传
     */
    html5Upload() {
      return new Promise((resolve, reject) => {
        const formData = new FormData()

        // 添加文件
        this.files.forEach((file, index) => {
          const fieldName = this.multiple ? `${this.name}[${index}]` : this.name
          formData.append(fieldName, file)
        })

        // 添加附加数据
        Object.keys(this.data).forEach(key => {
          formData.append(key, this.data[key])
        })

        const xhr = new XMLHttpRequest()

        // 进度监听
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100)
            this.uploadProgress = percent
            this.$emit('progress', {
              event: e,
              loaded: e.loaded,
              total: e.total,
              percent,
              files: this.files
            })
          }
        })

        // 完成处理
        xhr.addEventListener('load', () => {
          this.uploading = false
          this.uploadProgress = 100

          if (xhr.status >= 200 && xhr.status < 300) {
            let response = xhr.responseText
            try {
              response = JSON.parse(response)
            } catch (e) {
              // 保持原始响应
            }
            this.$emit('success', response, this.files)
            this.$emit('complete', { success: true, response })
            resolve(response)
          } else {
            const error = new Error(`Upload failed with status ${xhr.status}`)
            this.$emit('error', error, this.files)
            this.$emit('complete', { success: false, error })
            reject(error)
          }

          this.refreshInput()
        })

        // 错误处理
        xhr.addEventListener('error', () => {
          this.uploading = false
          const error = new Error('Network error')
          this.$emit('error', error, this.files)
          this.$emit('complete', { success: false, error })
          this.refreshInput()
          reject(error)
        })

        // 中断处理
        xhr.addEventListener('abort', () => {
          this.uploading = false
          const error = new Error('Upload aborted')
          this.$emit('error', error, this.files)
          this.$emit('complete', { success: false, error })
          this.refreshInput()
          reject(error)
        })

        xhr.open('POST', this.action, true)

        // 设置自定义请求头
        Object.keys(this.headers).forEach(key => {
          xhr.setRequestHeader(key, this.headers[key])
        })

        // 设置 withCredentials
        xhr.withCredentials = this.withCredentials

        xhr.send(formData)

        // 保存 xhr 引用以便取消
        this._xhr = xhr
      })
    },

    /**
     * iframe 降级上传
     */
    iframeUpload() {
      return new Promise((resolve, reject) => {
        this._iframeResolve = resolve
        this._iframeReject = reject

        // 将文件输入移动到表单中
        const form = this.$refs.formRef
        const input = this.$refs.inputRef

        if (form && input) {
          // 克隆输入框到表单
          const clonedInput = input.cloneNode(true)
          clonedInput.style.display = 'none'
          form.appendChild(clonedInput)

          this.iframeReady = true
          form.submit()

          // 移除克隆的输入框
          setTimeout(() => {
            form.removeChild(clonedInput)
          }, 100)
        }
      })
    },

    /**
     * 处理 iframe 加载完成
     */
    handleIframeLoad() {
      if (!this.iframeReady) return

      this.iframeReady = false
      this.uploading = false

      let response = ''
      try {
        const iframe = this.$refs.iframeRef
        const doc = iframe.contentDocument || iframe.contentWindow.document
        response = doc.body.innerHTML || doc.body.textContent

        try {
          response = JSON.parse(response)
        } catch (e) {
          // 保持原始响应
        }

        this.$emit('success', response, this.files)
        this.$emit('complete', { success: true, response })

        if (this._iframeResolve) {
          this._iframeResolve(response)
        }
      } catch (e) {
        // 跨域情况
        const error = new Error('Cross-domain upload response')
        this.$emit('error', error, this.files)
        this.$emit('complete', { success: false, error })

        if (this._iframeReject) {
          this._iframeReject(error)
        }
      }

      this.refreshInput()
    },

    /**
     * 刷新输入框，允许重复上传同一文件
     */
    refreshInput() {
      if (this.$refs.inputRef) {
        this.$refs.inputRef.value = ''
      }
      this.files = []
    },

    /**
     * 取消上传
     */
    abort() {
      if (this._xhr) {
        this._xhr.abort()
        this._xhr = null
      }
      this.uploading = false
    },

    /**
     * 启用上传
     */
    enable() {
      // 通过 prop 控制
    },

    /**
     * 禁用上传
     */
    disable() {
      // 通过 prop 控制
    }
  }
}
</script>

<style scoped>
.uploader-wrapper {
  position: relative;
  display: inline-block;
}

.uploader-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.uploader-input:disabled {
  cursor: not-allowed;
}

.uploader-trigger {
  padding: 8px 16px;
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.uploader-trigger:hover {
  background: #40a9ff;
}

.uploader-trigger:disabled {
  background: #d9d9d9;
  cursor: not-allowed;
}

.uploader-form,
.uploader-iframe {
  position: absolute;
  left: -9999px;
  top: -9999px;
  width: 0;
  height: 0;
  border: none;
}
</style>

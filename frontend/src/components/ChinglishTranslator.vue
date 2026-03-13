<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
    <div class="max-w-4xl mx-auto">
      <!-- 标题区域 -->
      <div class="text-center mb-12">
        <h1 class="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          🥟 Chinglish Translator
        </h1>
        <p class="text-lg text-gray-600 dark:text-gray-300">
          中式英语翻译器 - 将中文和英语对话转换为地道的中式英语
        </p>
      </div>

      <!-- 输入区域 -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            输入文本
          </label>
          <textarea
            v-model="inputText"
            placeholder="请输入中文短语或英语对话..."
            class="w-full h-32 p-4 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
          ></textarea>
        </div>

        <!-- 翻译模式选择 -->
        <div class="flex gap-4 mb-4">
          <button
            v-for="mode in modes"
            :key="mode.value"
            @click="selectedMode = mode.value"
            :class="[
              'px-4 py-2 rounded-lg font-medium transition-colors',
              selectedMode === mode.value
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            ]"
          >
            {{ mode.label }}
          </button>
        </div>

        <!-- 翻译按钮 -->
        <button
          @click="translate"
          :disabled="isLoading || !inputText.trim()"
          class="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <svg v-if="isLoading" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ isLoading ? '翻译中...' : '翻译' }}
        </button>
      </div>

      <!-- 输出区域 -->
      <div v-if="result" class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div class="mb-2">
          <span class="text-sm font-medium text-gray-500 dark:text-gray-400">翻译结果</span>
        </div>
        <div class="p-4 bg-purple-50 dark:bg-gray-700 rounded-lg border-2 border-purple-200 dark:border-purple-600">
          <p class="text-xl md:text-2xl font-bold text-purple-900 dark:text-purple-100">
            {{ result }}
          </p>
        </div>
        <div class="mt-4 flex gap-3">
          <button
            @click="copyResult"
            class="flex-1 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
            </svg>
            复制
          </button>
          <button
            @click="clearAll"
            class="flex-1 py-2 bg-red-100 dark:bg-red-900 hover:bg-red-200 dark:hover:bg-red-800 text-red-700 dark:text-red-300 font-medium rounded-lg transition-colors"
          >
            清除
          </button>
        </div>
      </div>

      <!-- 示例提示 -->
      <div v-if="!result" class="mt-8 bg-blue-50 dark:bg-gray-800 rounded-lg p-6 border border-blue-200 dark:border-gray-700">
        <h3 class="font-semibold text-blue-900 dark:text-blue-100 mb-3">试试这些例子：</h3>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="example in examples"
            :key="example"
            @click="inputText = example"
            class="px-3 py-1.5 bg-white dark:bg-gray-700 text-blue-700 dark:text-blue-300 text-sm rounded-full border border-blue-300 dark:border-gray-600 hover:bg-blue-100 dark:hover:bg-gray-600 transition-colors"
          >
            {{ example }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'

const API_URL = 'http://localhost:3000/api'

const inputText = ref('')
const result = ref('')
const isLoading = ref(false)
const selectedMode = ref('chinese')

const modes = [
  { value: 'chinese', label: '中文 → 中式英语' },
  { value: 'english', label: '英语对话 → 中式英语' }
]

const examples = [
  '天天向上',
  '人山人海',
  '你吃了吗？',
  'Long time no see!',
  'What\'s up?'
]

const translate = async () => {
  if (!inputText.value.trim()) return

  isLoading.value = true
  result.value = ''

  try {
    const response = await axios.post(`${API_URL}/translate`, {
      text: inputText.value,
      mode: selectedMode.value
    })

    if (response.data.success) {
      result.value = response.data.translation
    } else {
      alert('翻译失败: ' + response.data.error)
    }
  } catch (error: any) {
    console.error('Translation error:', error)
    alert('翻译出错，请确保后端服务已启动: ' + (error.response?.data?.error || error.message))
  } finally {
    isLoading.value = false
  }
}

const copyResult = async () => {
  try {
    await navigator.clipboard.writeText(result.value)
    alert('已复制到剪贴板！')
  } catch (err) {
    alert('复制失败')
  }
}

const clearAll = () => {
  inputText.value = ''
  result.value = ''
}
</script>

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type BuiltinAiProvider = 'zhipu' | 'wenxin' | 'tongyi'
export type AiProvider = BuiltinAiProvider | 'custom'

export interface AiProviderConfig {
  name: string
  provider: AiProvider
  models: string[]
  defaultModel: string
  apiEndpoint: string
}

/** 单条保存的配置 */
export interface SavedAiConfig {
  id: string
  name: string
  provider: AiProvider
  model: string
  apiKey: string
  apiUrl: string
}

export const AI_PROVIDERS: Record<AiProvider, AiProviderConfig> = {
  zhipu: {
    name: '智谱AI',
    provider: 'zhipu',
    models: ['glm-4-flash', 'glm-4-air', 'glm-4-plus', 'glm-4'],
    defaultModel: 'glm-4-flash',
    apiEndpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
  },
  wenxin: {
    name: '百度文心',
    provider: 'wenxin',
    models: ['ernie-bot', 'ernie-bot-turbo', 'ernie-bot-4'],
    defaultModel: 'ernie-bot',
    apiEndpoint: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions',
  },
  tongyi: {
    name: '通义千问',
    provider: 'tongyi',
    models: ['qwen-turbo', 'qwen-plus', 'qwen-max'],
    defaultModel: 'qwen-turbo',
    apiEndpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
  },
  custom: {
    name: '自定义',
    provider: 'custom',
    models: [],
    defaultModel: '',
    apiEndpoint: '',
  },
}

function checkConfigured(model: string, apiKey: string, apiUrl: string) {
  return model.trim().length > 0 && apiKey.trim().length > 0 && apiUrl.trim().length > 0
}

interface AiConfigState {
  provider: AiProvider
  model: string
  apiKey: string
  apiUrl: string
  isConfigured: boolean
  savedConfigs: SavedAiConfig[]
  activeConfigId: string | null
  setProvider: (provider: AiProvider) => void
  setModel: (model: string) => void
  setApiKey: (apiKey: string) => void
  setApiUrl: (apiUrl: string) => void
  getAvailableModels: () => string[]
  getConfig: () => { provider: AiProvider; model: string; apiKey: string; apiUrl: string }
  saveCurrentConfig: (name: string) => SavedAiConfig
  deleteSavedConfig: (id: string) => void
  activateConfig: (id: string) => void
  getActiveConfigName: () => string
}

export const useAiConfigStore = create<AiConfigState>()(
  persist(
    (set, get) => ({
      provider: 'zhipu',
      model: AI_PROVIDERS.zhipu.defaultModel,
      apiKey: '',
      apiUrl: AI_PROVIDERS.zhipu.apiEndpoint,
      isConfigured: false,
      savedConfigs: [],
      activeConfigId: null,

      setProvider: (provider: AiProvider) => {
        const config = AI_PROVIDERS[provider]
        const nextModel = config.defaultModel
        const nextApiUrl = config.apiEndpoint
        const currentKey = get().apiKey
        set({
          provider,
          model: nextModel,
          apiUrl: nextApiUrl,
          isConfigured: checkConfigured(nextModel, currentKey, nextApiUrl),
        })
      },

      setModel: (model: string) => {
        const state = get()
        set({ model, isConfigured: checkConfigured(model, state.apiKey, state.apiUrl) })
      },

      setApiKey: (apiKey: string) => {
        const state = get()
        set({ apiKey, isConfigured: checkConfigured(state.model, apiKey, state.apiUrl) })
      },

      setApiUrl: (apiUrl: string) => {
        const state = get()
        set({ apiUrl, isConfigured: checkConfigured(state.model, state.apiKey, apiUrl) })
      },

      getAvailableModels: () => AI_PROVIDERS[get().provider].models,

      getConfig: () => {
        const state = get()
        return {
          provider: state.provider,
          model: state.model,
          apiKey: state.apiKey,
          apiUrl: state.apiUrl,
        }
      },

      saveCurrentConfig: (name: string) => {
        const state = get()
        const id = `cfg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
        const newConfig: SavedAiConfig = {
          id,
          name: name.trim() || AI_PROVIDERS[state.provider].name,
          provider: state.provider,
          model: state.model,
          apiKey: state.apiKey,
          apiUrl: state.apiUrl,
        }
        set({
          savedConfigs: [...state.savedConfigs, newConfig],
          activeConfigId: id,
        })
        return newConfig
      },

      deleteSavedConfig: (id: string) => {
        const state = get()
        const updated = state.savedConfigs.filter((c) => c.id !== id)
        const nextActive = state.activeConfigId === id
          ? (updated.length > 0 ? updated[0].id : null)
          : state.activeConfigId
        if (nextActive) {
          const active = updated.find((c) => c.id === nextActive)
          if (active) {
            set({
              savedConfigs: updated,
              activeConfigId: nextActive,
              provider: active.provider,
              model: active.model,
              apiKey: active.apiKey,
              apiUrl: active.apiUrl,
              isConfigured: checkConfigured(active.model, active.apiKey, active.apiUrl),
            })
            return
          }
        }
        set({ savedConfigs: updated, activeConfigId: nextActive })
      },

      activateConfig: (id: string) => {
        const state = get()
        const config = state.savedConfigs.find((c) => c.id === id)
        if (!config) return
        set({
          activeConfigId: id,
          provider: config.provider,
          model: config.model,
          apiKey: config.apiKey,
          apiUrl: config.apiUrl,
          isConfigured: checkConfigured(config.model, config.apiKey, config.apiUrl),
        })
      },

      getActiveConfigName: () => {
        const state = get()
        if (!state.activeConfigId) return AI_PROVIDERS[state.provider].name
        const config = state.savedConfigs.find((c) => c.id === state.activeConfigId)
        return config ? config.name : AI_PROVIDERS[state.provider].name
      },
    }),
    {
      name: 'ai-config-storage',
      partialize: (state) => ({
        provider: state.provider,
        model: state.model,
        apiKey: state.apiKey,
        apiUrl: state.apiUrl,
        isConfigured: state.isConfigured,
        savedConfigs: state.savedConfigs,
        activeConfigId: state.activeConfigId,
      }),
    },
  ),
)

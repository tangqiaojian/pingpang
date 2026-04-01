import { useState } from 'react'
import { CheckCircle2, ExternalLink, Eye, EyeOff, Settings, X, Trash2, Save } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { AI_PROVIDERS, useAiConfigStore, type AiProvider, type SavedAiConfig } from '@/store/aiConfigStore'

interface AiSettingsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function AiSettingsPanel({ isOpen, onClose }: AiSettingsPanelProps) {
  const {
    provider,
    model,
    apiKey,
    apiUrl,
    isConfigured,
    savedConfigs,
    activeConfigId,
    setProvider,
    setModel,
    setApiKey,
    setApiUrl,
    getAvailableModels,
    saveCurrentConfig,
    deleteSavedConfig,
    activateConfig,
  } = useAiConfigStore()

  const [showKey, setShowKey] = useState(false)
  const [configName, setConfigName] = useState('')
  const [saved, setSaved] = useState(false)

  const handleProviderChange = (nextProvider: AiProvider) => {
    const config = AI_PROVIDERS[nextProvider]
    setProvider(nextProvider)
    if (config.defaultModel) {
      setModel(config.defaultModel)
    }
    setApiUrl(config.apiEndpoint)
  }

  const handleSave = () => {
    const trimmedModel = model.trim()
    const trimmedKey = apiKey.trim()
    const trimmedUrl = apiUrl.trim()
    setModel(trimmedModel)
    setApiKey(trimmedKey)
    setApiUrl(trimmedUrl)
    saveCurrentConfig(configName)
    setSaved(true)
    setTimeout(() => {
      setSaved(false)
      onClose()
    }, 800)
  }

  const handleActivateConfig = (config: SavedAiConfig) => {
    activateConfig(config.id)
  }

  const handleDeleteConfig = (id: string) => {
    deleteSavedConfig(id)
  }

  if (!isOpen) return null

  const availableModels = getAvailableModels()
  const providerConfig = AI_PROVIDERS[provider]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <Card hover={false} className="mx-4 w-full max-w-2xl max-h-[85vh] overflow-y-auto">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings size={20} className="text-accent-primary" />
              <h2 className="text-lg font-bold">AI 服务配置</h2>
            </div>
            <button
              onClick={onClose}
              className="text-text-secondary transition-colors hover:text-text-primary"
            >
              <X size={20} />
            </button>
          </div>

          {savedConfigs.length > 0 && (
            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-text-primary">已保存的配置</label>
              <div className="space-y-2">
                {savedConfigs.map((config) => (
                  <div
                    key={config.id}
                    onClick={() => handleActivateConfig(config)}
                    className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all duration-200 ${
                      activeConfigId === config.id
                        ? 'border-accent-primary bg-accent-primary/10'
                        : 'border-border bg-bg-primary hover:border-accent-primary/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {activeConfigId === config.id && (
                        <CheckCircle2 size={14} className="text-accent-primary" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-text-primary">{config.name}</p>
                        <p className="text-xs text-text-muted">
                          {AI_PROVIDERS[config.provider].name} · {config.model}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteConfig(config.id)
                      }}
                      className="p-1 text-text-muted hover:text-live transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-text-primary">Provider</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Object.values(AI_PROVIDERS).map((config) => (
                <button
                  key={config.provider}
                  onClick={() => handleProviderChange(config.provider)}
                  className={`rounded-xl border p-3 text-center transition-all duration-200 ${
                    provider === config.provider
                      ? 'border-accent-primary bg-accent-primary/10'
                      : 'border-border bg-bg-primary hover:border-accent-primary/50'
                  }`}
                >
                  <p className="text-sm font-medium text-text-primary">{config.name}</p>
                  {provider === config.provider && (
                    <CheckCircle2 size={14} className="mx-auto mt-1 text-accent-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-text-primary">Model</label>
            <input
              list="ai-model-options"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              placeholder="glm-4-flash / qwen-plus / custom-model"
              className="w-full rounded-xl border border-border bg-bg-input px-4 py-2.5 text-sm text-text-primary outline-none transition-colors focus:border-accent-primary"
            />
            <datalist id="ai-model-options">
              {availableModels.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-text-primary">API URL</label>
            <input
              type="url"
              value={apiUrl}
              onChange={(event) => setApiUrl(event.target.value)}
              placeholder="https://example.com/v1/chat/completions"
              className="w-full rounded-xl border border-border bg-bg-input px-4 py-2.5 text-sm text-text-primary outline-none transition-colors focus:border-accent-primary"
            />
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-text-primary">API Key</label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder={`输入 ${providerConfig.name} API Key`}
                className="w-full rounded-xl border border-border bg-bg-input px-4 py-2.5 pr-20 text-sm text-text-primary outline-none transition-colors focus:border-accent-primary"
              />
              <button
                onClick={() => setShowKey((value) => !value)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-text-secondary hover:text-text-primary"
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="mt-2 flex items-center gap-1">
              <a
                href={apiUrl || 'https://open.bigmodel.cn/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-accent-secondary hover:underline"
              >
                打开当前服务地址 <ExternalLink size={10} />
              </a>
            </div>
          </div>

          <div className="mb-5">
            <label className="mb-2 block text-sm font-medium text-text-primary">配置名称</label>
            <input
              type="text"
              value={configName}
              onChange={(e) => setConfigName(e.target.value)}
              placeholder="给这个配置起个名字，例如：我的智谱GLM-4"
              className="w-full rounded-xl border border-border bg-bg-input px-4 py-2.5 text-sm text-text-primary outline-none transition-colors focus:border-accent-primary"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              {isConfigured ? (
                <Badge variant="success">已配置</Badge>
              ) : (
                <Badge variant="warning">未配置</Badge>
              )}
              <span className="text-xs text-text-muted">
                {providerConfig.name} / {model || 'N/A'}
              </span>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={onClose}>
                取消
              </Button>
              <Button size="sm" onClick={handleSave} disabled={!model.trim() || !apiKey.trim()}>
                {saved ? (
                  <>
                    <CheckCircle2 size={14} /> 已保存
                  </>
                ) : (
                  <>
                    <Save size={14} /> 保存配置
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

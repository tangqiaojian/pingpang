import { useEffect, useRef, useState } from 'react'
import {
  Sparkles,
  Search,
  Wand2,
  ImageIcon,
  FileText,
  Send,
  ArrowRight,
  CheckCircle2,
  Copy,
  Settings,
  Loader2,
  User,
  Bot,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { aiSuggestions } from '@/data/mock'
import { AiSettingsPanel } from '@/components/ai/AiSettingsPanel'
import { useAiConfigStore } from '@/store/aiConfigStore'
import { sendAiChat, type AiChatMessage } from '@/api/ai'
import { cn } from '@/utils/cn'

type Step = 'prompt' | 'suggestions' | 'generate' | 'preview'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

function formatPublishedDate(value: string | null | undefined) {
  return value?.split('T')[0] ?? ''
}

export function AIAssistantPage() {
  const [step, setStep] = useState<Step>('prompt')
  const [prompt, setPrompt] = useState('')
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null)
  const [, setGeneratedContent] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [chatError, setChatError] = useState('')
  const chatEndRef = useRef<HTMLDivElement>(null)
  const chatMessagesRef = useRef<ChatMessage[]>([])

  const { isConfigured, getConfig, getActiveConfigName } = useAiConfigStore()

  useEffect(() => {
    chatMessagesRef.current = chatMessages
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleSearch = () => {
    if (prompt.trim()) {
      setStep('suggestions')
    }
  }

  const handleSelectSuggestion = (id: string) => {
    setSelectedSuggestion(id)
    setStep('generate')
  }

  const handleGenerate = () => {
    setGeneratedContent(true)
    setStep('preview')
  }

  const reset = () => {
    setStep('prompt')
    setPrompt('')
    setSelectedSuggestion(null)
    setGeneratedContent(false)
  }

  const handleSendChat = async () => {
    const message = chatInput.trim()
    if (!message || isChatLoading) return

    if (!isConfigured) {
      setShowSettings(true)
      return
    }

    const userMsg: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: Date.now(),
    }
    const optimisticMessages = [...chatMessagesRef.current, userMsg]
    chatMessagesRef.current = optimisticMessages
    setChatMessages(optimisticMessages)
    setChatInput('')
    setChatError('')
    setIsChatLoading(true)

    try {
      const config = getConfig()
      const history: AiChatMessage[] = optimisticMessages.map((chatMessage) => ({
        role: chatMessage.role,
        content: chatMessage.content,
      }))

      const response = await sendAiChat({
        message,
        provider: config.provider,
        model: config.model,
        apiKey: config.apiKey,
        apiUrl: config.apiUrl,
        history,
      })

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: response.content,
        timestamp: Date.now(),
      }

      const nextMessages = [...chatMessagesRef.current, assistantMsg]
      chatMessagesRef.current = nextMessages
      setChatMessages(nextMessages)
    } catch {
      chatMessagesRef.current = chatMessagesRef.current.filter(
        (chatMessage) => !(chatMessage.timestamp === userMsg.timestamp && chatMessage.role === 'user'),
      )
      setChatMessages(chatMessagesRef.current)
      setChatError('AI 服务请求失败，请检查配置后重试')
    } finally {
      setIsChatLoading(false)
    }
  }

  const selected = aiSuggestions.find((suggestion) => suggestion.id === selectedSuggestion)

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-gradient-from to-accent-gradient-to">
          <Sparkles size={28} className="text-white" />
        </div>
        <div className="flex items-center justify-center gap-3">
          <h1 className="mb-2 text-2xl font-bold">AI创作助手</h1>
          <button
            onClick={() => setShowSettings(true)}
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              isConfigured ? 'border-success/30 bg-success/15 text-success' : 'border-warning/30 bg-warning/15 text-warning',
            )}
          >
            <Settings size={12} />
            {isConfigured ? `${getActiveConfigName()} 已连接` : '未配置'}
          </button>
        </div>
        <p className="text-sm text-text-secondary">输入主题，AI 帮你搜集素材、生成内容并辅助发布。</p>
      </div>

      <Card hover={false} className="mb-8">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="flex items-center gap-2">
            <Bot size={16} className="text-accent-primary" />
            <span className="text-sm font-medium">AI 对话</span>
            {isConfigured && (
              <Badge variant="accent" className="ml-1">
                {getActiveConfigName()}
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>
            <Settings size={14} /> 配置
          </Button>
        </div>

        <div className="max-h-96 space-y-4 overflow-y-auto p-5">
          {chatMessages.length === 0 && (
            <div className="py-8 text-center">
              <Bot size={32} className="mx-auto mb-3 text-text-muted" />
              <p className="text-sm text-text-secondary">向 AI 助手提问任何乒乓球相关的问题</p>
              <p className="mt-1 text-xs text-text-muted">例如：“帮我写一篇关于孙颖莎夺冠的报道”</p>
            </div>
          )}

          {chatMessages.map((msg, index) => (
            <div key={`${msg.timestamp}-${index}`} className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              {msg.role === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-primary/15">
                  <Bot size={16} className="text-accent-primary" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm',
                  msg.role === 'user'
                    ? 'bg-accent-primary text-white'
                    : 'border border-border bg-bg-primary text-text-primary',
                )}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              </div>
              {msg.role === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg-card">
                  <User size={16} className="text-text-secondary" />
                </div>
              )}
            </div>
          ))}

          {isChatLoading && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-primary/15">
                <Bot size={16} className="text-accent-primary" />
              </div>
              <div className="rounded-2xl border border-border bg-bg-primary px-4 py-2.5 text-sm text-text-secondary">
                <Loader2 size={14} className="animate-spin" /> 正在思考...
              </div>
            </div>
          )}

          {chatError && <div className="text-center text-sm text-red-400">{chatError}</div>}

          <div ref={chatEndRef} />
        </div>

        <div className="border-t border-border px-5 py-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && !event.shiftKey && void handleSendChat()}
              placeholder={isConfigured ? '输入你的问题...' : '请先配置 AI 服务...'}
              className="flex-1 rounded-xl border border-border bg-bg-input px-4 py-2.5 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent-primary"
            />
            <Button onClick={() => void handleSendChat()} disabled={isChatLoading || !chatInput.trim()} size="sm">
              <Send size={14} />
            </Button>
          </div>
        </div>
      </Card>

      <div className="mb-8 flex items-center justify-center gap-2">
        {(['prompt', 'suggestions', 'generate', 'preview'] as Step[]).map((currentStep, index) => {
          const labels = ['输入主题', '选择素材', 'AI生成', '预览发布']
          const stepOrder = ['prompt', 'suggestions', 'generate', 'preview'].indexOf(step)
          const isActive = currentStep === step
          const isDone = index < stepOrder
          return (
            <div key={currentStep} className="flex items-center gap-2">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors',
                  isActive ? 'bg-accent-primary text-white' : isDone ? 'bg-success text-white' : 'bg-bg-card text-text-muted',
                )}
              >
                {isDone ? <CheckCircle2 size={16} /> : index + 1}
              </div>
              <span className={cn('hidden text-xs sm:block', isActive ? 'font-medium text-text-primary' : 'text-text-muted')}>
                {labels[index]}
              </span>
              {index < 3 && <ArrowRight size={14} className="mx-1 text-text-muted" />}
            </div>
          )
        })}
      </div>

      {step === 'prompt' && (
        <Card hover={false} className="p-8">
          <CardContent>
            <h2 className="mb-4 text-lg font-bold">你想写什么内容？</h2>
            <p className="mb-6 text-sm text-text-secondary">输入一个主题或关键词，AI 将帮你搜索热门素材。</p>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  placeholder="例如：孙颖莎、WTT冠军赛、反手技术..."
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                  className="w-full rounded-xl border border-border bg-bg-input py-3 pl-9 pr-4 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent-primary"
                />
              </div>
              <Button onClick={handleSearch}>
                <Wand2 size={16} /> 获取素材
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="mr-2 text-xs text-text-muted">热门主题：</span>
              {['孙颖莎夺冠', 'WTT冠军赛', '马龙退役', '世乒赛备战', '反手拧拉教学'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setPrompt(tag)}
                  className="rounded-full border border-border bg-bg-card px-3 py-1 text-xs text-text-secondary transition-colors hover:border-accent-primary hover:text-accent-primary"
                >
                  {tag}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'suggestions' && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">搜索结果 “{prompt}”</h2>
            <Button variant="ghost" size="sm" onClick={reset}>
              重新搜索
            </Button>
          </div>
          <div className="space-y-4">
            {aiSuggestions.map((suggestion) => (
              <Card key={suggestion.id} className="cursor-pointer" onClick={() => handleSelectSuggestion(suggestion.id)}>
                <CardContent>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="mb-2 font-bold">{suggestion.title}</h3>
                      <p className="mb-3 text-sm text-text-secondary">{suggestion.summary}</p>
                      <div className="flex items-center gap-3 text-xs text-text-muted">
                        <span className="flex items-center gap-1">
                          <FileText size={12} /> {suggestion.source}
                        </span>
                        <span>{formatPublishedDate(suggestion.publishedAt)}</span>
                      </div>
                    </div>
                    <ArrowRight size={16} className="mt-1 shrink-0 text-text-muted" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {step === 'generate' && selected && (
        <Card hover={false} className="p-8">
          <CardContent>
            <h2 className="mb-2 text-lg font-bold">已选素材</h2>
            <p className="mb-6 text-sm text-text-secondary">{selected.title}</p>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
                  <Wand2 size={16} className="text-accent-primary" /> AI改写
                </h3>
                <textarea
                  defaultValue={`基于《${selected.title}》的内容，AI 将自动生成改写文章...`}
                  className="w-full resize-none rounded-xl border border-border bg-bg-input p-4 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-accent-primary"
                  rows={6}
                />
                <Button size="sm" className="mt-3">
                  <Wand2 size={14} /> 开始改写
                </Button>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
                  <ImageIcon size={16} className="text-accent-primary" /> AI配图
                </h3>
                <div className="rounded-xl border-2 border-dashed border-border p-8 text-center">
                  <ImageIcon size={32} className="mx-auto mb-2 text-text-muted" />
                  <p className="text-sm text-text-muted">AI 将根据文章内容生成配图</p>
                  <Button size="sm" variant="outline" className="mt-3">
                    <ImageIcon size={14} /> 生成配图
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button onClick={handleGenerate}>
                <Send size={16} /> 预览并发布
              </Button>
              <Button variant="ghost" onClick={reset}>
                取消
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'preview' && selected && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">预览文章</h2>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={reset}>
                <Copy size={14} /> 返回编辑
              </Button>
              <Button size="sm">
                <Send size={14} /> 确认发布
              </Button>
            </div>
          </div>
          <Card hover={false}>
            <div className="aspect-video w-full overflow-hidden rounded-t-2xl">
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-gradient-from/30 to-accent-gradient-to/10">
                <ImageIcon size={48} className="text-white/30" />
              </div>
            </div>
            <CardContent className="p-6">
              <Badge variant="accent" className="mb-3">
                AI生成
              </Badge>
              <h1 className="mb-4 text-xl font-bold">{selected.title}</h1>
              <div className="prose prose-invert max-w-none">
                <p className="leading-relaxed text-text-secondary">{selected.summary}</p>
                <p className="mt-3 leading-relaxed text-text-secondary">
                  AI 将基于原始素材进行深度改写，加入独到的分析和观点，生成一篇完整的原创文章。文章将自动匹配相关标签和分类，并附带 AI 生成的精美配图。
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {['乒乓球', 'WTT', '中国乒乓球队', 'AI创作'].map((tag) => (
                  <span key={tag} className="rounded-full border border-border bg-bg-primary px-3 py-1 text-xs text-text-secondary">
                    #{tag}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <AiSettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  )
}

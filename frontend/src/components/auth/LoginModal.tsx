import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/store/authStore'
import { useLocaleStore } from '@/store/localeStore'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  onSwitchToRegister?: () => void
}

const copy = {
  zh: {
    title: '登录',
    username: '用户名',
    usernamePlaceholder: '请输入用户名',
    password: '密码',
    passwordPlaceholder: '请输入密码',
    submit: '登录',
    submitting: '登录中...',
    needAccount: '还没有账号？',
    register: '去注册',
    guestHint: '不登录也可继续浏览',
    guest: '游客继续',
    required: '请输入用户名和密码。',
    failed: '登录失败。',
  },
  en: {
    title: 'Sign In',
    username: 'Username',
    usernamePlaceholder: 'Enter your username',
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    submit: 'Sign In',
    submitting: 'Signing in...',
    needAccount: 'Need an account?',
    register: 'Register',
    guestHint: 'Continue browsing without signing in',
    guest: 'Continue as Guest',
    required: 'Please enter both username and password.',
    failed: 'Login failed.',
  },
} as const

export function LoginModal({ isOpen, onClose, onSwitchToRegister }: LoginModalProps) {
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuthStore()
  const { locale } = useLocaleStore()
  const navigate = useNavigate()
  const text = copy[locale]

  useEffect(() => {
    if (isOpen) {
      setFormData({ username: '', password: '' })
      setShowPassword(false)
      setError('')
    }
  }, [isOpen])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!formData.username.trim() || !formData.password) {
      setError(text.required)
      return
    }

    setIsLoading(true)
    try {
      await login(formData.username.trim(), formData.password)
      onClose()
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : text.failed)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">{text.title}</h2>
            <button
              onClick={onClose}
              className="text-text-secondary transition-colors hover:text-text-primary"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">{text.username}</label>
              <Input
                type="text"
                placeholder={text.usernamePlaceholder}
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{text.password}</label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={text.passwordPlaceholder}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted transition-colors hover:text-text-primary"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? text.submitting : text.submit}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-text-secondary">
              {text.needAccount}
              <button
                onClick={onSwitchToRegister}
                className="ml-1 text-accent-primary hover:underline"
              >
                {text.register}
              </button>
            </p>
          </div>

          <div className="mt-6 border-t border-border pt-6">
            <div className="mb-3 text-center text-sm text-text-secondary">
              {text.guestHint}
            </div>
            <Button variant="secondary" className="w-full" onClick={onClose}>
              {text.guest}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

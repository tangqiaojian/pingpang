import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/store/authStore'
import { useLocaleStore } from '@/store/localeStore'

interface RegisterModalProps {
  isOpen: boolean
  onClose: () => void
  onSwitchToLogin?: () => void
}

const copy = {
  zh: {
    title: '注册',
    username: '用户名',
    usernamePlaceholder: '3-50 个字符',
    email: '邮箱',
    emailPlaceholder: '请输入邮箱',
    nickname: '昵称',
    nicknamePlaceholder: '展示昵称',
    password: '密码',
    passwordPlaceholder: '至少 6 位',
    confirmPassword: '确认密码',
    confirmPasswordPlaceholder: '再次输入密码',
    submit: '注册',
    submitting: '注册中...',
    hasAccount: '已有账号？',
    signIn: '去登录',
    required: '请填写所有必填项。',
    shortPassword: '密码至少需要 6 位。',
    mismatch: '两次输入的密码不一致。',
    failed: '注册失败。',
  },
  en: {
    title: 'Sign Up',
    username: 'Username',
    usernamePlaceholder: '3-50 characters',
    email: 'Email',
    emailPlaceholder: 'name@example.com',
    nickname: 'Nickname',
    nicknamePlaceholder: 'Display name',
    password: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: 'Re-enter your password',
    submit: 'Create Account',
    submitting: 'Creating account...',
    hasAccount: 'Already have an account?',
    signIn: 'Sign in',
    required: 'Please fill out all required fields.',
    shortPassword: 'Password must be at least 6 characters long.',
    mismatch: 'Passwords do not match.',
    failed: 'Registration failed.',
  },
} as const

export function RegisterModal({ isOpen, onClose, onSwitchToLogin }: RegisterModalProps) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    nickname: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { register } = useAuthStore()
  const { locale } = useLocaleStore()
  const navigate = useNavigate()
  const text = copy[locale]

  useEffect(() => {
    if (isOpen) {
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        nickname: '',
      })
      setShowPassword(false)
      setShowConfirmPassword(false)
      setError('')
    }
  }, [isOpen])

  const validateForm = () => {
    if (!formData.username.trim() || !formData.email.trim() || !formData.password || !formData.nickname.trim()) {
      setError(text.required)
      return false
    }
    if (formData.password.length < 6) {
      setError(text.shortPassword)
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError(text.mismatch)
      return false
    }
    return true
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)
    try {
      await register(
        formData.username.trim(),
        formData.email.trim(),
        formData.password,
        formData.nickname.trim(),
      )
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
              <label className="text-sm font-medium">{text.email}</label>
              <Input
                type="email"
                placeholder={text.emailPlaceholder}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">{text.nickname}</label>
              <Input
                type="text"
                placeholder={text.nicknamePlaceholder}
                value={formData.nickname}
                onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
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

            <div className="space-y-2">
              <label className="text-sm font-medium">{text.confirmPassword}</label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder={text.confirmPasswordPlaceholder}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted transition-colors hover:text-text-primary"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? text.submitting : text.submit}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-text-secondary">
              {text.hasAccount}
              <button
                onClick={onSwitchToLogin}
                className="ml-1 text-accent-primary hover:underline"
              >
                {text.signIn}
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

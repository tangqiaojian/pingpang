import axios from 'axios'

let unauthorizedHandler: (() => void) | null = null

const client = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem('token', token)
    client.defaults.headers.common.Authorization = `Bearer ${token}`
    return
  }

  localStorage.removeItem('token')
  delete client.defaults.headers.common.Authorization
}

export function syncAuthTokenFromStorage() {
  const token = localStorage.getItem('token')
  setAuthToken(token)
  return token
}

export function registerUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

function handleUnauthorized() {
  setAuthToken(null)
  unauthorizedHandler?.()
}

client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

client.interceptors.response.use(
  (response) => {
    const payload = response.data as { code?: number; message?: string } | undefined
    if (payload && typeof payload.code === 'number' && payload.code !== 200) {
      if (payload.code === 401) {
        handleUnauthorized()
      }
      return Promise.reject(new Error(payload.message || 'Request failed'))
    }
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      handleUnauthorized()
    }
    const message = error.response?.data?.message ?? error.message ?? 'Unknown error'
    return Promise.reject(new Error(message))
  },
)

export interface ApiResult<T> {
  code: number
  message: string
  data: T
  timestamp: number
}

export interface PaginationInfo {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface PageData<T> {
  items: T[]
  pagination: PaginationInfo
}

export const axiosInstance = client

export default client

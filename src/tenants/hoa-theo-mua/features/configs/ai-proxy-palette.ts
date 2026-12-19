import { safeJsonParse } from './palette-shared'
import type { AiSessionCookie, ImportAiSessionCookiesBody } from './types'

export const AI_PROXY_GROUP = 'ai_proxy'

export const AI_PROXY_MODELS_KEY = 'ai_proxy.models'
export const AI_PROXY_FINGERPRINT_KEY = 'ai_proxy.fingerprint'
export const AI_PROXY_BEHAVIOR_KEY = 'ai_proxy.behavior'
export const AI_PROXY_COOKIES_KEY = 'ai_proxy.cookies'

export const isAiProxyModelsKey = (key: string | null | undefined): boolean => key === AI_PROXY_MODELS_KEY
export const isAiProxyFingerprintKey = (key: string | null | undefined): boolean => key === AI_PROXY_FINGERPRINT_KEY
export const isAiProxyBehaviorKey = (key: string | null | undefined): boolean => key === AI_PROXY_BEHAVIOR_KEY
export const isAiProxyCookiesKey = (key: string | null | undefined): boolean => key === AI_PROXY_COOKIES_KEY

type JsonRecord = Record<string, unknown>

const asRecord = (raw: unknown): JsonRecord | undefined => {
  const parsed = typeof raw === 'string' ? safeJsonParse(raw) : raw

  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as JsonRecord) : undefined
}

/**
 * Payload của record `ai_proxy.*`. Record thật lưu dạng ConfigDefinition, payload nằm trong `value.value`
 * dưới dạng chuỗi JSON (`"{\"deleteConversation\":true}"`); vẫn đọc được khi payload là object hoặc khi
 * được ghi thẳng ở tầng ngoài, và trả object rỗng nếu không bóc được.
 */
export const readAiProxyPayload = (definition: unknown): JsonRecord => {
  const outer = asRecord(definition)

  if (!outer) return {}

  return asRecord(outer.value) ?? outer
}

export const readAiProxyString = (payload: JsonRecord, field: string): string | undefined => {
  const raw = payload[field]

  return typeof raw === 'string' && raw.trim() ? raw.trim() : undefined
}

/** BE mặc định `true` khi thiếu hoặc sai kiểu, nên hiển thị cùng giá trị mà proxy sẽ dùng. */
export const readDeleteConversation = (payload: JsonRecord): boolean => {
  return typeof payload.deleteConversation === 'boolean' ? payload.deleteConversation : true
}

/**
 * Body `value` để ghi payload mới, giữ nguyên cách lưu đang có: chuỗi JSON hoặc object trong `value.value`,
 * hoặc payload ghi thẳng ở tầng ngoài khi record không bọc ConfigDefinition.
 */
export const writeAiProxyDefinition = (definition: unknown, payload: JsonRecord, group: string): JsonRecord => {
  const outer = asRecord(definition) ?? {}

  if (typeof outer.inputType === 'string') {
    const keepsObject = Boolean(outer.value) && typeof outer.value === 'object'

    return { ...outer, group, value: keepsObject ? payload : JSON.stringify(payload) }
  }

  return { ...outer, ...payload }
}

const toCookie = (name: unknown, value: unknown): AiSessionCookie | undefined => {
  if (typeof name !== 'string' || typeof value !== 'string') return undefined

  const trimmedName = name.trim()
  const trimmedValue = value.trim()

  return trimmedName && trimmedValue ? { name: trimmedName, value: trimmedValue } : undefined
}

const compactCookies = (items: Array<AiSessionCookie | undefined>): AiSessionCookie[] =>
  items.filter((item): item is AiSessionCookie => item !== undefined)

/**
 * Giá trị `ai_proxy.cookies` thành body của API import cookie. Nhận cùng các dạng mà BE chấp nhận: chuỗi
 * header `a=b; c=d`, mảng cookie xuất từ J2Team, `{ cookies: [...] }`, hoặc object phẳng `{ tên: giá trị }`.
 * Không bóc được cookie nào thì trả mảng rỗng để BE từ chối bằng lỗi 400 thay vì FE lặng lẽ bỏ qua.
 */
export const parseAiProxyCookies = (raw: unknown): ImportAiSessionCookiesBody => {
  const text = typeof raw === 'string' ? raw.trim() : ''

  if (text.startsWith('[') || text.startsWith('{')) {
    const parsed = safeJsonParse(text)
    const list = Array.isArray(parsed) ? parsed : asRecord(parsed)?.cookies

    if (Array.isArray(list)) {
      return { cookies: compactCookies(list.map((item) => toCookie(asRecord(item)?.name, asRecord(item)?.value))) }
    }

    const flat = asRecord(parsed)

    if (flat) {
      return { cookies: compactCookies(Object.entries(flat).map(([name, value]) => toCookie(name, value))) }
    }
  }

  return {
    cookies: compactCookies(
      text.split(';').map((pair) => {
        const separator = pair.indexOf('=')

        return separator > 0 ? toCookie(pair.slice(0, separator), pair.slice(separator + 1)) : undefined
      })
    )
  }
}

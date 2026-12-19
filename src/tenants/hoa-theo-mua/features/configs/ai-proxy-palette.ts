import { safeJsonParse } from './palette-shared'

export const AI_PROXY_GROUP = 'ai_proxy'

export const AI_PROXY_MODELS_KEY = 'ai_proxy.models'
export const AI_PROXY_FINGERPRINT_KEY = 'ai_proxy.fingerprint'
export const AI_PROXY_BEHAVIOR_KEY = 'ai_proxy.behavior'

export const isAiProxyModelsKey = (key: string | null | undefined): boolean => key === AI_PROXY_MODELS_KEY
export const isAiProxyFingerprintKey = (key: string | null | undefined): boolean => key === AI_PROXY_FINGERPRINT_KEY
export const isAiProxyBehaviorKey = (key: string | null | undefined): boolean => key === AI_PROXY_BEHAVIOR_KEY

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

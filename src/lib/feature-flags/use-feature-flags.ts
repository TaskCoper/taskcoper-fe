import { hoaTheoMuaConfig } from '@/tenants/hoa-theo-mua/config'
import type { FeatureKey, TenantConfig } from './types'

export function useTenantConfig(): TenantConfig {
  return hoaTheoMuaConfig
}

export function resolveFeatureCheck(config: TenantConfig, key: FeatureKey): boolean {
  return config.custom[key.slice('custom.'.length)] ?? false
}

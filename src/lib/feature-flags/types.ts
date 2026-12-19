export type TenantLocaleLoader = () => Promise<{ default: Record<string, unknown> }>

export type TenantConfig = {
  custom: Record<string, boolean>
  // Where users are sent after auth and when a guard blocks a route.
  // Must point to a path that the tenant has enabled - otherwise the
  // FeatureFlagGuardLayout loop detector kicks in.
  defaultLanding: string
  logoUrl: string
  // i18next namespace this tenant's strings register under. When set, the
  // tenant's locale bundle is layered on top of the base `translation` ns -
  // matching keys override the base, missing keys fall back to the base.
  i18nNamespace?: string
  // Per-language dynamic loaders. Each is a `() => import('./locales/<lng>.json')`
  // so Vite code-splits the bundle and only the tenant's user downloads it.
  locales?: Record<string, TenantLocaleLoader>
}

export type FeatureKey = `custom.${string}`

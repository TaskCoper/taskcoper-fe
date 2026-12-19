// Stop navigation if a disabled route points back to itself.
export function isRedirectLoop(currentPathname: string, target: string, source: string): boolean {
  if (currentPathname !== target) return false

  console.error(
    `[feature-flags] Redirect loop detected - ${source} would redirect to "${target}" ` +
      `which equals the current path. Fix the tenant config in src/tenants/hoa-theo-mua/config.ts ` +
      `(check defaultLanding / logoUrl point at a path inside an enabled, role-accessible module).`
  )

  return true
}

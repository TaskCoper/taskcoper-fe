import { NavQuickActions } from '@/components/sidebar/users/nav-quick-actions'
import { Sidebar, SidebarContent, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'
import { useTenantNavMain, useTenantNavQuickActions } from '@/lib/feature-flags'
import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { cn } from '@/shared/utils'
import * as React from 'react'
import { NavMain } from './nav-main'

export function WorkspaceNavigation() {
  const { t } = useTenantTranslation()
  const main = useTenantNavMain()
  const quickActions = useTenantNavQuickActions()

  return (
    <>
      <NavQuickActions items={quickActions.map((item) => ({ ...item, name: t(item.titleKey) }))} />
      <NavMain
        items={main.map((item) => ({
          ...item,
          title: t(item.titleKey),
          items: item.items.map((child) => ({ ...child, title: t(child.titleKey) }))
        }))}
      />
    </>
  )
}

export function UserWorkspaceSidebar({ className, ...props }: React.ComponentProps<typeof Sidebar>) {
  const sidebarClassName = cn('top-14 h-[calc(100svh-3.5rem)]', className)

  return (
    <Sidebar collapsible='icon' className={sidebarClassName} {...props}>
      <SidebarContent className='gap-1'>
        <WorkspaceNavigation />
        <div className='mt-auto px-2.5 pb-2'>
          <SidebarTrigger />
        </div>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}

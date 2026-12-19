import EnvironmentTag from '@/components/environment-tag'
import NavUser from '@/components/nav-user'
import { WorkspaceNavigation } from '@/components/sidebar/users/user-workspace-sidebar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { SidebarProvider } from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { useGetMe } from '@/features/auth/hooks/use-get-me'
import NotificationsPopover from '@/features/notifications/components/notifications-popover'
import { useGetUnreadCount } from '@/features/notifications/hooks/use-get-unread-count'
import { useGetOrg } from '@/hooks/use-get-org'
import { useTenantConfig } from '@/lib/feature-flags'
import { BellIcon, MenuIcon } from 'lucide-react'
import { getAvatarFallback } from '@/shared/utils'
import { Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router'
import logo from '/images/taskcoper.png'

export default function UserDefaultLayout() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [openNotificationsPopover, setOpenNotificationsPopover] = useState(false)

  const { me, isVerificationRequired, isGettingMe } = useGetMe()
  const { org } = useGetOrg({ orgId: me?.organizationId })
  const tenantConfig = useTenantConfig()

  const { unreadCount, isLoadingUnreadCount } = useGetUnreadCount({
    enabled: !!me && !isVerificationRequired
  })

  return (
    <div className='flex h-screen w-full flex-col overflow-hidden'>
      <header className='flex h-14 items-center gap-3 px-4 border-b shrink-0 bg-background z-50 relative'>
        <Link to={tenantConfig.logoUrl} className='shrink-0'>
          <img src={logo} alt={t('common.alt.logo')} className='h-7 w-auto object-contain' />
        </Link>

        {org ? (
          <div className='flex items-center gap-4 mr-4'>
            <Separator orientation='vertical' className='h-5! bg-foreground/30' />
            <div className='flex items-center gap-2'>
              <Avatar className='size-6'>
                <AvatarImage src={org.logo} />
                <AvatarFallback>{getAvatarFallback(org.name)}</AvatarFallback>
              </Avatar>

              <p className='text-sm font-medium'>{org.name}</p>
            </div>
          </div>
        ) : null}

        <div className='hidden lg:flex items-center gap-2'>
          <EnvironmentTag />
        </div>

        <div className='flex-1' />

        <div className='flex items-center gap-2 sm:gap-4'>
          <div className='flex items-center gap-1 sm:gap-3'>
            <NotificationsPopover open={openNotificationsPopover} onOpenChange={setOpenNotificationsPopover}>
              <Button size='icon-sm' variant={openNotificationsPopover ? 'default' : 'ghost'} className='relative'>
                <BellIcon className='size-4 sm:size-5' />
                {isLoadingUnreadCount ? null : unreadCount > 0 ? (
                  <div className='absolute p-1 rounded-full bg-destructive size-4 flex justify-center items-center top-0 right-0'>
                    <p className='text-xs text-white'>{unreadCount}</p>
                  </div>
                ) : null}
              </Button>
            </NotificationsPopover>
          </div>

          {isGettingMe ? <Skeleton className='size-8 rounded-full' /> : <NavUser user={me} />}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant='ghost' size='icon' className='lg:hidden -mr-2'>
                <MenuIcon className='size-5' />
                <span className='sr-only'>{t('common.button.toggleMenu')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side='right' className='gap-0'>
              <SheetHeader>
                <SheetTitle className='text-left'>{t('common.ui.menu')}</SheetTitle>
              </SheetHeader>

              <div className='flex min-h-0 flex-col gap-4 overflow-y-auto'>
                <SidebarProvider
                  className='min-h-0 flex-col'
                  onClick={(event) => {
                    if (event.target instanceof Element && event.target.closest('a')) setOpen(false)
                  }}
                >
                  <WorkspaceNavigation />
                </SidebarProvider>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className='flex-1 min-h-0 w-full relative overflow-hidden'>
        <Suspense
          fallback={
            <div className='flex h-full w-full items-center justify-center'>
              <Spinner className='text-muted-foreground' />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}

import { UserWorkspaceSidebar } from '@/components/sidebar/users/user-workspace-sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { Spinner } from '@/components/ui/spinner'
import { useSidebarUIStore } from '@/lib/zustand/sidebar-ui.store'
import { Suspense } from 'react'
import { Outlet } from 'react-router'

export default function UserWorkspaceLayout() {
  const { isWorkspaceSidebarOpen, setWorkspaceSidebarOpen } = useSidebarUIStore()

  return (
    <SidebarProvider open={isWorkspaceSidebarOpen} onOpenChange={setWorkspaceSidebarOpen} className='h-full min-h-0'>
      <UserWorkspaceSidebar />
      <SidebarInset className='min-w-0'>
        <div className='flex flex-1 overflow-hidden'>
          <Suspense
            fallback={
              <div className='flex h-full w-full items-center justify-center'>
                <Spinner className='text-muted-foreground' />
              </div>
            }
          >
            <div className='flex-1 overflow-hidden min-w-0'>
              <Outlet />
            </div>
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

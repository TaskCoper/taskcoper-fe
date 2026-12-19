import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SidebarUIStore {
  isWorkspaceSidebarOpen: boolean
  setWorkspaceSidebarOpen: (open: boolean) => void
}

export const useSidebarUIStore = create<SidebarUIStore>()(
  persist(
    (set) => ({
      isWorkspaceSidebarOpen: true,
      setWorkspaceSidebarOpen: (open) => set({ isWorkspaceSidebarOpen: open })
    }),
    { name: 'sidebar-ui' }
  )
)

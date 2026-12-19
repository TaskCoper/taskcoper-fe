import type { GetUsersParams } from '@/features/users/hooks/use-get-users'

export const queryKeys = {
  // Auth
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const
  },

  // Users
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (params: GetUsersParams) => [...queryKeys.users.lists(), params] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (userId?: string) => [...queryKeys.users.details(), userId] as const
  },

  notifications: {
    all: ['notifications'] as const,
    list: (userId?: string, pageSize?: number) => [...queryKeys.notifications.all, 'list', userId, pageSize] as const,
    unreadCount: {
      all: () => [...queryKeys.notifications.all, 'unread-count'] as const,
      byUser: (userId?: string) => [...queryKeys.notifications.unreadCount.all(), userId] as const
    }
  },

  // Location
  location: {
    all: ['location'] as const,
    provinces: () => [...queryKeys.location.all, 'provinces'] as const,
    wards: (provinceCode?: string) => [...queryKeys.location.all, 'wards', provinceCode] as const
  },

  // Domains
  domains: {
    all: ['domains'] as const,
    lists: () => [...queryKeys.domains.all, 'list'] as const,
    list: (searchTerm?: string, pageIndex?: number, pageSize?: number) =>
      [...queryKeys.domains.lists(), searchTerm, pageIndex, pageSize] as const,
    listInfinite: (searchTerm?: string, pageSize?: number) =>
      [...queryKeys.domains.lists(), 'infinite', searchTerm, pageSize] as const,
    stats: () => [...queryKeys.domains.all, 'stats'] as const
  },

  // Organizations
  organizations: {
    all: ['organizations'] as const,
    detail: (organizationId?: string | null) => [...queryKeys.organizations.all, 'detail', organizationId] as const,
    stats: () => [...queryKeys.organizations.all, 'stats'] as const
  },

  // Roles (system-level role stats)
  roles: {
    all: ['roles'] as const,
    stats: () => [...queryKeys.roles.all, 'stats'] as const
  }
}

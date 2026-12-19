import type { Domain } from '@/features/domains/types'

export const Role = {
  User: 'User',
  Admin: 'Admin'
} as const

export type Role = (typeof Role)[keyof typeof Role]

export const RoleLabel: Record<Role, string> = {
  [Role.User]: 'user.role.user',
  [Role.Admin]: 'user.role.admin'
} as const

export type RoleLabel = (typeof RoleLabel)[keyof typeof RoleLabel]

export interface Me {
  id: string
  email: string
  firstName: string
  lastName: string
  role: Role
  avatar: string | null
  organizationId: string | null
  slug: string
  isEmailVerified: boolean
}

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string | null
  avatar: string | null
  coverImageUrl: string | null
  role: Role
  address: string | null
  city: string | null
  originalCity: string | null
  timeZone: string | null
  state: string | null
  originalState: string | null
  organizationId: string | null
  organizationName: string | null
  organizationAvatar: string | null
  domains: Domain[]
  createdOnUtc: string
  slug: string
  isEmailVerified: boolean
}

export interface UserDetail {
  id: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string | null
  timeZone: string | null
  avatar: string | null
  coverImageUrl: string | null
  role: Role
  address: string | null
  city: string | null
  originalCity: string | null
  state: string | null
  originalState: string | null
  organizationId: string | null
  createdOnUtc: string
  domains: {
    id: string
    name: string
  }[]
}

/* eslint-disable react-refresh/only-export-components */
import AuthGuardLayout from '@/layouts/auth-guard.layout'
import RoleGuardLayout from '@/layouts/role-guard.layout'
import UserDefaultLayout from '@/layouts/user-default.layout'
import UserWorkspaceLayout from '@/layouts/user-workspace.layout'
import { TenantLandingRedirect } from '@/layouts/feature-flag-guard.layout'
import { hoaTheoMuaWorkspaceRoutes } from '@/tenants/hoa-theo-mua/routes'
import { lazy } from 'react'
import type { RouteObject } from 'react-router'

const VerifyEmailPage = lazy(() => import('@/pages/users/verify-email.page'))
const SettingsPage = lazy(() => import('@/pages/users/settingsv2.page'))
const ProfilePage = lazy(() => import('@/pages/users/profile.page'))

export const userRoutes: RouteObject[] = [
  {
    element: <AuthGuardLayout requiresAuth />,
    children: [
      { path: '/verify-email', element: <VerifyEmailPage /> },
      {
        element: <RoleGuardLayout />,
        children: [
          {
            element: <UserDefaultLayout />,
            children: [
              { path: 'users/:userIdentifier', element: <ProfilePage /> },
              { path: 'users/:userIdentifier/settings', element: <SettingsPage /> },
              { element: <UserWorkspaceLayout />, children: hoaTheoMuaWorkspaceRoutes }
            ]
          },
          { path: '*', element: <TenantLandingRedirect /> }
        ]
      }
    ]
  }
]

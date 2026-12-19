/* eslint-disable react-refresh/only-export-components */
import AuthGuardLayout from '@/layouts/auth-guard.layout'
import AuthRedirectPage from '@/pages/auth-redirect.page'
import { lazy } from 'react'
import { type RouteObject } from 'react-router'

const SignInPage = lazy(() => import('@/pages/sign-in.page'))
const ForgotPasswordPage = lazy(() => import('@/pages/users/forgot-password.page'))

export const publicRoutes: RouteObject[] = [
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  {
    path: '/redirect',
    element: <AuthRedirectPage />
  },
  {
    element: <AuthGuardLayout requiresAuth={false} />,
    children: [
      {
        path: '/sign-in',
        element: <SignInPage />
      }
    ]
  }
]

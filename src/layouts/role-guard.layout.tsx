import { useGetMe } from '@/features/auth/hooks/use-get-me'
import { useSignOut } from '@/features/auth/hooks/use-sign-out'
import { Role } from '@/features/users/types'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import { toast } from 'sonner'

export default function RoleGuardLayout() {
  const { t } = useTranslation()
  const { me, isGettingMe } = useGetMe()
  const { signOut } = useSignOut()
  const hasSignedOutRef = useRef(false)

  const isNonAdmin = !!me && me.role !== Role.Admin

  useEffect(() => {
    if (!isNonAdmin || !me || hasSignedOutRef.current) {
      return
    }

    hasSignedOutRef.current = true
    toast.error(t('auth.signIn.adminOnly'))

    signOut({ email: me.email })
  }, [isNonAdmin, me, signOut, t])

  if (isGettingMe) {
    return null
  }

  if (isNonAdmin) {
    return null
  }

  return me?.role === Role.Admin ? <Outlet /> : null
}

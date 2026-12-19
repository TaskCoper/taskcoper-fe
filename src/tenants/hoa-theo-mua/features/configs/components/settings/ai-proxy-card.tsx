import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { Cpu } from 'lucide-react'
import type { ReactNode } from 'react'

/** Khung chung của các record `ai_proxy.*`: tiêu đề, key và phần nội dung bên dưới. */
export default function AiProxyCard({
  title,
  configKey,
  readOnly,
  children
}: {
  title: string
  configKey: string
  readOnly?: boolean
  children: ReactNode
}) {
  const { t } = useTenantTranslation()

  return (
    <Card className='gap-3 rounded-xl p-3 shadow-none'>
      <div className='flex items-center gap-3'>
        <span className='flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground'>
          <Cpu className='size-4' />
        </span>

        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm font-medium'>{title}</p>
          <p className='truncate font-mono text-xs text-muted-foreground' title={configKey}>
            {configKey}
          </p>
        </div>

        {readOnly && (
          <Badge variant='outline' className='shrink-0 text-[0.625rem] text-muted-foreground'>
            {t('configsPage.aiProxy.readOnly')}
          </Badge>
        )}
      </div>

      {children}
    </Card>
  )
}

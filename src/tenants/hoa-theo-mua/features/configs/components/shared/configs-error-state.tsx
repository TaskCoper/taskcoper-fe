import { Button } from '@/components/ui/button'
import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { cn } from '@/shared/utils'
import { AlertTriangle, RefreshCw } from 'lucide-react'

/**
 * Hiện khi tải danh sách config thất bại.
 *
 * Các query này tắt `throwOnError` toàn cục - nếu bật, cả app sẽ bị thay bằng màn hình lỗi của
 * router. Giữ lỗi lại ở đây chỉ an toàn vì nó *hiện ra*: nếu lùi về mảng rỗng, màn hình sẽ báo
 * "chưa có config" và dụ người ta tạo lại những record vốn đã tồn tại.
 */
export default function ConfigsErrorState({
  onRetry,
  isRetrying,
  className
}: {
  onRetry: () => void
  isRetrying?: boolean
  className?: string
}) {
  const { t } = useTenantTranslation()

  return (
    <div
      role='alert'
      className={cn(
        'flex w-full flex-col items-center gap-4 rounded-xl border bg-card px-6 py-10 text-center',
        className
      )}
    >
      <span className='flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
        <AlertTriangle className='size-6' aria-hidden='true' />
      </span>
      <div className='space-y-1'>
        <p className='text-base font-semibold'>{t('configsPage.error.title')}</p>
        <p className='text-sm text-muted-foreground'>{t('configsPage.error.description')}</p>
      </div>
      <Button type='button' variant='outline' size='sm' onClick={onRetry} disabled={isRetrying}>
        <RefreshCw data-icon='inline-start' />
        {t('configsPage.error.retry')}
      </Button>
    </div>
  )
}

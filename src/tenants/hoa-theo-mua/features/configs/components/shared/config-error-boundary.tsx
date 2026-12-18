import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { cn } from '@/shared/utils'
import { AlertTriangle } from 'lucide-react'
import { Component, type ReactNode } from 'react'

interface ConfigErrorBoundaryProps {
  /** Key của config (hoặc id category) đang render; hiện trên card. */
  configKey: string
  /** Tên hiển thị của config. Dữ liệu hỏng có thể không phải chuỗi nên card tự kiểm tra lại. */
  label?: unknown
  /** Đổi giá trị này (vd: object config sau khi refetch) thì boundary thử render lại. */
  resetKey?: unknown
  /** Ghi đè mô tả mặc định, dùng khi boundary bọc cả một category thay vì một config. */
  description?: string
  className?: string
  children: ReactNode
}

interface ConfigErrorBoundaryState {
  hasError: boolean
}

function BrokenConfigCard({
  configKey,
  label,
  description,
  className
}: Pick<ConfigErrorBoundaryProps, 'configKey' | 'label' | 'description' | 'className'>) {
  const { t } = useTenantTranslation()

  // Card này là phương án cuối: nếu nó cũng ném lỗi thì lỗi bay lên boundary cha, nên không render thẳng giá trị chưa kiểm tra.
  const name = typeof label === 'string' ? label.trim() : ''

  return (
    <div
      role='alert'
      className={cn(
        'flex items-start gap-3 rounded-xl border border-dashed border-destructive/40 bg-destructive/5 p-3',
        className
      )}
    >
      <AlertTriangle className='mt-0.5 size-4 shrink-0 text-destructive' aria-hidden='true' />

      <div className='min-w-0 flex-1 space-y-0.5'>
        <p className='text-xs font-medium text-destructive'>{t('configsPage.brokenConfig.title')}</p>
        {name && <p className='truncate text-sm font-medium'>{name}</p>}
        <p className='truncate font-mono text-xs text-muted-foreground' title={configKey}>
          {configKey}
        </p>
        <p className='pt-1 text-xs text-muted-foreground'>{description ?? t('configsPage.brokenConfig.description')}</p>
      </div>
    </div>
  )
}

/**
 * Chặn lỗi render của một config sai format để nó không kéo sập cả trang: chỉ chỗ của config đó
 * bị thay bằng card báo hỏng (kèm tên và key), phần còn lại vẫn dùng được.
 *
 * Chỉ bắt lỗi trong cây con. Phần tính toán ngay trong body của component bọc ngoài (vd:
 * `categorize` ở page) không nằm trong phạm vi, nên chỗ đó phải tự đọc dữ liệu có phòng thủ.
 */
export default class ConfigErrorBoundary extends Component<ConfigErrorBoundaryProps, ConfigErrorBoundaryState> {
  state: ConfigErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ConfigErrorBoundaryState {
    return { hasError: true }
  }

  componentDidUpdate(prevProps: ConfigErrorBoundaryProps) {
    if (this.state.hasError && !Object.is(prevProps.resetKey, this.props.resetKey)) {
      this.setState({ hasError: false })
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    const { configKey, label, description, className } = this.props
    return <BrokenConfigCard configKey={configKey} label={label} description={description} className={className} />
  }
}

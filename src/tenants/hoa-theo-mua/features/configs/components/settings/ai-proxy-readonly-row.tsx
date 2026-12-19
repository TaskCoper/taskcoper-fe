import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { readAiProxyPayload, readAiProxyString } from '../../ai-proxy-palette'
import type { Config } from '../../types'
import AiProxyCard from './ai-proxy-card'

/** Record do dịch vụ AI proxy quản lý, nên chỉ để xem và không có nút sửa. */
export default function AiProxyReadOnlyRow({ config, kind }: { config: Config; kind: 'models' | 'fingerprint' }) {
  const { t } = useTenantTranslation()

  const payload = readAiProxyPayload(config.value)

  const title = kind === 'models' ? t('configsPage.aiProxy.models.title') : t('configsPage.aiProxy.fingerprint.title')

  const fields =
    kind === 'models'
      ? [
          { label: t('configsPage.aiProxy.models.defaultModel'), field: 'defaultModel' },
          { label: t('configsPage.aiProxy.models.imageGenModel'), field: 'imageGenModel' }
        ]
      : [
          { label: t('configsPage.aiProxy.fingerprint.impersonate'), field: 'impersonate' },
          { label: t('configsPage.aiProxy.fingerprint.userAgent'), field: 'userAgent' },
          { label: t('configsPage.aiProxy.fingerprint.deviceId'), field: 'deviceId' }
        ]

  return (
    <AiProxyCard title={title} configKey={config.key} readOnly>
      <dl className='grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[auto_minmax(0,1fr)]'>
        {fields.map(({ label, field }) => (
          <div key={field} className='contents'>
            <dt className='text-muted-foreground'>{label}</dt>
            <dd className='min-w-0 break-all font-mono'>{readAiProxyString(payload, field) ?? '—'}</dd>
          </div>
        ))}
      </dl>
    </AiProxyCard>
  )
}

import { formatDateTime } from '@/lib/date'
import type { TenantT } from '@/lib/i18n/use-tenant-translation'
import { TriangleAlertIcon } from 'lucide-react'
import type { SystemOrderFulfillment } from '../../types'

// Chỉ nhánh này mang lý do BE điền sẵn sai nghĩa (tiền đã về nhưng ghi "thanh toán không thành công"),
// nên bỏ qua failureReason và tự hiển thị lại.
const PAYMENT_STEP = 'Payment'

export function FulfillmentFailedNotice({
  fulfillment,
  t
}: {
  fulfillment?: SystemOrderFulfillment | null
  t: TenantT
}) {
  const step = fulfillment?.failedStep?.trim()
  const reason = fulfillment?.failureReason?.trim()
  const isPaymentStep = step === PAYMENT_STEP

  return (
    <div
      role='alert'
      className='flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-orange-800 dark:border-orange-900/60 dark:bg-orange-950/40 dark:text-orange-300'
    >
      <TriangleAlertIcon className='mt-0.5 size-4 shrink-0' aria-hidden='true' />
      <div className='min-w-0 space-y-1 text-sm'>
        <p className='font-semibold'>{t('systemOrders.detail.fulfillmentFailed.title')}</p>
        <p className='text-xs leading-relaxed'>
          {t(
            isPaymentStep
              ? 'systemOrders.detail.fulfillmentFailed.paymentAfterCancel'
              : 'systemOrders.detail.fulfillmentFailed.hint'
          )}
        </p>
        {step && !isPaymentStep && (
          <p className='text-xs'>
            <span className='font-medium'>{t('systemOrders.detail.fulfillmentFailed.step')}: </span>
            {t(`systemOrders.detail.fulfillmentFailed.steps.${step}`, { defaultValue: step })}
          </p>
        )}
        {reason && !isPaymentStep && (
          <p className='break-words text-xs'>
            <span className='font-medium'>{t('systemOrders.detail.fulfillmentFailed.reason')}: </span>
            {reason}
          </p>
        )}
        {fulfillment?.failedAt && (
          <p className='text-xs'>
            <span className='font-medium'>{t('systemOrders.detail.fulfillmentFailed.failedAt')}: </span>
            {formatDateTime(fulfillment.failedAt, 'dateTimeShort')}
          </p>
        )}
      </div>
    </div>
  )
}

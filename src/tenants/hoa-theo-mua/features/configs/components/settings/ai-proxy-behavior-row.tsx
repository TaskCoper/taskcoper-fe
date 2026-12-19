import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { readAiProxyPayload, readDeleteConversation, writeAiProxyDefinition } from '../../ai-proxy-palette'
import { configKeys } from '../../query-keys'
import configService from '../../services'
import type { Config } from '../../types'
import type { CreateConfigFormValues } from '../../validations'
import AiProxyCard from './ai-proxy-card'

/** `deleteConversation` ghi ngay khi gạt, giống các row boolean khác; các key còn lại trong payload được giữ nguyên. */
export default function AiProxyBehaviorRow({ config }: { config: Config }) {
  const { t } = useTenantTranslation()
  const queryClient = useQueryClient()

  const payload = readAiProxyPayload(config.value)
  const savedValue = readDeleteConversation(payload)

  const { mutate, isPending, variables } = useMutation({
    mutationFn: (next: boolean) => {
      const group = config.key.split('.')[0]

      return configService.updateConfig({
        id: config.id,
        body: {
          key: config.key,
          group,
          kind: config.kind,
          isPublic: config.isPublic,
          value: writeAiProxyDefinition(
            config.value,
            { ...payload, deleteConversation: next },
            group
          ) as CreateConfigFormValues['value']
        }
      })
    },
    onSuccess: () => toast.success(t('configKeys.toast.updated')),
    onError: () => toast.error(t('configKeys.toast.error')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: configKeys.all })
  })

  const inputId = `ai-proxy-delete-conversation-${config.id}`

  return (
    <AiProxyCard title={t('configsPage.aiProxy.behavior.title')} configKey={config.key}>
      <Label htmlFor={inputId} className='flex cursor-pointer items-center justify-between gap-3 text-sm font-normal'>
        {t('configsPage.aiProxy.behavior.deleteConversation')}
        <span className='flex items-center gap-2'>
          {isPending && <Spinner className='size-3.5' />}
          <Switch
            id={inputId}
            checked={isPending && variables !== undefined ? variables : savedValue}
            disabled={isPending}
            onCheckedChange={(checked) => mutate(checked)}
          />
        </span>
      </Label>
    </AiProxyCard>
  )
}

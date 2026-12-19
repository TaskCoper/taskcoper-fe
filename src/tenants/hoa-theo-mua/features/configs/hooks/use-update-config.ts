import { useTenantTranslation } from '@/lib/i18n/use-tenant-translation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { configKeys } from '../query-keys'
import configService from '../services'
import {
  configExportSchema,
  defaultConfigFormValues,
  type CreateConfigFormInput,
  type CreateConfigFormValues
} from '../validations'

export const useUpdateConfig = (configId?: string, values?: CreateConfigFormInput) => {
  const queryClient = useQueryClient()
  const { t } = useTenantTranslation()

  const methods = useForm<CreateConfigFormInput, unknown, CreateConfigFormValues>({
    defaultValues: defaultConfigFormValues,
    values,
    resolver: zodResolver(configExportSchema)
  })

  const { mutate: updateConfig, isPending: isUpdatingConfig } = useMutation({
    mutationFn: ({ body }: { body: CreateConfigFormValues }) => configService.saveConfigValue({ id: configId!, body }),
    onSuccess: () => {
      toast.success(t('configKeys.toast.updated'))
    },
    onError: () => {
      toast.error(t('configKeys.toast.error'))
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: configKeys.all })
    }
  })

  return { methods, updateConfig, isUpdatingConfig }
}

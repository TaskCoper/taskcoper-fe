import type { BaseResponse } from '@/lib/axios'
import { BaseService } from '../../services/base.service'
import { isAiProxyCookiesKey, parseAiProxyCookies } from './ai-proxy-palette'
import type { Config, GetConfigsParams, ImportAiSessionCookiesBody } from './types'
import type { OrderTagsConfig, UpdateDeliverySlotLimitsBody } from './types/order-slots'
import type { CreateConfigFormValues } from './validations'

class ConfigService extends BaseService {
  private readonly baseUrl = 'configs'

  getConfigs = async () => {
    const { data } = await this.get<BaseResponse<Config[]>>(`/v1/${this.baseUrl}`)

    return data.value
  }

  getSettingConfigs = async ({ groupName, key }: GetConfigsParams) => {
    const { data } = await this.get<BaseResponse<Config[]>>(`/v1/${this.baseUrl}/settings`, {
      params: { groupName, key }
    })

    return data.value
  }

  getContentConfigs = async ({ groupName, key, isPublic }: GetConfigsParams & { isPublic?: boolean }) => {
    const { data } = await this.get<BaseResponse<Config[]>>(`/v1/${this.baseUrl}/content`, {
      params: { groupName, key, isPublic }
    })

    return data.value
  }

  getSecretConfigs = async ({ groupName, key }: GetConfigsParams) => {
    const { data } = await this.get<BaseResponse<Config[]>>(`/v1/${this.baseUrl}/secrets`, {
      params: { groupName, key }
    })

    return data.value
  }

  revealSecretConfig = async ({ id }: { id: string }) => {
    const { data } = await this.post<BaseResponse<Config>>(`/v1/${this.baseUrl}/secrets/reveal/id`, id)

    return data.value
  }

  getConfig = async ({ id }: { id: string }) => {
    const { data } = await this.get<BaseResponse<Config>>(`/v1/${this.baseUrl}/${id}`)

    return data.value
  }

  createConfig = async ({ body }: { body: CreateConfigFormValues }) => {
    const { data } = await this.post<BaseResponse<Config>>(`/v1/${this.baseUrl}`, body)

    return data.value
  }

  updateConfig = async ({ id, body }: { id: string; body: CreateConfigFormValues }) => {
    const { data } = await this.put<BaseResponse<Config>>(`/v1/${this.baseUrl}/${id}`, body)

    return data.value
  }

  /**
   * Ghi giá trị một config. Riêng `ai_proxy.cookies` phải đẩy tiếp sang AI proxy vì lưu DB không làm proxy
   * đổi phiên. Chỉ dùng cho lệnh ghi có giá trị thật từ người dùng; đường đổi `isPublic` của secret chưa mở
   * khoá chỉ có giá trị đã che, không được đi qua đây.
   */
  saveConfigValue = async ({ id, body }: { id: string; body: CreateConfigFormValues }) => {
    const config = await this.updateConfig({ id, body })

    if (isAiProxyCookiesKey(body.key)) {
      await this.importAiSessionCookies({ body: parseAiProxyCookies(body.value.value) })
    }

    return config
  }

  /** Đẩy cookie mới sang AI proxy; BE cũng ghi lại `ai_proxy.cookies` theo dạng đã chuẩn hoá. */
  importAiSessionCookies = async ({ body }: { body: ImportAiSessionCookiesBody }) => {
    const { data } = await this.post<BaseResponse<unknown>>('/v1/admin/ai-session/cookies', body)

    return data.value
  }

  deleteConfig = async ({ id }: { id: string }) => {
    const { data } = await this.delete<BaseResponse<Config>>(`/v1/${this.baseUrl}/${id}`)

    return data.value
  }

  getOrderTagsConfig = async () => {
    const { data } = await this.get<BaseResponse<OrderTagsConfig>>('/v1/configs/order-tags')

    return data.value
  }

  updateDeliverySlotLimits = async ({ body }: { body: UpdateDeliverySlotLimitsBody }) => {
    const { data } = await this.patch<
      BaseResponse<{
        slots: Array<{ tagId: number; label: string; limit: number }>
        updatedAt: string
      }>
    >(`/v1/${this.baseUrl}/delivery-slots/limits`, body)

    return data.value
  }
}

const configService = new ConfigService()
export default configService

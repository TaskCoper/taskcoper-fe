import { useQuery } from '@tanstack/react-query'
import nhanhVNService from '../services/nhanhvn.service'

export const useGetOrderSources = () => {
  const {
    data: orderSources = [],
    isLoading: isLoadingOrderSources,
    refetch: refetchOrderSources,
    isError: isOrderSourcesError
  } = useQuery({
    queryKey: ['order-sources'],
    queryFn: nhanhVNService.getOrderSources,
    // Nhanh lỗi thì chỉ ô chọn này trống, không kéo sập cả trang config.
    throwOnError: false
  })

  return { orderSources, isLoadingOrderSources, refetchOrderSources, isOrderSourcesError }
}

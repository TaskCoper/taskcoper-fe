import { useQuery } from '@tanstack/react-query'
import nhanhVNService from '../services/nhanhvn.service'

export const useGetOrderTags = () => {
  const {
    data: orderTags = [],
    isLoading: isLoadingOrderTags,
    refetch: refetchOrderTags,
    isError: isOrderTagsError
  } = useQuery({
    queryKey: ['order-tags'],
    queryFn: nhanhVNService.getOrderTags,
    // Nhanh lỗi thì chỉ ô chọn này trống, không kéo sập cả trang config.
    throwOnError: false
  })

  return { orderTags, isLoadingOrderTags, refetchOrderTags, isOrderTagsError }
}

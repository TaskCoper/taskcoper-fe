import { useQuery } from '@tanstack/react-query'
import nhanhVNService from '../services/nhanhvn.service'

export const useGetProductLabels = () => {
  const {
    data: productLabels = [],
    isLoading: isLoadingProductLabels,
    refetch: refetchProductLabels,
    isError: isProductLabelsError
  } = useQuery({
    queryKey: ['product-labels'],
    queryFn: nhanhVNService.getProductLabels,
    // Nhanh lỗi thì chỉ ô chọn này trống, không kéo sập cả trang config.
    throwOnError: false
  })

  return { productLabels, isLoadingProductLabels, refetchProductLabels, isProductLabelsError }
}

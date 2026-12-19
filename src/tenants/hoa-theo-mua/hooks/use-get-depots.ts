import { useQuery } from '@tanstack/react-query'
import nhanhVNService from '../services/nhanhvn.service'

export const useGetDepots = () => {
  const {
    data: depots = [],
    isLoading: isLoadingDepots,
    refetch: refetchDepots,
    isError: isDepotsError
  } = useQuery({
    queryKey: ['depots'],
    queryFn: nhanhVNService.getDepots,
    // Nhanh lỗi thì chỉ ô chọn này trống, không kéo sập cả trang config.
    throwOnError: false
  })

  return { depots, isLoadingDepots, refetchDepots, isDepotsError }
}

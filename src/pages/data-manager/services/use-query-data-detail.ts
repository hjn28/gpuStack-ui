import { useQueryData } from '@gpustack/core-ui';
import { queryDataDetail } from '../apis';
import { DetailItem, DetailParams } from '../config/types';

export default function useQueryDataDetail() {
  const { detailData, loading, cancelRequest, fetchData } = useQueryData<
    DetailItem,
    DetailParams
  >({
    key: 'dataManagerDetail',
    fetchDetail: queryDataDetail
  });

  return {
    detailData,
    loading,
    cancelRequest,
    fetchData
  };
}

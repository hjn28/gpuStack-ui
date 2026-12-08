import { useRequest } from 'ahooks';
import { message } from 'antd';
import { queryDatabaseCounts } from '../apis';

export default function useQueryDatabaseCounts() {
  const { data, loading } = useRequest(queryDatabaseCounts, {
    onError: (error: Error) => {
      message.error(error.message || 'Failed to load database options');
    }
  });

  return {
    databaseCounts: data || [],
    loading
  };
}

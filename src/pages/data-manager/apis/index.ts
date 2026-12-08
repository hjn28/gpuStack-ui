import { request } from '@umijs/max';
import {
  ApiResponse,
  DatabaseCountItem,
  DetailItem,
  DetailParams,
  ExportParams,
  QueryParams,
  SearchPageResponse,
  SearchResponseData
} from '../config/types';

const TASK_API =
  'http://172.16.125.41:8586/renda-base-data/renda-data-processing';
// 文件库列表获取
 export async function queryDatabaseCounts(): Promise<DatabaseCountItem[]> {
  const response = await request<ApiResponse<DatabaseCountItem[]>>(
    `${TASK_API}/database-counts`,
    { method: 'GET' }
  );
  const data = getSuccessfulData(response);
  if (!Array.isArray(data)) {
    throw new Error('Database counts response data must be an array');
  }
  return data;
}

export async function queryDataList(
  params: QueryParams,
  options?: any
): Promise<SearchPageResponse> {
  const page = params.page || 1;
  const perPage = params.perPage || 15;
  const dataBase = params.data_base;

  // Search runs against one selected database; before a selection there is
  // nothing to query, so skip the request entirely (including the auto-fetch
  // useTableFetch fires on mount).
  if (!dataBase) {
    return {
      items: [],
      pagination: { total: 0, totalPage: 0, page, perPage },
      data_base: dataBase,
      allIds: []
    };
  }
  // 检索
  const response = await request<ApiResponse<SearchResponseData>>(
    `${TASK_API}/search`,
    {
      method: 'POST',
      data: {
        data_base: dataBase,
        term_theme: normalizeTerms(params.term_theme),
        sessions: normalizeTerms(params.sessions),
        representative: params.representative?.trim() ?? '',
        page_size: perPage,
        page: page
      },
      ...(options?.token ? { cancelToken: options.token } : {})
    }
  );
  const data = getSuccessfulData(response);
  if (!Array.isArray(data.items)) {
    throw new Error('Search response is missing data.items');
  }

  // The backend does the paging now; render the returned page as-is.
  const items = data.items.map((item) => ({
    ...item,
    data_base: item.data_base || dataBase
  }));
  const total = data.total ?? items.length;
  // Export-all needs every matching id, not just this page's items:
  // data_base[0] names the database, all_uniqueIds[0] maps it to its ids.
  const responseDataBase = data.data_base?.[0] || dataBase;
  const allIds =
    (responseDataBase && data.all_uniqueIds?.[0]?.[responseDataBase]) || [];

  return {
    items,
    pagination: {
      total,
      totalPage: data.total_pages ?? Math.ceil(total / perPage),
      page: data.page || page,
      perPage: data.page_size || perPage
    },
    data_base: responseDataBase,
    allIds
  };
}

export async function exportDataToJsonl({
  data_base,
  ids
}: ExportParams): Promise<void> {
  const response = await request<ApiResponse<unknown> | string>(
    `${TASK_API}/to-jsonl`,
    {
      method: 'POST',
      data: { data_base, ids }
    }
  );
  // The endpoint may return the generated JSONL instead of an API envelope;
  // only check `code` when the envelope is present.
  if (response && typeof response === 'object' && 'code' in response) {
    getSuccessfulData(response as ApiResponse<unknown>);
  }
}
// 查看详情
export async function queryDataDetail(
  { data_base, id }: DetailParams,
  options?: any
): Promise<DetailItem> {
  const response = await request<ApiResponse<DetailItem>>(
    `${TASK_API}/document-detail`,
    {
      method: 'POST',
      data: { data_base, id },
      ...(options?.token ? { cancelToken: options.token } : {})
    }
  );
  return getSuccessfulData(response);
}

// term_theme and sessions are string arrays; drop blank entries so an empty
// input still produces a valid `[]` instead of `['']`.
function normalizeTerms(values?: string[]): string[] {
  return (values ?? []).map((value) => value.trim()).filter(Boolean);
}

function getSuccessfulData<T>(response: ApiResponse<T>): T {
  if (response.code !== 0 && response.code !== 'SUCCESS') {
    throw new Error(response.message || 'Request failed');
  }
  return response.data;
}

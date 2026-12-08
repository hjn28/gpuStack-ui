import { request } from '@umijs/max';
import {
  ApiResponse,
  DatabaseCountItem,
  DetailItem,
  DetailParams,
  QueryParams,
  SearchItem
} from '../config/types';
import dataJson from '../data.json';

// const RENDA_BASE_DATA_API =
//   'http://172.16.125.41:8586/renda-base-data/renda-data-processing';
const RENDA_BASE_DATA_API = 'http://172.16.125.41:8586/task';

const LOCAL_DATA_ITEMS = dataJson.data.all_item as SearchItem[];

export async function queryDatabaseCounts(): Promise<DatabaseCountItem[]> {
  const counts = LOCAL_DATA_ITEMS.reduce<Record<string, number>>(
    (result, item) => {
      result[item.data_base] = (result[item.data_base] || 0) + 1;
      return result;
    },
    {}
  );

  return Object.entries(counts).map(([data_base, total]) => ({
    data_base,
    total
  }));
}

export async function queryDataList(
  params: QueryParams
): Promise<Global.PageResponse<SearchItem>> {
  const page = params.page || 1;
  const perPage = params.perPage || 15;
  const dataBase = params.data_base;

  const terms = (params.term_theme || [])
    .map((term) => term.trim().toLocaleLowerCase())
    .filter(Boolean);
  const sessions = (params.sessions || [])
    .map((session) => session.trim().toLocaleLowerCase())
    .filter(Boolean);
  const representative = params.representative?.trim().toLocaleLowerCase();

  const allItems = LOCAL_DATA_ITEMS.filter((item) => {
    if (dataBase && item.data_base !== dataBase) return false;

    const searchableText =
      `${item.title} ${item.content || ''}`.toLocaleLowerCase();
    const matchesTerms =
      !terms.length || terms.some((term) => searchableText.includes(term));
    const matchesSessions =
      !sessions.length ||
      sessions.some((session) =>
        item.session?.toLocaleLowerCase().includes(session)
      );
    const matchesRepresentative =
      !representative ||
      item.representative?.toLocaleLowerCase().includes(representative);

    return matchesTerms && matchesSessions && matchesRepresentative;
  });
  const total = allItems.length;

  return {
    items: allItems.slice((page - 1) * perPage, page * perPage),
    pagination: {
      total,
      totalPage: Math.ceil(total / perPage),
      page,
      perPage
    }
  };
}

export async function queryDataDetail({
  data_base,
  id
}: DetailParams): Promise<DetailItem> {
  const response = await request<ApiResponse<DetailItem>>(
    `${RENDA_BASE_DATA_API}/jsonl`,
    {
      method: 'POST',
      data: { data_base, id }
    }
  );
  return getSuccessfulData(response);
}

function getSuccessfulData<T>(response: ApiResponse<T>): T {
  if (response.code !== 0 && response.code !== 'SUCCESS') {
    throw new Error(response.message || 'Request failed');
  }
  return response.data;
}

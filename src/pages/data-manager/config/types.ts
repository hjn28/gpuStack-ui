export interface QueryParams {
  page?: number;
  perPage?: number;
  term_theme?: string[];
  sessions?: string[];
  representative?: string;
  data_base?: string;
}

export interface ListItem {
  id?: string;
  uniqueId: string;
  data_base: string;
  cbxx?: string;
  title: string;
  // 届次
  session?: string;
  delegation?: string;
  // 代表
  representative?: string;
  content?: string;
  type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DetailItem extends Partial<ListItem> {
  content?: string;
}

export interface DatabaseCountItem {
  data_base: string;
  total: number;
}

export interface SearchItem extends ListItem {
  [key: string]: unknown;
}

export interface SearchResponseData {
  total: number;
  items: SearchItem[];
  page: number;
  page_size: number;
  total_pages: number;
  data_base?: string[];
  // One entry per searched database: [{ jianyi: ['uniqueId', ...] }]
  all_uniqueIds?: Array<Record<string, string[]>>;
}

export interface SearchPageResponse extends Global.PageResponse<SearchItem> {
  // data.data_base[0]: the database the ids below belong to.
  data_base?: string;
  // All matching ids, read from data.all_uniqueIds[0][data_base[0]].
  allIds: string[];
}

export interface ExportParams {
  data_base: string;
  ids: string[];
}

export interface ApiResponse<T> {
  code: string | number;
  message: string;
  data: T;
}

export interface DetailParams {
  data_base: string;
  id: string;
}

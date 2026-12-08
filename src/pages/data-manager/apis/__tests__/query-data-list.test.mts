import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

let requestResponse: unknown;
const request = mock.fn(async () => requestResponse);

mock.module('@umijs/max', { namedExports: { request } });

const { exportDataToJsonl, queryDatabaseCounts, queryDataList } =
  await import('../index.ts');

const buildSearchResponse = (
  items: unknown[],
  pagination: {
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  },
  meta?: {
    data_base?: string[];
    all_uniqueIds?: Array<Record<string, string[]>>;
  }
) => ({
  code: 0,
  message: 'success',
  data: { items, ...pagination, ...meta }
});

test('queryDataList skips the request until a database is selected', async () => {
  request.mock.resetCalls();

  const result = await queryDataList({ page: 1, perPage: 15 });

  assert.deepEqual(result, {
    items: [],
    pagination: { total: 0, totalPage: 0, page: 1, perPage: 15 },
    data_base: undefined,
    allIds: []
  });
  assert.equal(request.mock.calls.length, 0);
});

test('queryDataList posts paging and filter fields and returns the server page', async () => {
  request.mock.resetCalls();

  const pageItems = [
    { uniqueId: 'item-3', data_base: 'jianyi', title: 'Third' }
  ];
  requestResponse = buildSearchResponse(
    pageItems,
    { total: 3, page: 2, page_size: 2, total_pages: 2 },
    {
      data_base: ['jianyi'],
      all_uniqueIds: [
        { jianyi: ['item-1', 'item-2', 'item-3'] },
        { yian: ['item-9'] }
      ]
    }
  );

  const result = await queryDataList({
    page: 2,
    perPage: 2,
    data_base: 'jianyi',
    term_theme: [' 井冈山 '],
    sessions: ['14-4'],
    representative: ' 罗文江 '
  });

  // The returned page is rendered as-is instead of re-slicing a full list.
  assert.deepEqual(result, {
    items: pageItems,
    pagination: { total: 3, totalPage: 2, page: 2, perPage: 2 },
    data_base: 'jianyi',
    allIds: ['item-1', 'item-2', 'item-3']
  });
  const [url, options] = request.mock.calls[0].arguments;
  assert.match(url, /\/renda-base-data\/renda-data-processing\/search$/);
  assert.deepEqual(options, {
    method: 'POST',
    data: {
      data_base: 'jianyi',
      term_theme: ['井冈山'],
      sessions: ['14-4'],
      representative: '罗文江',
      page: 2,
      page_size: 2
    }
  });
});

test('queryDataList sends the first page and keeps cleared filters valid', async () => {
  request.mock.resetCalls();
  requestResponse = buildSearchResponse([], {
    total: 0,
    page: 1,
    page_size: 15,
    total_pages: 0
  });

  await queryDataList({
    data_base: 'jianyi',
    term_theme: ['  '],
    sessions: [],
    representative: '   '
  });

  const [, options] = request.mock.calls[0].arguments;
  assert.deepEqual(options, {
    method: 'POST',
    data: {
      data_base: 'jianyi',
      term_theme: [],
      sessions: [],
      representative: '',
      page: 1,
      page_size: 15
    }
  });
});

test('queryDatabaseCounts requests database counts from the search API', async () => {
  request.mock.resetCalls();
  const counts = [{ data_base: 'jianyi', total: 96 }];
  requestResponse = { code: 0, message: 'success', data: counts };

  const result = await queryDatabaseCounts();

  assert.deepEqual(result, counts);
  const [url, options] = request.mock.calls[0].arguments;
  assert.match(
    url,
    /\/renda-base-data\/renda-data-processing\/database-counts$/
  );
  assert.deepEqual(options, { method: 'GET' });
});

test('exportDataToJsonl posts data_base and ids to to-jsonl', async () => {
  request.mock.resetCalls();
  requestResponse = { code: 0, message: 'success', data: null };

  await exportDataToJsonl({ data_base: 'jianyi', ids: ['item-1', 'item-2'] });

  const [url, options] = request.mock.calls[0].arguments;
  assert.match(url, /\/renda-base-data\/renda-data-processing\/to-jsonl$/);
  assert.deepEqual(options, {
    method: 'POST',
    data: { data_base: 'jianyi', ids: ['item-1', 'item-2'] }
  });
});

test('exportDataToJsonl surfaces backend error messages', async () => {
  request.mock.resetCalls();
  requestResponse = { code: 1, message: 'export failed', data: null };

  await assert.rejects(
    () => exportDataToJsonl({ data_base: 'jianyi', ids: ['item-1'] }),
    /export failed/
  );
});

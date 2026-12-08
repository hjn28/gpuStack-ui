import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

let requestResponse: unknown;
const request = mock.fn(async () => requestResponse);

mock.module('@umijs/max', { namedExports: { request } });

const { queryDataDetail } = await import('../index.ts');

test('queryDataDetail posts the database and row id to document-detail', async () => {
  request.mock.resetCalls();

  const detail = {
    uniqueId: 'b39c742e415948f097b91f9e5ebfdca5',
    data_base: 'jianyi',
    title: '关于支持井冈山革命根据地交通基础设施建设的建议',
    content: '正文'
  };
  requestResponse = { code: 0, message: 'success', data: detail };

  const result = await queryDataDetail({
    data_base: 'jianyi',
    id: 'b39c742e415948f097b91f9e5ebfdca5'
  });

  assert.deepEqual(result, detail);
  const [url, options] = request.mock.calls[0].arguments;
  assert.match(
    url,
    /\/renda-base-data\/renda-data-processing\/document-detail$/
  );
  assert.deepEqual(options, {
    method: 'POST',
    data: {
      data_base: 'jianyi',
      id: 'b39c742e415948f097b91f9e5ebfdca5'
    }
  });
});

test('queryDataDetail surfaces backend error messages', async () => {
  request.mock.resetCalls();
  requestResponse = { code: 1, message: 'document not found', data: null };

  await assert.rejects(
    () => queryDataDetail({ data_base: 'jianyi', id: 'missing' }),
    /document not found/
  );
});

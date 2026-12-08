import { PaginationKey } from '@/config/settings';
import useTableFetch from '@/hooks/use-table-fetch';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import {
  BaseSelect,
  FilterBar,
  IconFont,
  NoResult,
  Table as SealTable,
  useSubmitLock
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button, Checkbox, Input, message, Space } from 'antd';
import _ from 'lodash';
import { useState } from 'react';
import PageBox from '../_components/page-box';
import { exportDataToJsonl, queryDataList } from './apis';
import DetailModal from './components/detail-modal';
import { ListItem } from './config/types';
import useDataColumns from './hooks/use-data-columns';
import useQueryDataDetail from './services/use-query-data-detail';
import useQueryDatabaseCounts from './services/use-query-database-counts';

interface Filters {
  data_base?: string;
  term_theme: string;
  sessions: string;
  representative: string;
}

const DEFAULT_FILTERS: Filters = {
  data_base: undefined,
  term_theme: '',
  sessions: '',
  representative: ''
};

const DataManager: React.FC = () => {
  const intl = useIntl();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [allSelection, setAllSelection] = useState<{
    dataBase?: string;
    ids: string[];
  }>({ ids: [] });
  const {
    loading: exporting,
    guard: guardExport,
    run: runExport
  } = useSubmitLock();
  const { databaseCounts, loading: databaseCountsLoading } =
    useQueryDatabaseCounts();

  // The search response carries every matching id, not just the current page.
  // Capture it so "select all" can export ids the table has never rendered.
  const fetchDataList = async (params: any, options?: any) => {
    const result = await queryDataList(params, options);
    setAllSelection({ dataBase: result.data_base, ids: result.allIds });
    if (!result.allIds.length) setSelectAll(false);
    return result;
  };

  const {
    dataSource,
    rowSelection,
    queryParams,
    handleQueryChange,
    handlePageChange
  } = useTableFetch<ListItem>({
    key: PaginationKey.DataManager,
    defaultQueryParams: { perPage: 10 },
    fetchAPI: fetchDataList
  });
  const {
    detailData,
    loading: detailLoading,
    fetchData: fetchDetail,
    cancelRequest: cancelDetail
  } = useQueryDataDetail();

  // const databaseCounts = [
  //   { data_base: '建议库'  },
  //   { data_base: '议案库' },
  //   { data_base: '政策文件库' },
  //   { data_base: '法律法规库' }
  // ]
  const databaseOptions = databaseCounts.map((item) => ({
    value: item.data_base,
    label: `${item.data_base}`
  }));

  const handleFilterChange = (
    key: 'term_theme' | 'sessions' | 'representative',
    value: string
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSearch = () => {
    if (!filters.data_base) {
      message.warning(
        intl.formatMessage({ id: 'dataManager.filter.file.required' })
      );
      return;
    }

    setSelectAll(false);
    handleQueryChange({
      page: 1,
      data_base: filters.data_base,
      term_theme: filters.term_theme.trim() ? [filters.term_theme.trim()] : [],
      sessions: filters.sessions.trim() ? [filters.sessions.trim()] : [],
      representative: filters.representative.trim()
    });
  };

  const handleViewDetail = (record: ListItem) => {
    setDetailOpen(true);
    fetchDetail({ id: record.uniqueId, data_base: record.data_base });
  };

  const handleExport = () => {
    guardExport(() =>
      runExport(async () => {
        const selectedRows = rowSelection.selectedRows as ListItem[];
        const ids = selectAll
          ? allSelection.ids
          : selectedRows.map((row) => row.uniqueId);
        const dataBase =
          allSelection.dataBase ||
          queryParams.data_base ||
          selectedRows[0]?.data_base;

        if (!dataBase || !ids.length) return;

        try {
          await exportDataToJsonl({ data_base: dataBase, ids });
          message.success(
            intl.formatMessage({ id: 'dataManager.export.success' })
          );
        } catch (error: any) {
          message.error(
            error?.message ||
              intl.formatMessage({ id: 'dataManager.export.failed' })
          );
        }
      })
    );
  };

  const handleCancelDetail = () => {
    setDetailOpen(false);
    cancelDetail();
  };

  const renderEmpty = () => {
    return (
      <NoResult
        minHeight="calc(100vh - 300px)"
        loading={dataSource.loading}
        loadend={dataSource.loadend}
        dataSource={dataSource.dataList}
        image={<IconFont type="icon-database-outlined" />}
        filters={_.pick(queryParams, [
          'term_theme',
          'sessions',
          'representative',
          'data_base'
        ])}
        noFoundText={intl.formatMessage({
          id: 'noresult.dataManager.nofound'
        })}
        title={intl.formatMessage({ id: 'noresult.dataManager.title' })}
        subTitle={intl.formatMessage({
          id: 'noresult.dataManager.subTitle'
        })}
      />
    );
  };

  const columns = useDataColumns({ handleViewDetail });

  return (
    <>
      <PageBox>
        <FilterBar
          left={
            <Space>
              <Space size={6}>
                <span>
                  {intl.formatMessage({
                    id: 'dataManager.filter.file.label'
                  })}
                </span>
                <BaseSelect
                  allowClear
                  placeholder={intl.formatMessage({
                    id: 'dataManager.filter.file.placeholder'
                  })}
                  aria-label={intl.formatMessage({
                    id: 'dataManager.filter.file.label'
                  })}
                  style={{ width: 160 }}
                  value={filters.data_base}
                  options={databaseOptions}
                  loading={databaseCountsLoading}
                  onChange={(value) =>
                    setFilters((prev) => ({ ...prev, data_base: value }))
                  }
                />
              </Space>
              <Space size={6}>
                <span>
                  {intl.formatMessage({
                    id: 'dataManager.filter.keyword.label'
                  })}
                </span>
                <Input
                  allowClear
                  placeholder={intl.formatMessage({
                    id: 'dataManager.filter.keyword'
                  })}
                  aria-label={intl.formatMessage({
                    id: 'dataManager.filter.keyword.label'
                  })}
                  style={{ width: 200 }}
                  value={filters.term_theme}
                  onChange={(e) =>
                    handleFilterChange('term_theme', e.target.value)
                  }
                  onPressEnter={handleSearch}
                />
              </Space>
              <Space size={6}>
                <span>
                  {intl.formatMessage({
                    id: 'dataManager.filter.session.label'
                  })}
                </span>
                <Input
                  allowClear
                  placeholder={intl.formatMessage({
                    id: 'dataManager.filter.session'
                  })}
                  aria-label={intl.formatMessage({
                    id: 'dataManager.filter.session.label'
                  })}
                  style={{ width: 160 }}
                  value={filters.sessions}
                  onChange={(e) =>
                    handleFilterChange('sessions', e.target.value)
                  }
                  onPressEnter={handleSearch}
                />
              </Space>
              <Space size={6}>
                <span>
                  {intl.formatMessage({
                    id: 'dataManager.filter.representative.label'
                  })}
                </span>
                <Input
                  allowClear
                  placeholder={intl.formatMessage({
                    id: 'dataManager.filter.representative'
                  })}
                  aria-label={intl.formatMessage({
                    id: 'dataManager.filter.representative.label'
                  })}
                  style={{ width: 160 }}
                  value={filters.representative}
                  onChange={(e) =>
                    handleFilterChange('representative', e.target.value)
                  }
                  onPressEnter={handleSearch}
                />
              </Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
              >
                {intl.formatMessage({ id: 'dataManager.button.search' })}
              </Button>
            </Space>
          }
          right={
            <Space>
              <Checkbox
                checked={selectAll}
                disabled={!allSelection.ids.length}
                onChange={(e) => setSelectAll(e.target.checked)}
              >
                {intl.formatMessage({ id: 'dataManager.export.selectAll' })}
              </Checkbox>
              <Button
                icon={<DownloadOutlined />}
                loading={exporting}
                disabled={
                  exporting ||
                  (selectAll
                    ? !allSelection.ids.length
                    : !rowSelection.selectedRows.length)
                }
                onClick={handleExport}
              >
                {intl.formatMessage({ id: 'dataManager.button.export' })}
              </Button>
            </Space>
          }
          handleInputChange={(e) =>
            handleFilterChange('term_theme', e.target.value)
          }
          handleSearch={handleSearch}
        />
        <SealTable
          tableName={PaginationKey.DataManager}
          columns={columns}
          dataSource={dataSource.dataList}
          rowSelection={rowSelection}
          loading={dataSource.loading}
          loadend={dataSource.loadend}
          rowKey="uniqueId"
          scroll={{ x: true }}
          empty={renderEmpty()}
          emptyMinHeight="calc(100vh - 300px)"
          pagination={{
            size: 'middle',
            showSizeChanger: true,
            pageSize: queryParams.perPage,
            current: queryParams.page,
            total: dataSource.total,
            hideOnSinglePage: queryParams.perPage === 10,
            onChange: handlePageChange
          }}
        />
      </PageBox>
      <DetailModal
        open={detailOpen}
        loading={detailLoading}
        detail={detailData}
        onCancel={handleCancelDetail}
      />
    </>
  );
};

export default DataManager;

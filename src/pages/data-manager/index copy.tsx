import { PaginationKey } from '@/config/settings';
import useTableFetch from '@/hooks/use-table-fetch';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import {
  BaseSelect,
  FilterBar,
  IconFont,
  ModalFooter,
  NoResult,
  Table as SealTable
} from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button, Input, message, Modal, Space } from 'antd';
import _ from 'lodash';
import { useState } from 'react';
import PageBox from '../_components/page-box';
import { queryDataList } from './apis';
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
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFilename, setExportFilename] = useState('');
  const { databaseCounts, loading: databaseCountsLoading } =
    useQueryDatabaseCounts();

  const {
    dataSource,
    rowSelection,
    queryParams,
    handleQueryChange,
    handlePageChange
  } = useTableFetch<ListItem>({
    key: PaginationKey.DataManager,
    defaultQueryParams: { perPage: 15 },
    fetchAPI: queryDataList
  });
  const {
    detailData,
    loading: detailLoading,
    fetchData: fetchDetail,
    cancelRequest: cancelDetail
  } = useQueryDataDetail();

  const databaseOptions = databaseCounts.map((item) => ({
    value: item.data_base,
    label: `${item.data_base}（${item.total}）`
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
    setExportFilename('');
    setExportDialogOpen(true);
  };

  const handleConfirmExport = () => {
    const filename = exportFilename.trim();
    const selectedRows = rowSelection.selectedRows as ListItem[];
    if (!filename || !selectedRows.length) return;

    // TODO: Call the export API with filename and selectedRows when available.
    setExportDialogOpen(false);
    message.info(intl.formatMessage({ id: 'dataManager.export.apiPending' }));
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
            <Button
              icon={<DownloadOutlined />}
              disabled={!rowSelection.selectedRows.length}
              onClick={handleExport}
            >
              {intl.formatMessage({ id: 'dataManager.button.export' })}
            </Button>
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
      <Modal
        title={intl.formatMessage({ id: 'dataManager.export.title' })}
        open={exportDialogOpen}
        onCancel={() => setExportDialogOpen(false)}
        footer={
          <ModalFooter
            onOk={handleConfirmExport}
            onCancel={() => setExportDialogOpen(false)}
            okText={intl.formatMessage({ id: 'dataManager.button.export' })}
            okBtnProps={{ disabled: !exportFilename.trim() }}
          />
        }
      >
        <Input
          autoFocus
          aria-label={intl.formatMessage({
            id: 'dataManager.export.filename'
          })}
          placeholder={intl.formatMessage({
            id: 'dataManager.export.filename.placeholder'
          })}
          value={exportFilename}
          onChange={(event) => setExportFilename(event.target.value)}
          onPressEnter={handleConfirmExport}
        />
      </Modal>
    </>
  );
};

export default DataManager;

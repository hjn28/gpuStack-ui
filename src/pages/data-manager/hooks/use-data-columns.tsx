import { AutoTooltip, type TableColumnProps } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Button } from 'antd';
import { ListItem } from '../config/types';

interface ColumnsHookProps {
  handleViewDetail: (record: ListItem) => void;
}

const useDataColumns = ({
  handleViewDetail
}: ColumnsHookProps): TableColumnProps[] => {
  const intl = useIntl();

  return [
    {
      title: intl.formatMessage({ id: 'dataManager.table.title' }),
      dataIndex: 'title',
      key: 'title',
      hideable: false,
      minWidth: 280,
      span: 2,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'dataManager.table.handlingUnit' }),
      dataIndex: 'cbxx',
      key: 'cbxx',
      minWidth: 200,
      span: 2,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'dataManager.table.session' }),
      dataIndex: 'session',
      key: 'session',
      minWidth: 140,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'dataManager.table.delegation' }),
      dataIndex: 'delegation',
      key: 'delegation',
      minWidth: 140,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'dataManager.table.representative' }),
      dataIndex: 'representative',
      key: 'representative',
      minWidth: 140,
      render: (text: string) => <AutoTooltip ghost>{text || '-'}</AutoTooltip>
    },
    {
      title: intl.formatMessage({ id: 'common.table.operation' }),
      key: 'operation',
      dataIndex: 'operation',
      hideable: false,
      resizable: false,
      width: 120,
      render: (_text: unknown, record: ListItem) => (
        <Button
          type="link"
          size="small"
          style={{ paddingInline: 0 }}
          onClick={() => handleViewDetail(record)}
        >
          {intl.formatMessage({ id: 'common.button.detail' })}
        </Button>
      )
    }
  ];
};

export default useDataColumns;

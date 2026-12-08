import { useIntl } from '@umijs/max';
import { Descriptions, Modal, Spin } from 'antd';
import dayjs from 'dayjs';
import { DATA_TYPE_LABEL_MAP } from '../config';
import { DetailItem } from '../config/types';

interface DetailModalProps {
  open: boolean;
  loading: boolean;
  detail?: DetailItem;
  onCancel: () => void;
}

const DetailModal: React.FC<DetailModalProps> = ({
  open,
  loading,
  detail,
  onCancel
}) => {
  const intl = useIntl();

  const typeLabel = detail?.type
    ? DATA_TYPE_LABEL_MAP[detail.type]
      ? intl.formatMessage({ id: DATA_TYPE_LABEL_MAP[detail.type] })
      : detail.type
    : '-';

  const items = [
    {
      key: 'title',
      label: intl.formatMessage({ id: 'dataManager.table.title' }),
      children: detail?.title || '-'
    },
    {
      key: 'session',
      label: intl.formatMessage({ id: 'dataManager.table.session' }),
      children: detail?.session || '-'
    },
    {
      key: 'representative',
      label: intl.formatMessage({ id: 'dataManager.table.representative' }),
      children: detail?.representative || '-'
    },
    {
      key: 'type',
      label: intl.formatMessage({ id: 'dataManager.detail.type' }),
      children: typeLabel
    },
    {
      key: 'content',
      label: intl.formatMessage({ id: 'dataManager.detail.content' }),
      children: (
        <div style={{ whiteSpace: 'pre-wrap' }}>{detail?.content || '-'}</div>
      )
    },
    ...(detail?.created_at
      ? [
          {
            key: 'created_at',
            label: intl.formatMessage({ id: 'dataManager.detail.createdAt' }),
            children: dayjs(detail.created_at).format('YYYY-MM-DD HH:mm:ss')
          }
        ]
      : [])
  ];

  return (
    <Modal
      title={intl.formatMessage({ id: 'dataManager.detail.title' })}
      open={open}
      onCancel={onCancel}
      footer={null}
      width={720}
      destroyOnHidden
      styles={{ body: { maxHeight: '60vh', overflowY: 'auto' } }}
    >
      {loading ? (
        <div className="flex flex-center" style={{ minHeight: 160 }}>
          <Spin />
        </div>
      ) : (
        <Descriptions
          column={1}
          bordered
          size="middle"
          styles={{ label: { width: 120 } }}
          items={items}
        />
      )}
    </Modal>
  );
};

export default DetailModal;

import { BaseSelect } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Flex } from 'antd';
import { useState } from 'react';
import PageBox from '../_components/page-box';

type TrainingType = 'cpt' | 'sft' | 'dpo';

const TRAINING_TYPE_OPTIONS: { value: TrainingType; label: string }[] = [
  { value: 'cpt', label: 'CPT' },
  { value: 'sft', label: 'SFT' },
  { value: 'dpo', label: 'DPO' }
];

// The select is a standalone control; it does not drive the iframe.
const SFT_IFRAME_URL = 'http://172.16.125.24:18002';
// The iframe fills the viewport below the toolbar (select height + its gap).
const contentHeight = 'calc(100vh - 44px)';

const TrainingSft: React.FC = () => {
  const intl = useIntl();
  const [trainingType, setTrainingType] = useState<TrainingType>('sft');

  return (
    <PageBox>
      <Flex align="center" gap={8} style={{ marginBottom: 12 }}>
        <span>{intl.formatMessage({ id: 'trainingSft.select.label' })}</span>
        <BaseSelect
          aria-label={intl.formatMessage({ id: 'trainingSft.select.label' })}
          value={trainingType}
          options={TRAINING_TYPE_OPTIONS}
          style={{ width: 160 }}
          onChange={(value: TrainingType) => setTrainingType(value)}
        />
      </Flex>
      <iframe
        title={intl.formatMessage({ id: 'menu.trainingSft' })}
        src={SFT_IFRAME_URL}
        style={{ width: '100%', height: contentHeight, border: 0 }}
      />
    </PageBox>
  );
};

export default TrainingSft;

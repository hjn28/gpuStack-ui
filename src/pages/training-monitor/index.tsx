import { useIntl } from '@umijs/max';
import PageBox from '../_components/page-box';

const TrainingMonitor: React.FC = () => {
  const intl = useIntl();

  return (
    <PageBox>
      <iframe
        title={intl.formatMessage({ id: 'menu.trainingMonitor' })}
        src="http://172.16.125.24:9900"
        style={{ width: '100%', height: '100vh', border: 0 }}
      />
    </PageBox>
  );
};

export default TrainingMonitor;

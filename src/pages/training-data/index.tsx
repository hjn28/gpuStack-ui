import { IconFont, NoResult } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import PageBox from '../_components/page-box';

const TrainingData: React.FC = () => {
  const intl = useIntl();
  const iframeUrl = 'http://172.16.125.24:17680';

  return (
    <PageBox>
      {iframeUrl ? (
        <iframe
          title={intl.formatMessage({ id: 'menu.trainingData' })}
          src={iframeUrl}
          style={{
            width: '100%',
            height: '100vh',
            border: 0
          }}
        />
      ) : (
        <NoResult
          minHeight="100vh"
          loadend
          dataSource={[]}
          image={<IconFont type="icon-catalog" />}
          title={intl.formatMessage({ id: 'menu.trainingData' })}
          subTitle={intl.formatMessage({
            id: 'trainingData.placeholder.subTitle'
          })}
        />
      )}
    </PageBox>
  );
};

export default TrainingData;

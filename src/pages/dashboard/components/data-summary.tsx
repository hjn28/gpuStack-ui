import PieChart from '@/pages/_components/pie-chart';
import { CardWrapper } from '@gpustack/core-ui';
import { useIntl } from '@umijs/max';
import { Flex } from 'antd';
import { dataSummaryConfigs } from '../config';
import styles from './data-summary.module.less';

const DataSummary: React.FC = () => {
  const intl = useIntl();

  const chartData = dataSummaryConfigs.map((item) => ({
    name: intl.formatMessage({ id: item.label }),
    value: item.value
  }));

  return (
    <CardWrapper style={{ marginBottom: 20, paddingBlock: 16 }}>
      <Flex vertical gap={12}>
        <p className={styles.description}>
          {intl.formatMessage({ id: 'dashboard.dataSummary.description' })}
        </p>
        <Flex justify="center">
          <div className={styles.chart}>
            <PieChart
              data={chartData}
              height={240}
              totalLabel={intl.formatMessage({
                id: 'dashboard.dataSummary.totalLabel'
              })}
              totalUnit="GB"
            />
          </div>
        </Flex>
      </Flex>
    </CardWrapper>
  );
};

export default DataSummary;

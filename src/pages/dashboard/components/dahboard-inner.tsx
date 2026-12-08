import ActiveTable from './active-table';
import DataSummary from './data-summary';
import Overview from './over-view';
import SystemLoad from './system-load';
import Usage from './usage';

const Dashboard: React.FC = () => {
  return (
    <>
      <DataSummary />
      <Overview></Overview>
      <SystemLoad></SystemLoad>
      <Usage></Usage>
      <ActiveTable></ActiveTable>
    </>
  );
};

export default Dashboard;

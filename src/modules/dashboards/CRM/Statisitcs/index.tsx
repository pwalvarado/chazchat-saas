import React from 'react';
import GraphTabs from './GraphTabs';
import AppCard from '@crema/components/AppCard';

export const Statistics = ({ clientsData = [], incomeData = [], projectData = [] }) => {
  return (
    <AppCard sxStyle={{ height: 1 }}>
      <GraphTabs clientsData={clientsData} incomeData={incomeData} projectData={projectData} />
    </AppCard>
  );
};

export default Statistics;

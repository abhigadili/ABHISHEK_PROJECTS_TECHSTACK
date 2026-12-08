import { Navigate, Route, Routes } from 'react-router-dom';
import { OrgChart } from './OrgChart';
import { Structure } from './Structure';
import { Planning } from './Planning';
import { Projects } from './Projects';
import { Customers } from './Customers';
import { Resources } from './Resources';

export default function App() {
  return (
    <Routes>
      <Route path="org-chart" element={<OrgChart />} />
      <Route path="structure" element={<Structure />} />
      <Route path="planning" element={<Planning />} />
      <Route path="projects" element={<Projects />} />
      <Route path="customers" element={<Customers />} />
      <Route path="resources" element={<Resources />} />
      <Route path="*" element={<Navigate to="org-chart" replace />} />
    </Routes>
  );
}

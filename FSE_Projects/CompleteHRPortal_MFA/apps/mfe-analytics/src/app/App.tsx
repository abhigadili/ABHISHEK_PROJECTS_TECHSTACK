import { Navigate, Route, Routes } from 'react-router-dom';
import { Overview } from './Overview';
import { Builder } from './Builder';
import { StandardReports } from './StandardReports';

export default function App() {
  return (
    <Routes>
      <Route path="overview" element={<Overview />} />
      <Route path="builder" element={<Builder />} />
      <Route path="reports" element={<StandardReports />} />
      <Route path="*" element={<Navigate to="overview" replace />} />
    </Routes>
  );
}

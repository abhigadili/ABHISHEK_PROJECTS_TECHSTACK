import { Navigate, Route, Routes } from 'react-router-dom';
import { Recruitment, Onboarding } from './Recruitment';
import { Performance } from './Performance';
import { Exit } from './Exit';

export default function App() {
  return (
    <Routes>
      <Route path="recruitment" element={<Recruitment />} />
      <Route path="onboarding" element={<Onboarding />} />
      <Route path="performance" element={<Performance />} />
      <Route path="exit" element={<Exit />} />
      <Route path="*" element={<Navigate to="performance" replace />} />
    </Routes>
  );
}

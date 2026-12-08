import { Navigate, Route, Routes } from 'react-router-dom';
import { MyPay } from './MyPay';
import { PayrollAdmin } from './PayrollAdmin';

export default function App() {
  return (
    <Routes>
      <Route path="me" element={<MyPay />} />
      <Route path="admin" element={<PayrollAdmin />} />
      <Route path="*" element={<Navigate to="me" replace />} />
    </Routes>
  );
}

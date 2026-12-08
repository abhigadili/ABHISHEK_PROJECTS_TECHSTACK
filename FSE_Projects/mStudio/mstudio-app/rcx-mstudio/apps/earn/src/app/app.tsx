import { ThemeProvider } from '@lm-org/rds';
import '@lm-org/rds/css';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import PrivateRoute from '../guards/PrivateRoute';
import SimplePromotionalPolicyWizard from '../components/promotional-policy/SimplePromotionalPolicyWizard';
import LoginPage from '../pages/Login/LoginPage';
import '../index.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route 
            path="/*" 
            element={
              <PrivateRoute>
                <SimplePromotionalPolicyWizard />
              </PrivateRoute>
            } 
          />
          <Route path="/" element={<Navigate to="/earn/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

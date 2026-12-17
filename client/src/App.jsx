import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewValidation from './pages/NewValidation.jsx';
import ValidationDetail from './pages/ValidationDetail.jsx';
import SharedReport from './pages/SharedReport.jsx';
import Battles from './pages/Battles.jsx';
import BattleDetail from './pages/BattleDetail.jsx';
import Profile from './pages/Profile.jsx';

export default function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/share/:slug" element={<SharedReport />} />
          <Route path="/profile" element={ <ProtectedRoute> <Profile /> </ProtectedRoute>}/>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/new" element={<ProtectedRoute><NewValidation /></ProtectedRoute>} />
          <Route path="/validations/:id" element={<ProtectedRoute><ValidationDetail /></ProtectedRoute>} />
          <Route path="/battles" element={<ProtectedRoute><Battles /></ProtectedRoute>} />
          <Route path="/battles/:id" element={<ProtectedRoute><BattleDetail /></ProtectedRoute>} />

          <Route path="*" element={<Landing />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}

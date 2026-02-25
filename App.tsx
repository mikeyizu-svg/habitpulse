import React from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Trophies from './pages/Trophies';
import Profile from './pages/Profile';
import NewHabit from './pages/NewHabit';
import Login from './pages/Login';
import BottomNav from './components/BottomNav';
import { HabitProvider, useHabits } from './context/HabitContext';

const Layout = ({ children }: { children?: React.ReactNode }) => {
  const location = useLocation();
  // Hide bottom nav on New Habit screen and Login screen
  const showNav = location.pathname !== '/new-habit' && location.pathname !== '/login';

  return (
    <div className="flex justify-center min-h-screen bg-black">
      <div className="w-full max-w-md bg-background min-h-screen relative flex flex-col shadow-2xl overflow-hidden">
        <main className={`flex-1 overflow-y-auto no-scrollbar ${showNav ? 'pb-24' : ''}`}>
          {children}
        </main>
        {showNav && <BottomNav />}
      </div>
    </div>
  );
};

const LoadingScreen = () => (
  <div className="flex justify-center min-h-screen bg-black">
    <div className="w-full max-w-md bg-background min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-3 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        <p className="text-gray-400 text-sm font-medium">Loading HabitPulse...</p>
      </div>
    </div>
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactElement }) => {
  const { isLoggedIn, loading } = useHabits();
  if (loading) return <LoadingScreen />;
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/trophies" element={
        <ProtectedRoute>
          <Trophies />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      } />
      <Route path="/new-habit" element={
        <ProtectedRoute>
          <NewHabit />
        </ProtectedRoute>
      } />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <HabitProvider>
      <HashRouter>
        <Layout>
          <AppRoutes />
        </Layout>
      </HashRouter>
    </HabitProvider>
  );
};

export default App;
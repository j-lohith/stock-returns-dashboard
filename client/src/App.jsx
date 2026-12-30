import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { loadSampleDataset, resetDataset } from './store/actions';
import Landing from './pages/landing/Landing';
import Dashboard from './pages/dashboard/Dashboard';

export default function App() {
  const dispatch = useDispatch();
  const [view, setView] = useState('landing'); // 'landing' | 'dashboard'

  const handleOpenDashboard = useCallback(() => {
    setView('dashboard');
  }, []);

  const handleBackToLanding = useCallback(() => {
    dispatch(resetDataset());
    setView('landing');
  }, [dispatch]);

  const handleLaunchSample = useCallback(() => {
    dispatch(loadSampleDataset({ sessions: 120 }));
    setView('dashboard');
  }, [dispatch]);

  if (view === 'landing') {
    return (
      <Landing
        onOpenDashboard={handleOpenDashboard}
        onLaunchSample={handleLaunchSample}
      />
    );
  }

  return <Dashboard onBackToLanding={handleBackToLanding} />;
}

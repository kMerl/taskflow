import { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ProjectBoard from './pages/ProjectBoard';
import Toast from './components/Toast';
import './styles.css';

function AppInner() {
  const { loadProjects, selectedProject, toast } = useApp();

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        {selectedProject ? <ProjectBoard /> : <Dashboard />}
      </main>
      {toast && <Toast {...toast} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { Plus, Layers } from 'lucide-react';
import ProjectModal from './ProjectModal';

export default function Sidebar() {
  const { projects, loadProjects, selectedProject, setSelectedProject, loadProject, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);

  async function handleCreate(data) {
    try {
      await api.createProject(data);
      await loadProjects();
      showToast('Project created!');
      setShowModal(false);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Task<span>Flow</span></h1>
        <p>Project Manager</p>
      </div>

      <div className="sidebar-section" style={{ paddingBottom: '8px' }}>
        <div className="sidebar-section-label">Projects</div>
      </div>

      <div className="sidebar-projects">
        <div
          className={`project-item ${!selectedProject ? 'active' : ''}`}
          onClick={() => setSelectedProject(null)}
        >
          <Layers size={14} />
          <span className="project-item-name">All Projects</span>
          <span className="project-item-count">{projects.length}</span>
        </div>

        {projects.map(p => (
          <div
            key={p.id}
            className={`project-item ${selectedProject?.id === p.id ? 'active' : ''}`}
            onClick={() => loadProject(p.id)}
          >
            <span className="project-dot" style={{ background: p.color }} />
            <span className="project-item-name">{p.name}</span>
            <span className="project-item-count">{p.task_count}</span>
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button className="btn btn-ghost btn-full btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={14} /> New Project
        </button>
      </div>

      {showModal && (
        <ProjectModal
          onSave={handleCreate}
          onClose={() => setShowModal(false)}
        />
      )}
    </aside>
  );
}

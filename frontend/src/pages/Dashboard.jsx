import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { Plus, FolderOpen } from 'lucide-react';
import ProjectModal from '../components/ProjectModal';
import { format } from 'date-fns';

export default function Dashboard() {
  const { projects, loadProjects, loadProject, showToast } = useApp();
  const [showModal, setShowModal] = useState(false);

  const totalTasks = projects.reduce((s, p) => s + p.task_count, 0);
  const totalDone = projects.reduce((s, p) => s + p.completed_count, 0);

  async function handleCreate(data) {
    try {
      const project = await api.createProject(data);
      await loadProjects();
      showToast('Project created!');
      setShowModal(false);
      loadProject(project.id);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Good work,<br /><em>let's keep moving.</em></h2>
        <p>Here's where everything stands today.</p>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="label">Projects</div>
          <div className="value">{projects.length}</div>
          <div className="sub">active</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Tasks</div>
          <div className="value">{totalTasks}</div>
          <div className="sub">across all projects</div>
        </div>
        <div className="stat-card">
          <div className="label">Completed</div>
          <div className="value" style={{ color: 'var(--accent)' }}>{totalDone}</div>
          <div className="sub">{totalTasks ? Math.round(totalDone / totalTasks * 100) : 0}% done</div>
        </div>
      </div>

      <div className="section-header">
        <h3 className="section-title">Projects</h3>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={14} /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state">
          <FolderOpen size={36} strokeWidth={1} />
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
          <br />
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={14} /> Create Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => {
            const pct = p.task_count ? Math.round(p.completed_count / p.task_count * 100) : 0;
            return (
              <div key={p.id} className="project-card" onClick={() => loadProject(p.id)}
                style={{ '--card-color': p.color }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: p.color, borderRadius: '10px 10px 0 0' }} />
                <div className="project-card-header">
                  <span className="project-card-name">{p.name}</span>
                  <span className="project-dot" style={{ background: p.color, marginTop: 4 }} />
                </div>
                <p className="project-card-desc">{p.description || 'No description'}</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: p.color }} />
                </div>
                <div className="project-card-meta">
                  <span>{p.task_count} task{p.task_count !== 1 ? 's' : ''}</span>
                  <span>{pct}% complete</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <ProjectModal onSave={handleCreate} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}

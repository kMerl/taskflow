import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api';
import { ChevronLeft, Plus, Pencil, Trash2 } from 'lucide-react';
import TaskModal from '../components/TaskModal';
import ProjectModal from '../components/ProjectModal';
import { format, isPast, parseISO } from 'date-fns';

const COLS = [
  { id: 'todo', label: 'To Do', color: 'var(--text-3)' },
  { id: 'in_progress', label: 'In Progress', color: 'var(--orange)' },
  { id: 'done', label: 'Done', color: 'var(--accent)' },
];

export default function ProjectBoard() {
  const { selectedProject, setSelectedProject, loadProject, loadProjects, showToast } = useApp();
  const [taskModal, setTaskModal] = useState(null); // { task?, defaultStatus }
  const [editProjectModal, setEditProjectModal] = useState(false);

  const project = selectedProject;
  const tasks = project?.tasks || [];

  function tasksByStatus(status) {
    return tasks.filter(t => t.status === status);
  }

  async function handleSaveTask(data) {
    try {
      if (taskModal?.task) {
        await api.updateTask(taskModal.task.id, data);
        showToast('Task updated!');
      } else {
        await api.createTask(data);
        showToast('Task added!');
      }
      await loadProject(project.id);
      await loadProjects();
      setTaskModal(null);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.deleteTask(taskId);
      await loadProject(project.id);
      await loadProjects();
      showToast('Task deleted.');
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function handleUpdateProject(data) {
    try {
      await api.updateProject(project.id, data);
      await loadProject(project.id);
      await loadProjects();
      showToast('Project updated!');
      setEditProjectModal(false);
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function handleDeleteProject() {
    if (!window.confirm(`Delete "${project.name}" and all its tasks?`)) return;
    try {
      await api.deleteProject(project.id);
      await loadProjects();
      setSelectedProject(null);
      showToast('Project deleted.');
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  async function handleQuickStatusChange(task, newStatus) {
    try {
      await api.updateTask(task.id, { status: newStatus });
      await loadProject(project.id);
      await loadProjects();
    } catch (e) {
      showToast(e.message, 'error');
    }
  }

  return (
    <div>
      <div className="board-header">
        <div className="board-header-left">
          <div className="board-back" onClick={() => setSelectedProject(null)}>
            <ChevronLeft size={14} /> All Projects
          </div>
          <div className="board-title">
            <span className="project-dot" style={{ background: project.color, width: 12, height: 12 }} />
            {project.name}
          </div>
          {project.description && <p className="board-desc">{project.description}</p>}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditProjectModal(true)}>
            <Pencil size={13} /> Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDeleteProject}>
            <Trash2 size={13} />
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setTaskModal({})}>
            <Plus size={14} /> Add Task
          </button>
        </div>
      </div>

      <div className="board-content">
        <div className="kanban">
          {COLS.map(col => {
            const colTasks = tasksByStatus(col.id);
            return (
              <div key={col.id} className="kanban-col">
                <div className="kanban-col-header">
                  <span className="col-label" style={{ color: col.color }}>{col.label}</span>
                  <span className="col-count">{colTasks.length}</span>
                </div>
                <div className="kanban-tasks">
                  {colTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={() => setTaskModal({ task })}
                      onDelete={() => handleDeleteTask(task.id)}
                      onStatusChange={(s) => handleQuickStatusChange(task, s)}
                    />
                  ))}
                </div>
                <button
                  className="kanban-add-btn"
                  onClick={() => setTaskModal({ defaultStatus: col.id })}
                >
                  <Plus size={13} /> Add task
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {taskModal !== null && (
        <TaskModal
          task={taskModal.task}
          defaultStatus={taskModal.defaultStatus}
          projectId={project.id}
          onSave={handleSaveTask}
          onClose={() => setTaskModal(null)}
        />
      )}

      {editProjectModal && (
        <ProjectModal
          project={project}
          onSave={handleUpdateProject}
          onClose={() => setEditProjectModal(false)}
        />
      )}
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const isOverdue = task.due_date && isPast(parseISO(task.due_date)) && task.status !== 'done';

  return (
    <div className="task-card" onClick={onEdit}>
      <div className="task-card-title">{task.title}</div>
      <div className="task-card-footer">
        <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
        {task.due_date && (
          <span className={`due-badge ${isOverdue ? 'overdue' : ''}`}>
            {format(parseISO(task.due_date), 'MMM d')}
          </span>
        )}
        <span style={{ marginLeft: 'auto', display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
          {task.status !== 'done' && (
            <button
              title="Mark done"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 12, padding: '2px 4px', borderRadius: 4 }}
              onClick={() => onStatusChange('done')}
            >✓</button>
          )}
          <button
            title="Delete"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 12, padding: '2px 4px', borderRadius: 4 }}
            onClick={onDelete}
          >×</button>
        </span>
      </div>
    </div>
  );
}

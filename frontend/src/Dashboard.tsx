import { useState, useEffect } from 'react';
import { api, Task } from './api';

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const loadTasks = async () => {
    setLoading(true);
    const res = await api.tasks.list();
    setLoading(false);
    if (res.success && res.data?.tasks) {
      setTasks(res.data.tasks);
    } else {
      setMessage({ type: 'error', text: res.message || 'Failed to load tasks' });
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const showMsg = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await api.tasks.create(newTitle.trim(), newDesc.trim() || undefined);
    if (res.success) {
      setNewTitle('');
      setNewDesc('');
      setShowForm(false);
      loadTasks();
      showMsg('success', 'Task created');
    } else {
      showMsg('error', res.message || 'Create failed');
    }
  };

  const startEdit = (t: Task) => {
    setEditingId(t.id);
    setEditTitle(t.title);
    setEditDesc(t.description || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDesc('');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const res = await api.tasks.update(editingId, {
      title: editTitle.trim(),
      description: editDesc.trim() || undefined,
    });
    if (res.success) {
      cancelEdit();
      loadTasks();
      showMsg('success', 'Task updated');
    } else {
      showMsg('error', res.message || 'Update failed');
    }
  };

  const toggleComplete = async (t: Task) => {
    const res = await api.tasks.update(t.id, { completed: !t.completed });
    if (res.success) {
      loadTasks();
      showMsg('success', t.completed ? 'Marked incomplete' : 'Marked complete');
    } else {
      showMsg('error', res.message || 'Update failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this task?')) return;
    const res = await api.tasks.delete(id);
    if (res.success) {
      loadTasks();
      showMsg('success', 'Task deleted');
    } else {
      showMsg('error', res.message || 'Delete failed');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <div className="flex justify-between items-center mb-2">
          <h1 style={{ margin: 0 }}>Tasks</h1>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'New task'}
          </button>
        </div>
        {message && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}
        {showForm && (
          <form onSubmit={handleCreate} className="card" style={{ marginBottom: '1rem' }}>
            <div className="form-group">
              <label>Title</label>
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Task title"
                required
              />
            </div>
            <div className="form-group">
              <label>Description (optional)</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Description"
                rows={2}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Create task
            </button>
          </form>
        )}
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading tasks…</p>
        ) : tasks.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No tasks yet. Create one above.</p>
        ) : (
          <div>
            {tasks.map((t) => (
              <div
                key={t.id}
                className={`task-item ${t.completed ? 'completed' : ''}`}
              >
                <div style={{ flex: 1 }}>
                  {editingId === t.id ? (
                    <form onSubmit={handleUpdate}>
                      <div className="form-group">
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <textarea
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          rows={2}
                        />
                      </div>
                      <div className="flex gap-1">
                        <button type="submit" className="btn btn-primary">
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="task-title">{t.title}</div>
                      {t.description && (
                        <div className="task-meta">{t.description}</div>
                      )}
                      <div className="task-meta">
                        {t.completed ? 'Done' : 'Pending'} · {new Date(t.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex gap-1" style={{ marginTop: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => toggleComplete(t)}
                        >
                          {t.completed ? 'Undo' : 'Mark done'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => startEdit(t)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-danger"
                          onClick={() => handleDelete(t.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

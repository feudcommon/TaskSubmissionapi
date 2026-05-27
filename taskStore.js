const { v4: uuidv4 } = require('uuid');

const VALID_STATUSES = ['pending', 'in-progress', 'completed', 'cancelled'];
const VALID_PRIORITIES = ['low', 'medium', 'high', 'critical'];

// In-memory store
const tasks = new Map();

function createTask({ title, description = '', priority = 'medium', dueDate = null, tags = [] }) {
  const id = uuidv4();
  const now = new Date().toISOString();
  const task = {
    id,
    title,
    description,
    priority,
    status: 'pending',
    dueDate: dueDate || null,
    tags,
    createdAt: now,
    updatedAt: now,
  };
  tasks.set(id, task);
  return task;
}

function getAllTasks({ status, priority, tag, sortBy = 'createdAt', order = 'desc', page = 1, limit = 10 } = {}) {
  let result = Array.from(tasks.values());

  if (status) result = result.filter(t => t.status === status);
  if (priority) result = result.filter(t => t.priority === priority);
  if (tag) result = result.filter(t => t.tags.includes(tag));

  const validSort = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'title'];
  if (validSort.includes(sortBy)) {
    result.sort((a, b) => {
      const av = a[sortBy] || '';
      const bv = b[sortBy] || '';
      return order === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }

  const total = result.length;
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const start = (pageNum - 1) * limitNum;
  const paginated = result.slice(start, start + limitNum);

  return {
    data: paginated,
    meta: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  };
}

function getTaskById(id) {
  return tasks.get(id) || null;
}

function updateTask(id, updates) {
  const task = tasks.get(id);
  if (!task) return null;
  const allowed = ['title', 'description', 'priority', 'status', 'dueDate', 'tags'];
  const updated = { ...task };
  for (const key of allowed) {
    if (updates[key] !== undefined) updated[key] = updates[key];
  }
  updated.updatedAt = new Date().toISOString();
  tasks.set(id, updated);
  return updated;
}

function deleteTask(id) {
  if (!tasks.has(id)) return false;
  tasks.delete(id);
  return true;
}

function getStats() {
  const all = Array.from(tasks.values());
  const byStatus = VALID_STATUSES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
  const byPriority = VALID_PRIORITIES.reduce((acc, p) => ({ ...acc, [p]: 0 }), {});
  for (const t of all) {
    if (byStatus[t.status] !== undefined) byStatus[t.status]++;
    if (byPriority[t.priority] !== undefined) byPriority[t.priority]++;
  }
  const now = new Date();
  const overdue = all.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed' && t.status !== 'cancelled').length;
  return { total: all.length, byStatus, byPriority, overdue };
}

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask, getStats, VALID_STATUSES, VALID_PRIORITIES };
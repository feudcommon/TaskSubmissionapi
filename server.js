const express = require('express');
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getStats,
} = require('./taskStore');
const {
  createTaskRules,
  updateTaskRules,
  idParamRule,
  listQueryRules,
} = require('./validate');

const app = express();
app.use(express.json());

app.post('/tasks', createTaskRules, (req, res) => {
  const { title, description, priority, dueDate, tags } = req.body;
  const task = createTask({ title, description, priority, dueDate, tags });
  res.status(201).json({ success: true, data: task });
});

app.get('/tasks', listQueryRules, (req, res) => {
  const { status, priority, tag, page, limit, sortBy, order } = req.query;
  const tasks = getAllTasks({ status, priority, tag, page, limit, sortBy, order });
  res.json({ success: true, data: tasks.data, meta: tasks.meta });
});

app.get('/tasks/:id', idParamRule, (req, res) => {
  const task = getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  res.json({ success: true, data: task });
});

app.put('/tasks/:id', updateTaskRules, (req, res) => {
  const task = updateTask(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  res.json({ success: true, data: task });
});

app.delete('/tasks/:id', idParamRule, (req, res) => {
  const deleted = deleteTask(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  res.json({ success: true });
});

app.get('/tasks/stats', (req, res) => {
  res.json({ success: true, data: getStats() });
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`TaskSubmissionapi server listening on http://localhost:${port}`);
});

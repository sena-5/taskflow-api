const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'tasks.json');
const UPDATABLE_FIELDS = ['title', 'description', 'status', 'priority', 'assignee'];

let writeQueue = Promise.resolve();

/**
 * Reads all tasks from the JSON data file.
 * Returns an empty array if the file does not exist yet.
 */
async function readTasks() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

/**
 * Persists the tasks array to the JSON data file using a serialized write queue
 * to prevent concurrent write corruption.
 */
function writeTasks(tasks) {
  const nextWrite = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf8');
  });
  writeQueue = nextWrite.catch(() => {});
  return nextWrite;
}

/**
 * Generates the next sequential numeric ID based on existing tasks.
 */
function getNextId(tasks) {
  if (tasks.length === 0) return 1;
  const maxId = tasks.reduce((max, task) => {
    const numericId = Number(task.id);
    return Number.isFinite(numericId) && numericId > max ? numericId : max;
  }, 0);
  return maxId + 1;
}

/**
 * Returns all tasks.
 */
async function getAllTasks() {
  return readTasks();
}

/**
 * Finds and returns a single task by its ID, or null if not found.
 */
async function getTaskById(id) {
  const tasks = await readTasks();
  return tasks.find((task) => String(task.id) === String(id)) || null;
}

/**
 * Creates a new task and saves it to the JSON store.
 */
async function createTask(payload) {
  const tasks = await readTasks();
  const now = new Date().toISOString();

  const newTask = {
    id: getNextId(tasks),
    title: String(payload.title).trim(),
    description: payload.description !== undefined ? String(payload.description).trim() : '',
    status: payload.status !== undefined ? String(payload.status).trim() : 'pending',
    priority: payload.priority !== undefined ? String(payload.priority).trim() : 'medium',
    assignee: payload.assignee !== undefined && payload.assignee !== null
      ? String(payload.assignee).trim()
      : null,
    createdAt: now,
    updatedAt: now
  };

  tasks.push(newTask);
  await writeTasks(tasks);
  return newTask;
}

/**
 * Updates an existing task by ID. Returns the updated task or null if not found.
 */
async function updateTask(id, payload) {
  const tasks = await readTasks();
  const index = tasks.findIndex((task) => String(task.id) === String(id));

  if (index === -1) {
    return null;
  }

  const existing = tasks[index];
  const updated = { ...existing };

  for (const field of UPDATABLE_FIELDS) {
    if (payload[field] !== undefined) {
      if (field === 'assignee' && payload[field] === null) {
        updated[field] = null;
      } else {
        updated[field] = String(payload[field]).trim();
      }
    }
  }

  updated.updatedAt = new Date().toISOString();
  tasks[index] = updated;
  await writeTasks(tasks);
  return updated;
}

/**
 * Deletes a task by ID. Returns the deleted task or null if not found.
 */
async function deleteTask(id) {
  const tasks = await readTasks();
  const index = tasks.findIndex((task) => String(task.id) === String(id));

  if (index === -1) {
    return null;
  }

  const [deletedTask] = tasks.splice(index, 1);
  await writeTasks(tasks);
  return deletedTask;
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};

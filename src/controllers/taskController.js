const taskService = require('../services/taskService');

/**
 * GET /tasks - Lists all tasks.
 */
async function getAllTasks(req, res, next) {
  try {
    const tasks = await taskService.getAllTasks();
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /tasks/:id - Returns details of a specific task.
 */
async function getTaskById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: `ID '${req.params.id}' ile eşleşen görev bulunamadı.`
      });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /tasks - Creates a new task.
 */
async function createTask(req, res, next) {
  try {
    if (!req.body || !req.body.title || String(req.body.title).trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Görev başlığı (title) alanı zorunludur.'
      });
    }

    const newTask = await taskService.createTask(req.body);
    res.status(201).json({
      success: true,
      message: 'Görev başarıyla oluşturuldu.',
      data: newTask
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /tasks/:id & PATCH /tasks/:id - Updates an existing task.
 */
async function updateTask(req, res, next) {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Güncelleme için en az bir alan gönderilmelidir.'
      });
    }

    if (req.body.title !== undefined && String(req.body.title).trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Görev başlığı (title) boş bırakılamaz.'
      });
    }

    const updatedTask = await taskService.updateTask(req.params.id, req.body);
    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: `ID '${req.params.id}' ile eşleşen görev bulunamadı.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Görev başarıyla güncellendi.',
      data: updatedTask
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /tasks/:id - Deletes a task by ID.
 */
async function deleteTask(req, res, next) {
  try {
    const deletedTask = await taskService.deleteTask(req.params.id);
    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: `ID '${req.params.id}' ile eşleşen görev bulunamadı.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Görev başarıyla silindi.',
      data: deletedTask
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};

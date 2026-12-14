const express = require('express');
const logger = require('./middlewares/logger');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

// Parse incoming JSON payloads
app.use(express.json());

// Log every API request (method, endpoint, timestamp)
app.use(logger);

// Health / API info route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    name: 'TASKFLOW API',
    description: 'Görev ve Proje Yönetim Sistemi REST API',
    endpoints: {
      listTasks: 'GET /tasks',
      getTask: 'GET /tasks/:id',
      createTask: 'POST /tasks',
      updateTask: 'PUT /tasks/:id',
      deleteTask: 'DELETE /tasks/:id'
    }
  });
});

// Task CRUD routes
app.use('/tasks', taskRoutes);

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `İstek yapılan endpoint bulunamadı: ${req.method} ${req.originalUrl}`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Geçersiz JSON formatı gönderildi.'
    });
  }

  console.error('Beklenmeyen sunucu hatası:', err);
  res.status(500).json({
    success: false,
    message: 'Sunucu tarafında beklenmeyen bir hata oluştu.'
  });
});

module.exports = app;

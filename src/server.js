const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`TASKFLOW API sunucusu http://localhost:${PORT} adresinde çalışıyor.`);
});

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const app = require('../src/app');

const DATA_FILE = path.join(__dirname, '..', 'src', 'data', 'tasks.json');
const LOG_FILE = path.join(__dirname, '..', 'logs', 'requests.log');

let server;
let baseUrl;
let originalTasksBackup = null;
let originalLogBackup = null;

async function readIfExists(filePath) {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

async function restoreOrRemove(filePath, backupContent) {
  if (backupContent === null) {
    await fs.rm(filePath, { force: true });
    return;
  }
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, backupContent, 'utf8');
}

describe('TASKFLOW API - CRUD, Hata Yönetimi ve Logger Testleri', () => {
  before(async () => {
    originalTasksBackup = await readIfExists(DATA_FILE);
    originalLogBackup = await readIfExists(LOG_FILE);

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    // Wait briefly for fire-and-forget logger writes to flush before restoring.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await restoreOrRemove(DATA_FILE, originalTasksBackup);
    await restoreOrRemove(LOG_FILE, originalLogBackup);
  });

  it('GET / -> API bilgi ve endpoint özetini 200 ile döner', async () => {
    const res = await fetch(`${baseUrl}/`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.name, 'TASKFLOW API');
    assert.ok(body.endpoints);
  });

  it('GET /tasks -> mevcut görevleri ve doğru count değerini döner', async () => {
    const res = await fetch(`${baseUrl}/tasks`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.equal(body.count, body.data.length);
  });

  it('POST -> GET/:id -> PUT -> PATCH -> DELETE tam CRUD akışı çalışır ve dosyaya yazılır', async () => {
    // 1. POST /tasks (tam payload)
    const createRes = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Entegrasyon Test Görevi',
        description: 'CRUD akışını uçtan uca doğrula.',
        status: 'pending',
        priority: 'high',
        assignee: 'sena'
      })
    });
    const created = await createRes.json();
    assert.equal(createRes.status, 201);
    assert.equal(created.success, true);
    assert.equal(typeof created.data.id, 'number');
    assert.equal(created.data.title, 'Entegrasyon Test Görevi');
    assert.ok(created.data.createdAt);
    assert.ok(created.data.updatedAt);

    const createdId = created.data.id;

    // 2. GET /tasks/:id
    const detailRes = await fetch(`${baseUrl}/tasks/${createdId}`);
    const detail = await detailRes.json();
    assert.equal(detailRes.status, 200);
    assert.equal(detail.data.id, createdId);
    assert.equal(detail.data.assignee, 'sena');

    // 3. PUT /tasks/:id (kısmi güncelleme + id/createdAt koruma)
    const putRes = await fetch(`${baseUrl}/tasks/${createdId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 99999,
        createdAt: '1999-01-01T00:00:00.000Z',
        status: 'in-progress',
        priority: 'medium'
      })
    });
    const updated = await putRes.json();
    assert.equal(putRes.status, 200);
    assert.equal(updated.data.id, createdId);
    assert.equal(updated.data.createdAt, created.data.createdAt);
    assert.equal(updated.data.status, 'in-progress');
    assert.equal(updated.data.priority, 'medium');
    assert.equal(updated.data.title, 'Entegrasyon Test Görevi');

    // 4. PATCH /tasks/:id
    const patchRes = await fetch(`${baseUrl}/tasks/${createdId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'completed' })
    });
    const patched = await patchRes.json();
    assert.equal(patchRes.status, 200);
    assert.equal(patched.data.status, 'completed');

    // 5. DELETE /tasks/:id
    const delRes = await fetch(`${baseUrl}/tasks/${createdId}`, {
      method: 'DELETE'
    });
    const deleted = await delRes.json();
    assert.equal(delRes.status, 200);
    assert.equal(deleted.data.id, createdId);

    // 6. Silinen kayıt tekrar çağrıldığında 404 dönmeli
    const afterDelRes = await fetch(`${baseUrl}/tasks/${createdId}`);
    assert.equal(afterDelRes.status, 404);
  });

  it('POST /tasks -> sadece title verildiğinde varsayılan alanları atar', async () => {
    const res = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '  Minimal Görev  ' })
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.data.title, 'Minimal Görev');
    assert.equal(body.data.description, '');
    assert.equal(body.data.status, 'pending');
    assert.equal(body.data.priority, 'medium');
    assert.equal(body.data.assignee, null);

    await fetch(`${baseUrl}/tasks/${body.data.id}`, { method: 'DELETE' });
  });

  it('Negatif senaryolar -> 400 ve 404 hatalarını düzgün döndürür', async () => {
    // Eksik title
    const missingTitle = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'Başlıksız görev' })
    });
    assert.equal(missingTitle.status, 400);

    // Boşluk title
    const blankTitle = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '   ' })
    });
    assert.equal(blankTitle.status, 400);

    // Bozuk JSON
    const badJson = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"title": "bozuk",}'
    });
    assert.equal(badJson.status, 400);

    // Boş PUT gövdesi
    const emptyPut = await fetch(`${baseUrl}/tasks/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    assert.equal(emptyPut.status, 400);

    // Olmayan görev ID
    const notFoundTask = await fetch(`${baseUrl}/tasks/999999`);
    assert.equal(notFoundTask.status, 404);

    // Tanımsız endpoint
    const notFoundRoute = await fetch(`${baseUrl}/olmayan-endpoint`);
    assert.equal(notFoundRoute.status, 404);
  });

  it('Logger middleware -> istekleri logs/requests.log dosyasına kaydeder', async () => {
    const markerPath = '/tasks?loggerCheck=1';
    await fetch(`${baseUrl}${markerPath}`);
    await new Promise((resolve) => setTimeout(resolve, 100));

    const logContent = await fs.readFile(LOG_FILE, 'utf8');
    assert.match(logContent, /\[\d{4}-\d{2}-\d{2}T.*Z\] GET \/tasks\?loggerCheck=1/);
  });
});

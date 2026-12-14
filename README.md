# TASKFLOW — Görev ve Proje Yönetim Sistemi API

Node.js ve Express.js kullanılarak geliştirilmiş RESTful Görev ve Proje Yönetim Sistemi backend uygulamasıdır.

---

## Özellikler (Zorunlu Kapsam)

- **Tam CRUD Operasyonları:** Görev ekleme, listeleme, detay görüntüleme, güncelleme ve silme
- **Modüler Mimari:** `routes`, `controllers`, `services`, `middlewares` ve `data` katmanları
- **JSON Veri Yönetimi:** Harici veritabanı gerektirmeden `src/data/tasks.json` üzerinde kalıcı veri saklama
- **Temel Logger Middleware:** Tüm istekleri (`zaman damgası`, `method`, `endpoint`) konsola ve `logs/requests.log` dosyasına kayıt altına alma

---

## Gereksinimler

- [Node.js](https://nodejs.org/) (v18 veya üzeri önerilir)
- npm (Node.js ile birlikte gelir)
- Test için [Postman](https://www.postman.com/) (opsiyonel)

---

## Kurulum ve Çalıştırma

### 1. Projeyi İndirin

```bash
git clone <repo-url>
cd taskflow-api
```

### 2. Bağımlılıkları Kurun

```bash
npm install
```

### 3. Sunucuyu Başlatın

Normal başlatma:

```bash
npm start
```

Geliştirme modunda (dosya değişikliklerinde otomatik yeniden başlatma) çalıştırmak için:

```bash
npm run dev
```

Sunucu varsayılan olarak **`http://localhost:3000`** adresinde çalışır. Farklı bir port için `PORT` ortam değişkeni tanımlanabilir:

```powershell
$env:PORT=4000; npm start
```

---

## API Kullanımı ve Örnek İstekler

### 1. Tüm Görevleri Listeleme
- **İstek:** `GET http://localhost:3000/tasks`
- **Yanıt (`200 OK`):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "id": 1,
      "title": "Backend API Altyapısını Kur",
      "description": "Node.js ve Express.js kullanarak temel proje iskeletini ve routing yapısını oluştur.",
      "status": "completed",
      "priority": "high",
      "assignee": "musa",
      "createdAt": "2026-12-14T09:00:00.000Z",
      "updatedAt": "2026-12-14T11:30:00.000Z"
    }
  ]
}
```

### 2. Belirli Bir Görevin Detayını Getirme
- **İstek:** `GET http://localhost:3000/tasks/1`
- **Yanıt (`200 OK`):** İlgili görev nesnesi (`404 Not Found` bulunamazsa).

### 3. Yeni Görev Oluşturma
- **İstek:** `POST http://localhost:3000/tasks`
- **Body (`raw` -> `JSON`):**
```json
{
  "title": "Veritabanı Şemasını Tasarla",
  "description": "Görev ve kullanıcı tablolarını planla.",
  "status": "pending",
  "priority": "high",
  "assignee": "musa"
}
```
- **Yanıt (`201 Created`):** Oluşturulan görev nesnesi.

### 4. Görev Güncelleme
- **İstek:** `PUT http://localhost:3000/tasks/1` (veya `PATCH`)
- **Body (`raw` -> `JSON`):**
```json
{
  "status": "completed",
  "priority": "medium"
}
```
- **Yanıt (`200 OK`):** Güncellenmiş görev nesnesi.

### 5. Görev Silme
- **İstek:** `DELETE http://localhost:3000/tasks/1`
- **Yanıt (`200 OK`):** Silinen görev bilgisi ve onay mesajı.

---

## Test Etme

### 1. Postman ile Test

`postman/TaskFlow.postman_collection.json` dosyasını Postman içerisine **Import** ederek hazır CRUD, JSON Body ve hata doğrulama isteklerini çalıştırabilirsiniz. Test ekran görüntülerini `screenshots/` klasörüne ekleyebilirsiniz.

### 2. Otomatik API Testleri

Node.js'in yerleşik test çalıştırıcısı ile tüm CRUD, hata (`400`/`404`) ve logger testlerini çalıştırmak için:

```bash
npm test
```

---

## Teslimat Belgeleri

- **Proje Tanıtım Dokümanı:** [docs/PROJE_TANITIM.md](docs/PROJE_TANITIM.md)
- **Kurulum Notu:** `README.md`
- **Postman Koleksiyonu:** [postman/TaskFlow.postman_collection.json](postman/TaskFlow.postman_collection.json)
- **Test Ekran Görüntüleri:** `screenshots/`

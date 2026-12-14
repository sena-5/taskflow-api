# TASKFLOW — Görev ve Proje Yönetim Sistemi API

**Proje Tanıtım Dokümanı**

---

## 1. Projenin Amacı

**TASKFLOW**, Node.js ve Express.js kullanılarak geliştirilen, tamamen **REST API** prensiplerine uygun bir **Görev ve Proje Yönetim Sistemi** backend servisidir. Bu proje kapsamında ekip içerisindeki görevlerin oluşturulması, listelenmesi, detaylarının görüntülenmesi, güncellenmesi ve silinmesi (CRUD) süreçlerinin standart HTTP metotları ile yönetilmesi hedeflenmiştir.

---

## 2. Proje Senaryosu

Bir yazılım şirketi, ekip içerisindeki görevleri, yürütülen projeleri ve çalışanların sorumluluklarını tek bir merkezi sistem üzerinden takip etmek istemektedir. Geliştirilen REST API sayesinde:

- Yöneticiler ve ekip üyeleri yeni görevler oluşturabilir,
- Görevleri ilgili çalışanlara (`assignee`) atayabilir,
- Görevlerin durumunu (`status`: `pending`, `in-progress`, `completed`) ve önceliğini (`priority`: `low`, `medium`, `high`) takip edip güncelleyebilir,
- Tamamlanan veya iptal edilen görevleri sistemden kaldırabilir,
- Sisteme gelen tüm API istekleri merkezi **Logger Middleware** ile kayıt altına alınır.

---

## 3. Sistem Mimarisi ve Veri Modeli

### 3.1. Katmanlı Klasör Yapısı

```text
taskflow-api/
├── src/
│   ├── server.js               # Sunucu başlangıç noktası (PORT dinleme)
│   ├── app.js                  # Express uygulama yapılandırması ve middleware tanımı
│   ├── middlewares/
│   │   └── logger.js           # Tüm API isteklerini loglayan temel middleware
│   ├── routes/
│   │   └── taskRoutes.js       # /tasks CRUD rota tanımları
│   ├── controllers/
│   │   └── taskController.js   # HTTP istek/yanıt yönetimi
│   ├── services/
│   │   └── taskService.js      # JSON dosya okuma/yazma ve iş mantığı
│   └── data/
│       └── tasks.json          # Görev verilerinin saklandığı JSON veri deposu
├── logs/
│   └── requests.log            # İstek loglarının kaydedildiği dosya
├── docs/
│   └── PROJE_TANITIM.md        # Proje tanıtım dokümanı
├── postman/
│   └── TaskFlow.postman_collection.json
├── screenshots/                # Postman test ekran görüntüleri
├── tests/
│   └── api.test.js             # Otomatik API ve logger entegrasyon testleri
├── package.json
└── README.md
```

### 3.2. Görev (Task) Veri Modeli

Her görev nesnesi JSON formatında aşağıdaki alanlarla saklanır:

| Alan | Tip | Açıklama | Varsayılan Değer |
| :--- | :--- | :--- | :--- |
| `id` | Number | Görevin benzersiz kimlik numarası | Otomatik artan |
| `title` | String | Görev başlığı *(zorunlu)* | — |
| `description` | String | Görev açıklaması | `""` |
| `status` | String | Görev durumu (`pending`, `in-progress`, `completed`) | `"pending"` |
| `priority` | String | Öncelik seviyesi (`low`, `medium`, `high`) | `"medium"` |
| `assignee` | String \| null | Görevin atandığı çalışan | `null` |
| `createdAt` | String (ISO 8601) | Oluşturulma tarihi | Otomatik |
| `updatedAt` | String (ISO 8601) | Son güncelleme tarihi | Otomatik |

---

## 4. API Endpoint Listesi

| İşlem | HTTP Metodu | Endpoint | Açıklama |
| :--- | :--- | :--- | :--- |
| API Bilgisi | `GET` | `/` | Sunucu durumu ve endpoint özetini döner |
| Görev Listeleme | `GET` | `/tasks` | Sistemdeki tüm görevleri listeler |
| Görev Detayı | `GET` | `/tasks/:id` | Belirtilen ID'ye sahip görevin detayını döner |
| Görev Ekleme | `POST` | `/tasks` | Yeni bir görev oluşturur (`201 Created`) |
| Görev Güncelleme | `PUT` / `PATCH` | `/tasks/:id` | Mevcut bir görevin bilgilerini günceller |
| Görev Silme | `DELETE` | `/tasks/:id` | Belirtilen ID'ye sahip görevi sistemden siler |

---

## 5. Temel Middleware: Logger

Sistemde `src/middlewares/logger.js` içerisinde tanımlanan middleware, uygulamaya gelen her isteği yakalayarak aşağıdaki formatta hem **konsola** hem de **`logs/requests.log`** dosyasına kaydeder:

```text
[2026-12-14T14:20:00.000Z] GET /tasks
[2026-12-14T14:20:15.120Z] POST /tasks
```

# QA Management System — Base Knowledge Document

> **Tech Stack:** Django (Backend) · Vue.js (Frontend) · MongoDB (Database) · Microsoft Teams (Notification)
> **Version:** 1.0 | **Last Updated:** 2026-04-16

---

## 1. TỔNG QUAN HỆ THỐNG

### 1.1 Mục đích
Hệ thống quản lý Q&A (QA Management System) hỗ trợ quy trình trao đổi, theo dõi và giải quyết các câu hỏi giữa các thành viên trong dự án phần mềm, bao gồm: **Tester**, **BRSE** (Bridge System Engineer), **Customer** (các bác), và **PM** (Project Manager).

### 1.2 Actors & Vai trò

| Actor | Mô tả |
|-------|-------|
| **PM** | Quản lý dự án, có toàn quyền trên hệ thống |
| **BRSE** | Kỹ sư cầu nối, dịch thuật và chuyển tiếp QA giữa Tester và Customer |
| **Customer** | Khách hàng, tiếp nhận và trả lời QA bằng tiếng Nhật |
| **Tester** | Người kiểm thử, tạo và theo dõi QA |

### 1.3 Phân quyền tổng quát

| Quyền | PM | BRSE | Customer | Tester |
|-------|:--:|:----:|:--------:|:------:|
| Xem tất cả QA của tất cả project | ✅ | ✅ | ✅ | ✅ |
| Sửa QA của project không tham gia | ✅ | ✅ | ✅ | ❌ |
| Tạo project | ✅ | ❌ | ❌ | ✅ |
| Xóa QA (chỉ draft) | ✅ | ✅ | ✅ | ✅* |
| Toàn quyền hệ thống | ✅ | ❌ | ❌ | ❌ |

> ⚠️ *Tester chỉ được xóa QA đang ở trạng thái `draft-tester`*
> ⚠️ *QA đã `closed` không được sửa bởi bất kỳ ai*

---

## 2. DATA MODEL (MongoDB)

### 2.1 Collection: `users`

```json
{
  "_id": ObjectId,
  "account": "string (unique)",
  "password": "string (hashed)",
  "name": "string",
  "role": "enum: [pm, brse, customer, tester]",
  "created_at": "datetime"
}
```

### 2.2 Collection: `projects`

```json
{
  "_id": ObjectId,
  "project_name": "string (required, unique)",
  "start_date": "datetime (required)",
  "end_date": "datetime (required)",
  "brse": "ObjectId → users",
  "customer": "ObjectId → users",
  "deadline_qa": "datetime (optional)",
  "members": ["ObjectId → users"],
  "created_by": "ObjectId → users",
  "created_at": "datetime"
}
```

### 2.3 Collection: `qa`

```json
{
  "_id": ObjectId,
  "status": "enum (xem bảng trạng thái bên dưới)",
  "qa_type": "ObjectId → templates | 'other'",
  "datetime_created": "datetime (auto-gen)",
  "user_question": "string (account name của tester)",
  "brse": "ObjectId → users (role: brse)",
  "project_id": "ObjectId → projects",
  "project_name": "string",
  "sheet_name": "string",
  "account_used": "string (sharepoint links + số thứ tự)",
  "question_vi": "string",
  "question_ja": "string (điền bởi BRSE)",
  "datetime_translated": "datetime",
  "datetime_answered": "datetime",
  "answer_ja": "string",
  "answer_vi": "string",
  "request_name": "string",
  "request_url": "string",
  "evidence_tester_ids": ["ObjectId → evidence"],
  "evidence_customer_ids": ["ObjectId → evidence"],
  "priority": "enum: [Low, Medium, High]",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### 2.4 Collection: `evidence`

```json
{
  "_id": ObjectId,
  "type": "enum: [QA, Answer]",
  "steps": [
    {
      "step_order": "number",
      "description_vi": "string",
      "description_ja": "string",
      "image_url": "string"
    }
  ],
  "created_at": "datetime"
}
```

### 2.5 Collection: `templates`

```json
{
  "_id": ObjectId,
  "name": "string",
  "content": "string (pre-filled text hiển thị sẵn trong input)",
  "created_by": "ObjectId → users",
  "created_at": "datetime"
}
```

### 2.6 Collection: `history_logs`

```json
{
  "_id": ObjectId,
  "qa_id": "ObjectId → qa",
  "changed_by": "ObjectId → users",
  "changed_at": "datetime",
  "field_changed": "string",
  "old_value": "any",
  "new_value": "any"
}
```

---

## 3. TRẠNG THÁI QA (State Machine)

### 3.1 Bảng trạng thái

| Status | Mô tả | Actor có thể chuyển |
|--------|-------|-------------------|
| `draft-tester` | Tester lưu nháp | Tester |
| `new-tester` | Tester gửi QA chính thức | Tester |
| `draft-brse` | BRSE lưu nháp bản dịch | BRSE |
| `new-brse` | BRSE hoàn thành dịch, gửi customer | BRSE |
| `draft-customer` | Customer lưu nháp câu trả lời | Customer |
| `customer-answered` | Customer đã trả lời | Customer |
| `brse-answered` | BRSE đã dịch câu trả lời sang tiếng Việt | BRSE |
| `tester-checking` | Tester đang kiểm tra câu trả lời | Tester |
| `again-tester` | Tester yêu cầu làm lại (gửi về BRSE) | Tester |
| `again-brse` | BRSE yêu cầu Customer trả lời lại | BRSE |
| `closed` | QA đã đóng (không được sửa) | Tester/PM |

### 3.2 State Transition Diagram

```
[Tester tạo QA]
      │
      ├── [Save Draft] ──→ draft-tester
      │                        │
      └── [Save]               │ [Update/Save]
           │                   ↓
           └──────────→ new-tester
                              │
                    [BRSE dịch tiếng Nhật]
                              │
                    ┌─────────┴──────────┐
                [Draft]              [Save]
                    ↓                   ↓
               draft-brse ────→  new-brse
                                      │
                          [Customer nhận & trả lời]
                                      │
                          ┌───────────┴──────────┐
                       [Draft]               [Save]
                          ↓                     ↓
                    draft-customer ──→ customer-answered
                                              │
                                  [BRSE dịch câu trả lời]
                                              │
                                        brse-answered
                                              │
                                  [Tester nhận & kiểm tra]
                                              │
                          ┌───────────────────┤
                          │                   │
                   [Hài lòng]         [Chưa hài lòng]
                          │                   │
                    tester-checking      again-tester
                          │                   │
                       [Đóng]       [BRSE nhận & xử lý]
                          │                   │
                       closed           again-brse
                                             │
                                    [gửi lại Customer]
                                             │
                                      new-brse (vòng lặp)
```

---

## 4. FLOW LOGIC CHI TIẾT THEO ACTOR

### 4.1 Flow của Tester

#### Tạo QA mới
1. Tester điền `project_name` hoặc `sheet_name`
2. **Kiểm tra project tồn tại:**
   - **Chưa tồn tại** → Redirect sang màn **Tạo Project**, pre-fill thông tin đã nhập
   - **Đã tồn tại** → Redirect sang màn **Tạo QA** của project đó, pre-fill: `project_name`, `sheet_name`, `request_name`, `request_url`
3. Tester điền các trường còn lại
4. Tester chọn BRSE từ dropdown (validate: account phải tồn tại trong DB với role `brse`)
5. Tester upload Evidence: mỗi step gồm `description_vi` + `image`
   - `description_ja` để trống (BRSE điền sau)
6. Nhấn **Save Draft** → status = `draft-tester`
7. Nhấn **Save** → status = `new-tester` → gửi thông báo cho BRSE

#### Xem các danh sách QA
- **QA đang cần phản hồi:** filter status = `brse-answered` của project Tester tham gia
- **QA đã gửi:** filter `user_question` = account Tester hiện tại
- **QA chưa dịch:** filter status = `new-tester`, BRSE = BRSE của Tester

#### Update QA
- Từ `brse-answered` → `tester-checking` (đang kiểm tra)
- Từ `tester-checking` → `closed` (đồng ý đóng)
- Từ `tester-checking` → `again-tester` → **phải thông báo cho BRSE**

#### Xóa QA
- Chỉ xóa được khi status = `draft-tester`
- Các trạng thái khác: không được xóa

---

### 4.2 Flow của BRSE

#### Dịch QA (Tester → Customer)
1. Xem danh sách QA có status = `new-tester`
2. Mở QA, điền `question_ja` (tiếng Nhật)
3. Điền `description_ja` cho từng step của Evidence tester
4. Nhấn **Draft** → status = `draft-brse`
5. Nhấn **Save** → status = `new-brse` → gửi thông báo cho Customer

#### Dịch trả lời (Customer → Tester)
1. Xem danh sách QA có status = `customer-answered`
2. Mở QA, điền `answer_vi` (tiếng Việt)
3. Điền `description_vi` cho Evidence customer nếu có
4. Nhấn **Save** → status = `brse-answered` → gửi thông báo cho Tester

#### Xử lý again-brse
1. Xem danh sách QA có status = `again-brse`
2. Gửi lại cho Customer → chuyển về `new-brse`

#### Chỉnh sửa QA đã gửi
- BRSE có thể sửa QA/Answer **dù đã gửi**
- Sau khi sửa → gửi thông báo lại cho cả Tester và Customer

---

### 4.3 Flow của Customer

#### Trả lời QA
1. Xem danh sách QA: status = `new-brse` hoặc `again-brse`, filter theo account Customer
2. Mở QA, điền `answer_ja` (tiếng Nhật)
3. Điền nội dung Evidence customer nếu cần
4. Nhấn **Draft** → status = `draft-customer`
5. Nhấn **Save** → status = `customer-answered` → gửi thông báo cho BRSE

---

### 4.4 Chức năng chung (tất cả roles)

#### Search / Filter QA
| Filter | Giá trị |
|--------|---------|
| Trạng thái QnA | dropdown (tất cả status) |
| Loại QA | dropdown từ template |
| URL | text search |
| Tên request | text search |
| Owner (user_question) | dropdown / text |
| Khoảng thời gian | date range picker |

#### Template QA
- **Tạo template:** nhập `name` + `content` (pre-fill text)
- **Sửa template:** cập nhật name/content
- **Xóa template:** xóa mềm hoặc cứng (cần confirm)
- **Hiển thị:** khi tạo QA, chọn loại → nội dung template tự điền vào input

#### History Log
- Ghi log **chỉ khi QA thực sự thay đổi** (không log khi không có thay đổi)
- Mỗi lần thay đổi ghi: `qa_id`, `changed_by`, `changed_at`, `field_changed`, `old_value`, `new_value`
- Hiển thị log theo `qa_id`

#### Notification (In-app)
- Thông báo hiển thị tại **góc phải màn hình**
- Click vào thông báo → xem chi tiết → vào màn **View QA**
- Badge counter số thông báo chưa đọc

---

## 5. NOTIFICATION SYSTEM

### 5.1 In-app Notifications

| Sự kiện | Người nhận |
|---------|-----------|
| Tester tạo QA mới (`new-tester`) | BRSE phụ trách |
| BRSE gửi QA cho Customer (`new-brse`) | Customer |
| Customer trả lời (`customer-answered`) | BRSE |
| BRSE dịch xong câu trả lời (`brse-answered`) | Tester |
| Tester gửi `again-tester` | BRSE |
| BRSE gửi `again-brse` | Customer |
| BRSE sửa QA/Answer đã gửi | Tester + Customer |

### 5.2 Teams Daily Notification (Webhook)

**Lịch:** Hàng ngày lúc **6:00 sáng**

**Nội dung thông báo Teams:**
```
📋 Daily QA Summary - [Ngày]

Project: [Tên Project]
  • New QA: X
  • Again QA: Y
  • Answered (chờ xem): Z

📌 Chi tiết:
  - Cần kiểm tra (brse-answered): [danh sách tester]
  - Cần trả lời (new-brse/again-brse): [danh sách customer]
```

---

## 6. API ENDPOINTS (Django REST Framework)

### Auth
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/auth/login/` | Đăng nhập |
| POST | `/api/auth/logout/` | Đăng xuất |

### Projects
| Method | Endpoint | Mô tả | Roles |
|--------|----------|-------|-------|
| GET | `/api/projects/` | Danh sách project | All |
| POST | `/api/projects/` | Tạo project | PM, Tester |
| GET | `/api/projects/{id}/` | Chi tiết project | All |
| PUT | `/api/projects/{id}/` | Cập nhật project | PM |

### QA
| Method | Endpoint | Mô tả | Roles |
|--------|----------|-------|-------|
| GET | `/api/qa/` | Danh sách QA (có filter) | All |
| POST | `/api/qa/` | Tạo QA | Tester |
| GET | `/api/qa/{id}/` | Chi tiết QA | All |
| PUT | `/api/qa/{id}/` | Cập nhật QA | Theo role |
| DELETE | `/api/qa/{id}/` | Xóa QA | draft-tester only |
| GET | `/api/qa/{id}/history/` | Lịch sử thay đổi | All |
| PATCH | `/api/qa/{id}/status/` | Chuyển trạng thái | Theo role |

### Templates
| Method | Endpoint | Mô tả | Roles |
|--------|----------|-------|-------|
| GET | `/api/templates/` | Danh sách template | All |
| POST | `/api/templates/` | Tạo template | All |
| PUT | `/api/templates/{id}/` | Cập nhật template | All |
| DELETE | `/api/templates/{id}/` | Xóa template | All |

### Evidence
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/evidence/` | Upload evidence mới |
| PUT | `/api/evidence/{id}/` | Cập nhật evidence |

### Notifications
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/notifications/` | Lấy thông báo của user |
| PATCH | `/api/notifications/{id}/read/` | Đánh dấu đã đọc |

---

## 7. PHÂN TÍCH LOGIC & CÁC VẤN ĐỀ CẦN LƯU Ý

### 7.1 ✅ Logic hợp lý

- **Flow dịch thuật rõ ràng:** Tester (VI) → BRSE dịch sang (JA) → Customer (JA) → BRSE dịch sang (VI) → Tester — Đây là quy trình chuẩn cho mô hình offshore.
- **Draft ở mọi bước:** Mọi actor đều có thể lưu nháp trước khi gửi chính thức, tránh mất dữ liệu.
- **again-tester/again-brse:** Hỗ trợ vòng lặp làm lại — cần thiết trong thực tế.
- **History log chỉ ghi khi có thay đổi:** Tránh log rác.
- **Closed = không được sửa:** Bảo toàn tính toàn vẹn dữ liệu.

### 7.2 ⚠️ Vấn đề cần làm rõ / đề xuất bổ sung

#### 1. Quyền xóa QA draft-tester
- **Hiện tại:** Mô tả nói "chỉ Tester xóa draft-tester", nhưng phần permission nói PM có full quyền.
- **Đề xuất:** PM có thể xóa mọi QA ở trạng thái draft. Tester chỉ xóa draft của chính mình.

#### 2. Chuyển trạng thái `again-tester` → `again-brse`
- **Vấn đề:** Từ `again-tester`, BRSE xử lý và chuyển sang `again-brse` để gửi lại Customer. Nhưng trạng thái trung gian khi BRSE đang xử lý chưa được định nghĩa.
- **Đề xuất:** Thêm trạng thái `processing-brse` hoặc tái sử dụng `draft-brse` khi BRSE tiếp nhận `again-tester`.

#### 3. Notification khi BRSE sửa QA đã gửi
- **Vấn đề:** BRSE có thể sửa QA bất kỳ lúc nào sau khi đã gửi. Cần xác định: sửa trường nào thì thông báo ai?
- **Đề xuất:** Nếu sửa `question_ja`/Evidence → thông báo Customer. Nếu sửa `answer_vi`/Evidence → thông báo Tester.

#### 4. Tạo project từ màn tạo QA
- **Vấn đề:** Khi Tester nhập project chưa tồn tại → redirect sang tạo project. Sau khi tạo xong, cần tự động quay lại màn tạo QA với thông tin đã pre-fill.
- **Đề xuất:** Dùng query params hoặc session/store để giữ dữ liệu QA đang nhập dở.

#### 5. Deadline QA
- **Vấn đề:** Trường `deadline_qa` trong project là optional, nhưng chưa có logic xử lý khi deadline đến (reminder, escalate...).
- **Đề xuất:** Tích hợp vào Daily Teams notification: cảnh báo QA gần deadline hoặc quá hạn.

#### 6. Ai là Customer trong project?
- **Vấn đề:** Một project có thể có nhiều Customer. Thông báo và filter "theo account của customer" cần xác định rõ.
- **Đề xuất:** Project lưu danh sách `customers: [ObjectId]`, QA khi tạo `new-brse` sẽ thông báo tất cả customer trong project đó.

#### 7. Evidence customer ID
- **Vấn đề:** `evidence_customer_ids` trong QA nhưng không rõ Customer điền evidence hay BRSE điền thay.
- **Đề xuất:** Customer tự điền evidence vào `answer_ja`. BRSE khi dịch sẽ cập nhật `description_vi` trong cùng evidence document.

#### 8. Cách viết QA theo các bác
- **Vấn đề:** Feature "Cách viết QA theo các bác" trong chức năng chung chưa được mô tả chi tiết.
- **Đề xuất:** Đây có thể là trang hướng dẫn/wiki tĩnh hoặc liên kết đến template. Cần làm rõ với team.

---

## 8. FRONTEND SCREENS (Vue.js)

### 8.1 Danh sách màn hình

| Screen | Route | Actor |
|--------|-------|-------|
| Login | `/login` | All |
| Dashboard / Home | `/` | All |
| Danh sách QA | `/qa` | All |
| Chi tiết / View QA | `/qa/:id` | All |
| Tạo QA | `/qa/create` | Tester |
| Sửa QA | `/qa/:id/edit` | Theo role |
| Danh sách Project | `/projects` | All |
| Tạo Project | `/projects/create` | PM, Tester |
| Chi tiết Project | `/projects/:id` | All |
| Danh sách Template | `/templates` | All |
| Tạo/Sửa Template | `/templates/create`, `/templates/:id/edit` | All |
| Lịch sử QA | `/qa/:id/history` | All |
| Notifications | `/notifications` | All |

### 8.2 Component chính

- `QAStatusBadge` — hiển thị badge màu theo status
- `QAFilterBar` — thanh filter/search
- `EvidenceUploader` — upload step + image
- `NotificationBell` — icon chuông + badge + dropdown
- `ProjectSelector` — autocomplete chọn project
- `BRSESelector` — dropdown chọn BRSE (validate role)
- `HistoryTimeline` — hiển thị lịch sử thay đổi

---

## 9. BACKEND ARCHITECTURE (Django)

### 9.1 Apps

```
backend/
├── apps/
│   ├── auth/          # Login, logout, JWT
│   ├── users/         # User model, permissions
│   ├── projects/      # Project CRUD
│   ├── qa/            # QA CRUD, status transitions
│   ├── evidence/      # Evidence upload
│   ├── templates/     # QA template CRUD
│   ├── notifications/ # In-app notifications
│   ├── history/       # Change history logs
│   └── scheduler/     # Daily Teams webhook (celery beat)
├── core/
│   ├── permissions.py # Custom DRF permissions
│   └── utils.py
└── settings/
```

### 9.2 Permission Classes (DRF)

```python
# permissions.py

class IsPMOrReadOnly(BasePermission): ...
class IsProjectMember(BasePermission): ...
class IsQAOwnerOrBRSE(BasePermission): ...
class CanEditQA(BasePermission):
    """Block edit nếu status == 'closed'"""
    def has_object_permission(self, request, view, obj):
        if obj.status == 'closed':
            return False
        ...
```

### 9.3 Celery Task (Daily Notification)

```python
# scheduler/tasks.py

@app.task
def send_daily_teams_summary():
    """Chạy lúc 6:00 sáng mỗi ngày"""
    projects = Project.objects.all()
    for project in projects:
        qa_stats = QA.objects.filter(project=project).aggregate(...)
        send_teams_webhook(webhook_url, format_message(project, qa_stats))
```

---

## 10. CHECKLIST TRIỂN KHAI

### Phase 1 — Core
- [ ] Auth (login/logout, JWT)
- [ ] User model + roles
- [ ] Project CRUD
- [ ] QA CRUD (Tester flow)
- [ ] QA Status machine cơ bản
- [ ] Template CRUD

### Phase 2 — BRSE & Customer Flow
- [ ] BRSE dịch QA (Tester → Customer)
- [ ] Customer trả lời QA
- [ ] BRSE dịch câu trả lời (Customer → Tester)
- [ ] Evidence upload + update

### Phase 3 — Notifications & History
- [ ] In-app notification system
- [ ] History log
- [ ] Again-tester / again-brse flow

### Phase 4 — Teams & Polish
- [ ] Daily Teams webhook (Celery Beat)
- [ ] Search/Filter nâng cao
- [ ] Permission edge cases
- [ ] Deadline QA reminder

---

*Document này được tạo tự động từ file note.txt — dùng làm base knowledge để bắt đầu code.*

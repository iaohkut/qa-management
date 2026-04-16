# CLAUDE.md — QA Management System

> Đây là file hướng dẫn dành cho Claude Code.
> Tài liệu đặc tả đầy đủ nằm tại: `docs/SPEC.md`

---

## 1. PROJECT OVERVIEW

Hệ thống quản lý Q&A nội bộ cho quy trình offshore. 4 actors: **Tester**, **BRSE**, **Customer**, **PM**.
QA đi qua pipeline dịch thuật: Tester (VI) → BRSE → Customer (JA) → BRSE → Tester (VI).

---

## 2. TECH STACK

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11 · Django 4.x · Django REST Framework |
| Frontend | Vue 3 · Composition API · Pinia · Vue Router 4 |
| Database | MongoDB · Djongo hoặc MongoEngine |
| Task Queue | Celery · Celery Beat (daily cron) |
| Notification | Teams Webhook (HTTP POST) |
| Auth | JWT (djangorestframework-simplejwt) |

---

## 3. PROJECT STRUCTURE

```
qa-management/
├── CLAUDE.md                  ← file này
├── docs/
│   └── SPEC.md                ← đặc tả đầy đủ (đọc khi cần chi tiết)
├── backend/
│   ├── manage.py
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── dev.py
│   │   │   └── prod.py
│   │   ├── urls.py
│   │   └── celery.py
│   ├── apps/
│   │   ├── auth_app/          # login, logout, JWT
│   │   ├── users/             # User model, roles
│   │   ├── projects/          # Project CRUD
│   │   ├── qa/                # QA CRUD + state machine
│   │   ├── evidence/          # Evidence upload
│   │   ├── templates_qa/      # QA templates
│   │   ├── notifications/     # In-app notifications
│   │   ├── history/           # Change logs
│   │   └── scheduler/         # Celery tasks (daily Teams notify)
│   └── core/
│       ├── permissions.py
│       ├── mixins.py
│       └── utils.py
└── frontend/
    ├── src/
    │   ├── main.js
    │   ├── router/index.js
    │   ├── stores/            # Pinia stores
    │   ├── api/               # axios instances per resource
    │   ├── views/
    │   │   ├── auth/
    │   │   ├── qa/
    │   │   ├── projects/
    │   │   ├── templates/
    │   │   └── notifications/
    │   └── components/
    │       ├── common/
    │       └── qa/
    └── public/
```

---

## 4. CORE RULES — LUÔN TUÂN THỦ

### 4.1 QA Status Machine
- Chỉ được chuyển status theo đúng transition trong `docs/SPEC.md` mục 3.2
- **Không bao giờ** cho phép sửa QA khi `status == "closed"`
- Validate transition trong `qa/services.py`, không validate trong view

### 4.2 Permissions
- Mọi permission check phải qua class trong `core/permissions.py`
- Tester **không được** sửa QA của project mà họ không phải member
- Chỉ được xóa QA khi `status == "draft-tester"`
- PM có full quyền trên mọi resource

### 4.3 History Log
- Ghi log **chỉ khi field thực sự thay đổi** (so sánh old vs new value)
- Dùng signal Django hoặc override `save()` trong model QA
- Không ghi log khi save draft mà không có thay đổi thực sự

### 4.4 Notification
- Mỗi lần chuyển status hợp lệ → gọi `notifications/services.py::create_notification()`
- Bảng trigger đầy đủ xem `docs/SPEC.md` mục 5.1
- Teams webhook chạy qua Celery Beat lúc **6:00 sáng** hàng ngày

---

## 5. CODING CONVENTIONS

### Backend (Django)
- Fat service, thin view: logic nghiệp vụ vào `services.py`, view chỉ gọi service
- Mỗi app có: `models.py` · `serializers.py` · `views.py` · `services.py` · `permissions.py` · `urls.py`
- Dùng `ModelViewSet` khi CRUD đơn giản, `APIView` khi cần control flow
- Tên biến: `snake_case`. Tên class: `PascalCase`
- Mọi API trả về format: `{ "success": bool, "data": ..., "message": str }`

### Frontend (Vue 3)
- Dùng `<script setup>` cho mọi component
- State global dùng Pinia, không dùng Vuex
- Mỗi resource có file riêng trong `src/api/` (vd: `src/api/qa.js`)
- Tên component: `PascalCase.vue`. Tên file view: `PascalCase.vue`
- Tên store: `useXxxStore` (vd: `useQAStore`, `useProjectStore`)

### MongoDB / Models
- Mọi model đều có `created_at` và `updated_at` (auto)
- ObjectId reference dùng `ReferenceField` (MongoEngine) hoặc `CharField` lưu string ID
- Không lưu plain-text password — dùng `make_password` / `check_password` của Django

---

## 6. KEY DATA SHAPES

### QA Status Enum
```python
# apps/qa/constants.py
class QAStatus(models.TextChoices):
    DRAFT_TESTER     = "draft-tester"
    NEW_TESTER       = "new-tester"
    DRAFT_BRSE       = "draft-brse"
    NEW_BRSE         = "new-brse"
    DRAFT_CUSTOMER   = "draft-customer"
    CUSTOMER_ANSWERED = "customer-answered"
    BRSE_ANSWERED    = "brse-answered"
    TESTER_CHECKING  = "tester-checking"
    AGAIN_TESTER     = "again-tester"
    AGAIN_BRSE       = "again-brse"
    CLOSED           = "closed"
```

### Valid Transitions
```python
# apps/qa/constants.py
VALID_TRANSITIONS = {
    "draft-tester":      ["new-tester"],
    "new-tester":        ["draft-brse"],
    "draft-brse":        ["new-brse"],
    "new-brse":          ["draft-customer", "again-brse"],
    "draft-customer":    ["customer-answered"],
    "customer-answered": ["brse-answered"],
    "brse-answered":     ["tester-checking"],
    "tester-checking":   ["closed", "again-tester"],
    "again-tester":      ["draft-brse"],
    "again-brse":        ["new-brse"],
    "closed":            [],  # terminal state
}
```

### User Roles
```python
class UserRole(models.TextChoices):
    PM       = "pm"
    BRSE     = "brse"
    CUSTOMER = "customer"
    TESTER   = "tester"
```

---

## 7. WORKFLOW KHI NHẬN TASK

1. **Đọc task** → xác định thuộc app nào, actor nào
2. **Tra `docs/SPEC.md`** nếu cần chi tiết flow hoặc data model
3. **Tạo/sửa theo thứ tự:** `models` → `services` → `serializers` → `views` → `urls`
4. **Với frontend:** `api/` → `store` → `view` → `component`
5. **Không tự ý thêm field** vào model nếu không có trong SPEC — hỏi lại trước

---

## 8. QUICK REFERENCE

| Cần gì | Xem ở đâu |
|--------|----------|
| Flow chi tiết từng actor | `docs/SPEC.md` mục 4 |
| State transition diagram | `docs/SPEC.md` mục 3.2 |
| MongoDB schema đầy đủ | `docs/SPEC.md` mục 2 |
| API endpoints | `docs/SPEC.md` mục 6 |
| Danh sách màn hình Vue | `docs/SPEC.md` mục 8 |
| Các vấn đề logic cần clarify | `docs/SPEC.md` mục 7.2 |

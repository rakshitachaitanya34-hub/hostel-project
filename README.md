# Hostel Management System — Setup Guide

## Tech Stack
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** PHP 8.1 (sessions)
- **Database:** MySQL via WAMP / XAMPP / MAMP

> ⚠️ WAMP is Windows-only. On **Mac**, use [XAMPP](https://www.apachefriends.org/) or [MAMP](https://www.mamp.info/).

---

## Step 1 — Database Setup

1. Start WAMP/XAMPP and open **phpMyAdmin** → `http://localhost/phpmyadmin`
2. Import the SQL file:  
   `database/hostel_db.sql`
3. This creates the `hostel_db` database with `admins` + `students` tables and a seed admin.

**Default login credentials:**
| Email | Password |
|-------|----------|
| `admin@hostel.edu` | `admin@123` |

---

## Step 2 — Backend Setup

### Copy to WAMP www folder
```
Copy the entire `backend/` folder to:
  C:\wamp64\www\hostel\backend\       (Windows / WAMP)
  /Applications/XAMPP/htdocs/hostel/backend/  (Mac / XAMPP)
```

### Install PhpSpreadsheet (for Excel upload)
```bash
cd backend/
composer install
```
> If Composer is not installed: https://getcomposer.org/

### Enable `mod_headers` in WAMP (for CORS)
- Click WAMP tray icon → Apache → Apache Modules → `headers_module` ✓

### Verify backend is running
Open `http://localhost/hostel/backend/api/login.php` — should return a JSON error (method check).

---

## Step 3 — Frontend Setup

```bash
cd frontend/
npm install       # already done
npm run dev       # starts on http://localhost:5173
```

The Vite dev server proxies all `/api/*` calls to `http://localhost/hostel/backend/api/`.

---

## File Structure
```
Hostel Project/
├── backend/
│   ├── api/
│   │   ├── login.php
│   │   ├── logout.php
│   │   ├── students.php       ← GET all (search + pagination)
│   │   ├── student.php        ← GET/PUT single
│   │   ├── upload_excel.php   ← POST bulk import
│   │   └── upload_photo.php   ← POST student photo
│   ├── config/db.php
│   ├── middleware/auth.php
│   ├── uploads/photos/        ← auto-created on first upload
│   └── composer.json
├── database/
│   └── hostel_db.sql
└── frontend/
    ├── src/
    │   ├── api/index.js
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── StudentDetail.jsx
    │   └── components/
    │       ├── Sidebar.jsx
    │       ├── StudentTable.jsx
    │       ├── Pagination.jsx
    │       ├── StatCard.jsx
    │       ├── ExcelUploadModal.jsx
    │       └── EditStudentModal.jsx
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Excel Upload Format

Row 1 must contain column headers (case-insensitive, flexible matching):

| USN | Name | Email | Phone | Branch | Year | Room Number | Floor | Block | Permanent Address | City | Distance | Parent Name | Parent Contact |
|-----|------|-------|-------|--------|------|-------------|-------|-------|-------------------|------|----------|-------------|----------------|
| 1GS21CS001 | Ananya Sharma | ... | ... | CSE | 2 | 201 | 2 | A | ... | ... | 120 km | ... | ... |

- Duplicate USNs are **updated** (not duplicated)
- New USNs are **inserted**
- Result shows: inserted count, updated count, row-level errors

---

## Pages

| Route | Description |
|-------|-------------|
| `/login` | Admin login |
| `/` | Student table (search, pagination, Excel upload) |
| `/student/:id` | Full student profile + edit + photo upload |

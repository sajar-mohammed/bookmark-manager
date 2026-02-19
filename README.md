# 📌 Bookmark Manager

A simple real-time bookmark manager built using **Next.js (App Router)**, **Supabase**, and **Tailwind CSS**.

🔗 **Live URL:**  
https://bookmark-manager-five-iota.vercel.app

📦 **GitHub Repository:**  
https://github.com/sajar-mohammed/bookmark-manager

---

## 🚀 Tech Stack

- **Next.js (App Router)**
- **Supabase**
  - Authentication (Google OAuth)
  - PostgreSQL Database
  - Realtime subscriptions
- **Tailwind CSS**
- **Framer Motion** (UI animations)
- **Vercel** (Deployment)

---

# ✅ Assignment Requirements & Implementation

### 1️⃣ Google OAuth Authentication (No Email/Password)

- Implemented using **Supabase Authentication**
- Only Google OAuth enabled
- Production OAuth configured via:
  - Supabase Site URL
  - Supabase Redirect URLs
  - Google Cloud Authorized Origins

---

### 2️⃣ Add Bookmark (Title + URL)

- Users can add bookmarks with:
  - Title
  - URL
- Basic form validation implemented
- URL validated using `new URL()`
- Data stored in Supabase `bookmarks` table

---

### 3️⃣ Private Bookmarks Per User

- Each bookmark stores `user_id`
- Supabase Row Level Security (RLS) ensures:
  - Users can only read/write their own bookmarks
- Realtime events filtered per authenticated user

---

### 4️⃣ Real-Time Updates (No Page Refresh)

- Implemented using **Supabase Realtime**
- Subscribed to `postgres_changes`
- Handles:
  - INSERT
  - DELETE
- Works across multiple browser tabs instantly

---

### 5️⃣ Delete Bookmarks

- Users can delete their own bookmarks
- Optimistic UI update implemented
- Smooth exit animation using Framer Motion

---

### 6️⃣ Deployed on Vercel

- Connected GitHub repository to Vercel
- Environment variables configured:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Production OAuth fully working

---

# 🎨 UI & UX Enhancements

- Clean two-column responsive layout
- Fixed form section with scrollable bookmark list
- Smooth add/delete animations
- Empty state illustration
- Favicon preview for saved URLs
- Improved spacing and visual hierarchy

---

# 🧠 Problems Faced & Solutions

### 🔹 OAuth Not Working in Production
**Issue:** `redirect_uri_mismatch` error  
**Solution:**  
Configured:
- Supabase Site URL
- Supabase Redirect URLs
- Google Cloud Authorized Origins

---

### 🔹 Realtime Delete Not Updating UI
**Issue:** Deleted bookmark remained until refresh  
**Solution:**  
- Added DELETE listener via Supabase Realtime
- Implemented optimistic UI update

---

### 🔹 Layout Animation Felt Jumpy
**Issue:** Items moved awkwardly when adding/deleting  
**Solution:**  
- Used `layout="position"` in Framer Motion
- Added `AnimatePresence mode="popLayout"`
- Tuned transition timing for smoother movement

---

### 🔹 Scroll Behavior Issue
**Issue:** Entire container scrolling instead of list only  
**Solution:**  
- Used `flex-1`
- Applied `overflow-y-auto`
- Structured layout properly

---

# 📂 Project Structure
app/
├── layout.tsx
├── page.tsx
├── globals.css
lib/
├── supabaseClient.ts

## 👨‍💻 Author

**Sajar Mohammed**
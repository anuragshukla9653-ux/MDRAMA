# 💊 Smart Medicine Reminder and Health Monitoring System

A full-stack MERN (MongoDB, Express, React, Node.js) web application designed to help patients manage daily prescriptions, set automated dose reminders, track vital health biometrics, monitor adherence trends via interactive charts, and link caregivers for emergency support.

---

## 🏗️ Application Architecture

```text
                    SMART MEDICINE & HEALTH SYSTEM
                              │
                 ┌────────────┴────────────┐
                 │                         │
             FRONTEND                  BACKEND
             React.js (Vite)          Node.js + Express
                 │                         │
          ┌──────┴──────┐            ┌─────┴──────────┐
          │             │            │                │
       Dashboard    Medicine UI    REST APIs      Node-Cron Scheduler
          │             │            │                │
          └──────┬──────┘            │                │
                 │                   │                │
              Axios ────────────────►│                │
                                     │                │
                                  MongoDB        Notification
                                     │
                         ┌───────────┼───────────┐
                         │           │           │
                       Users      Medicines   Health Records
```

---

## 🌟 Key Features

1. **🔐 Authentication & JWT Auth**: User Registration, Secure Login, Profile Management, Emergency Contacts.
2. **💊 Medicine Management (CRUD)**: Schedule prescriptions, set dosage quantities, custom alarm times, and low stock inventory warnings.
3. **⏰ Automated Reminder Engine & Scheduler**: Node-cron background job scanning upcoming dose slots every minute with Web Audio/Visual alerts.
4. **📝 Medication History Logs**: Action logging for `Taken`, `Missed`, or `Skipped` doses with daily adherence score calculation (e.g. 80%).
5. **❤️ Health Biometrics Monitoring**: Log Blood Pressure (Systolic/Diastolic), Fasting/Post-meal Blood Sugar, Heart Rate (BPM), Body Temperature, Weight, and SpO2.
6. **📈 Interactive Health Charts**: Powered by Recharts to display 7-day vital health trends and blood pressure analytics.
7. **👨‍👩‍👦 Caregiver & Doctor Link**: Delegate read access and automated missed dose notifications to family members or physicians.
8. **🎨 Glassmorphism Medical UI**: Styled with dark medical theme, responsive navigation sidebar, dynamic status badges, and audio chime alerts.

---

## 📁 Directory Layout

```text
MDRAMA/
├── client/                      # React Frontend (Vite + Recharts + Lucide Icons)
│   ├── src/
│   │   ├── components/          # Navbar, Sidebar, Cards, Modals, Loaders
│   │   ├── context/             # AuthContext state management
│   │   ├── hooks/               # useAuth, useMedicines, useHealth
│   │   ├── pages/               # Dashboard, Medicines, AddMedicine, History, Health, Caregiver, Profile
│   │   ├── services/            # Axios API wrappers (auth, medicine, health, caregiver)
│   │   ├── App.jsx              # React routes & global layout
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Custom CSS Tokens & Glassmorphism styles
│   └── vite.config.js
│
├── server/                      # Node.js + Express REST API Backend
│   ├── src/
│   │   ├── config/              # MongoDB connection & Env config
│   │   ├── controllers/         # Auth, Medicine, Health, Reminder, Caregiver controllers
│   │   ├── jobs/                # Node-Cron background schedule scheduler
│   │   ├── middleware/          # JWT Protection & Error Handlers
│   │   ├── models/              # User, Medicine, MedicineLog, HealthRecord, Caregiver Mongoose schemas
│   │   ├── routes/              # Express API endpoints
│   │   ├── services/            # Reminder & Notification services
│   │   ├── app.js               # Express application
│   │   └── server.js            # Server entry point
│   └── .env
│
└── package.json                 # Root script runner
```

---

## 🚀 Quick Start Guide

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
*The server will start on `http://localhost:5000` and attempt connection to `mongodb://127.0.0.1:27017/smart_health_db`.*

### 2. Start the React Frontend
```bash
cd client
npm install
npm run dev
```
*The React app will launch on `http://localhost:3000` with automatic API proxying.*

---

## ⚡ Demo Quick Test Mode
- The application includes an **interactive demo mode fallback**. Even if a local MongoDB service is not running, you can log in, test medicine schedules, log health vitals, and press the **"Test Reminder Alarm"** button on the top Navbar to test real-time sound and visual alarm popups!

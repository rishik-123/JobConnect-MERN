# 🚀 JobConnect Pro — Full-Stack MERN Talent Acquisition & Student Portal

JobConnect Pro is a modern, high-performance **MERN Stack Talent Acquisition & Professional Networking Platform**. It connects student developers with corporate recruiters and administrators through skill profiling, PDF resume viewing, corporate company management, candidate shortlisting, and automated real-time email notifications.

---

## 🌐 Live Deployment

- **Live Application URL**: [https://job-connct-mern.vercel.app](https://job-connct-mern.vercel.app)
- **Admin Authentication Portal**: [https://job-connct-mern.vercel.app/admin/login](https://job-connct-mern.vercel.app/admin/login)

---

## ✨ Features Overview

### 🎓 Student / Candidate Portal
- **JWT Authentication & Profile Management**: Secure registration and login for student developers.
- **Skill Profiling & Resume Upload**: Drag-and-drop PDF/DOC resume upload with technical skillset tagging (`React`, `Node.js`, `Python`, etc.).
- **Portfolio Dashboard**:
  - **Shortlisted Hero Banner**: Displays real-time recruitment shortlist status when selected by a company.
  - **Recruiter Notifications**: Live feed of shortlist alerts and interview updates.
  - **Connected Colleagues**: Peer networking and connection requests.
- **Achievements Manager**: Upload certification proofs and track competitive achievements.
- **Hackathons Hub**: Browse and register for global coding challenges and hackathons.

### 🛡️ Executive Admin Command Center (`/admin`)
- **Dedicated Admin Authentication Gateway (`/admin/login`)**:
  - Distinct login portal requiring Admin Credentials + Admin Security Passcode (`admin123secret` or `ADMIN123`).
- **Executive Metrics Command Center**:
  - Real-time platform metrics: Total Registered Users, Resumes in Vault, Companies Registered, and Shortlisted Candidates.
- **Corporate Company Registration**:
  - Register and manage corporate hiring entities (Name, Industry, Headquarters Location, Website, Description).
- **Candidate Resume Vault & PDF Previewer**:
  - Filter and view all candidates who uploaded resumes.
  - Live candidate search by name, email, or skill keywords.
  - Built-in PDF Resume Viewer Modal for inline resume evaluation.
- **Candidate Shortlisting & Automated Gmail Dispatch**:
  - Shortlist candidates for registered companies with custom position titles and recruiter notes.
  - Automated real-time email notifications sent to candidate Gmail inboxes via **Nodemailer (Gmail SMTP)**.
- **Hackathon Publisher**: Create and publish global coding challenges.

---

## 🛠️ Technology Stack

| Component | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 8, React Router DOM v6, Lucide React Icons, Vanilla CSS (Glassmorphism & Executive Dark Theme), Canvas API |
| **Backend** | Node.js, Express 5, MongoDB Atlas, Mongoose 9, Nodemailer, JWT (JSON Web Tokens), Bcrypt, Multer (File Uploads), Helmet, Cors, Rate Limit |
| **Integrations** | Gmail SMTP (Nodemailer), Stripe Checkout API |

---

## 📁 Repository Structure

```
JobConnect-MERN/
├── backend/
│   ├── .env                      # Environment configurations (Mongo URI, Email credentials, JWT Secret)
│   ├── index.js                  # Main Express Server, API routes, Nodemailer setup
│   ├── models.js                 # Mongoose schemas (User, Company, Achievement, Hackathon)
│   ├── import.js                 # Initial CSV database import script
│   └── uploads/                  # Uploaded PDF resumes and certificates
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Footer, Antigravity Canvas
│   │   ├── context/              # AuthContext (JWT & Admin authentication state)
│   │   ├── pages/                # AdminPanel, AdminLogin, Dashboard, UploadResume, Network, etc.
│   │   ├── App.jsx               # Route protections (PrivateRoute, AdminRoute)
│   │   └── index.css             # Design tokens & Executive dark mode glassmorphism
│   ├── index.html
│   └── vite.config.js
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MongoDB Atlas database cluster

---

### 1. Environment Setup

Create a `.env` file inside the `backend/` directory:

```env
PORT=3000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=jobconnect-secret-key-12345
ADMIN_SECRET_KEY=admin123secret

# Nodemailer Email Configuration
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_16_letter_google_app_password
```

> 🔑 **Note on Gmail App Passwords**: Generate a 16-letter App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) under 2-Step Verification.

---

### 2. Backend Installation & Server Launch

```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start development server
npm run dev
```

The backend server will run on `http://localhost:3000`.

---

### 3. Frontend Installation & Client Launch

Open a new terminal window:

```powershell
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

The frontend client will run on `http://localhost:5173`.

---

## 🔐 Admin Portal Credentials

- **Admin Login Portal**: `http://localhost:5173/admin/login`
- **Default Email**: `admin@jobconnect.com`
- **Default Password**: `admin123`
- **Admin Security Passcode**: `admin123secret` *(or `ADMIN123`)*

---

## 📧 Email Notification Preview

When an Admin shortlists a candidate:
1. The candidate's record is marked as `isShortlisted = true` in MongoDB Atlas.
2. An in-app notification is pushed to the candidate's dashboard feed.
3. Nodemailer dispatches an official HTML email with recruiter notes directly to the candidate's registered Gmail address.

---

## 📜 License

This project is open-source and available under the [ISC License](LICENSE).

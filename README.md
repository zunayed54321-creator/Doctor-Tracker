# Doctor Tracker - Healthcare Management System

A modern, full-stack healthcare management platform built to help clinics and hospitals manage doctors, patients, and daily operations from one place.

Doctor Tracker provides an easy-to-use dashboard where administrators can manage doctor information, register patients, assign patients to doctors, monitor workloads, and view important operational statistics.

The project is built with **Next.js, Node.js, Express, TypeScript, and MongoDB**, following a clean and scalable client-server architecture.

---

## Project Overview

**Project Name:** Doctor Tracker  
**Project Type:** Full-Stack Web Application  
**Category:** Healthcare Management System  
**Frontend:** Next.js  
**Backend:** Node.js & Express.js  
**Database:** MongoDB  

### Project Objective

The goal of this project is to build a centralized healthcare management system that makes everyday administrative tasks easier.

The system focuses on three main areas:

- **Doctor Management:** Add, update, view, and manage doctor profiles.
- **Patient Management:** Register patients and manage their information.
- **Patient Assignment:** Assign patients to doctors and keep track of their workloads.

It also includes an administrative dashboard to help monitor important information and overall activity.

---

## Key Features

### 1. Admin Dashboard
- View important statistics and key performance indicators.
- Monitor doctor and patient information.
- View patient distribution and doctor workloads.
- Track recent activities.

- <img width="1555" height="746" alt="image" src="https://github.com/user-attachments/assets/80e256fb-663a-421b-8ab9-3a2dbea8af9f" />


### 2. Doctor Management
- Add new doctors.
- Update doctor profiles.
- View doctor details.
- Manage doctor availability and assigned patients.

### 3. Patient Management
- Register new patients.
- View and update patient records.
- Search and manage patient information.
- Browse patient records with pagination.

- <img width="1027" height="722" alt="image" src="https://github.com/user-attachments/assets/0dcca332-6b52-4b64-a5a1-3a441c884cfd" />


### 4. Patient Assignment
- Assign patients to doctors.
- Manage existing assignments.
- Keep doctor and patient information synchronized.
- Automatically update related dashboard statistics.

### 5. Authentication & Security
- Secure administrator login.
- JWT-based authentication.
- Protected API routes.
- Password hashing.
- Token revocation during logout.
- Input validation and request rate limiting.

### 6. Responsive Design
- Clean and user-friendly interface.
- Desktop and mobile support.
- Responsive dashboard and management pages.

---

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Data Fetching | TanStack Query |
| Authentication | JWT |
| API | REST API |
| Testing | Vitest |
| Package Manager | npm |

---

## Project Structure

The project is divided into two main parts:

```text
Doctor-Tracker/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── ...
│   ├── tests/
│   ├── package.json
│   └── .env.example
│
├── app/
├── components/
├── hooks/
├── services/
├── lib/
├── public/
├── package.json
├── .env.example
└── README.md
```

*Note: This is a simplified overview of the main project directories.*

---

## Getting Started

Follow these steps to run the project locally.

### Requirements

Make sure you have installed:

- Node.js (v18 or later)
- npm or Bun
- MongoDB (local or MongoDB Atlas)

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd Doctor-Tracker
```

### Step 2: Set Up the Backend

Open a terminal and navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file using the `.env.example` template.

Configure the following environment variables:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:3000
```

Start the backend server:

```bash
npm run dev
```

### Step 3: Set Up the Frontend

Open another terminal and navigate to the project root.

Install dependencies:

```bash
npm install
```

Create a `.env.local` file and add:

```env
NEXT_PUBLIC_API_URL= https://doctor-tracker-backend-phew.onrender.com
```

Start the frontend:

```bash
npm run dev
```

### Step 4: Open the Application

Once both servers are running, open:

- **Frontend:** https://doctor-tracker-kohl-tau.vercel.app
- **Backend API:** https://doctor-tracker-backend-phew.onrender.com
- **API Health Check:** http://localhost:5000/api/health

---

## System Architecture

Doctor Tracker uses a separate frontend and backend structure.

```text
             ADMINISTRATOR
                    |
                    v
          NEXT.JS FRONTEND
                    |
                    v
          API SERVICE LAYER
                    |
               REST API
                    |
                    v
           EXPRESS BACKEND
                    |
          -------------------
          |        |        |
       Routes  Services  Middleware
          |        |        |
          ---------|---------
                    |
                    v
                MONGODB
```

### How It Works

1. The administrator interacts with the frontend.
2. The frontend sends requests to the backend through REST APIs.
3. The backend validates requests and handles authentication.
4. Business logic is processed through the service layer.
5. MongoDB stores and retrieves the application data.
6. The frontend displays the updated information.

TanStack Query is used to manage API data, caching, and automatic updates.

---

## Security & Development Practices
The project follows several important development practices:

- Separate frontend and backend applications.
- Organized controllers, services, routes, and models.
- JWT-based authentication.
- Protected API endpoints.
- Centralized error handling.
- Input validation and sanitization.
- Request rate limiting.
- Token revocation for secure logout.
- Automated API testing with Vitest.

---

## Screenshots

Screenshots of the application will be added here.

### Desktop View

| Dashboard | Doctor Management |
|---|---|
| Add dashboard screenshot here | Add doctor page screenshot here |

| Patient Management | Patient Assignment |
|---|---|
| Add patient page screenshot here | Add assignment screenshot here |

### Mobile View

Add mobile screenshots here to demonstrate the responsive design.

---

## Future Improvements

Some features that may be added in future versions:

- Advanced doctor availability management.
- More detailed analytics and reports.
- Improved patient search and filtering.
- Appointment scheduling.
- Additional administrative tools.

---

## Developer

**Zunayed Bin Zulfiker**  
Frontend Developer | AI-Assisted Developer

GitHub: https://github.com/zunayed54321-creator

---

*Doctor Tracker - Simplifying Healthcare Administration Through Technology.*

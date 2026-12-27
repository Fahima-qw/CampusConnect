CampusConnect

A Smarter Way to Reconnect with What Matters.

CampusConnect is a full-stack Lost and Found platform designed to help students report, discover, and recover misplaced belongings within their campus.

The platform provides a centralised space where students can submit lost or found item reports, browse available reports, search for belongings, and discover potential matches.

Features

Student Account Management

- Student registration with name, student ID, email and password.
- Student login using registered credentials.
- Password hashing using bcryptjs.
- Duplicate student ID and email checks.

Lost & Found Management

- Submit lost and found item reports.
- Retrieve and display submitted reports.
- View report information.
- Filter reports by lost or found status.

Smart Matching System

CampusConnect includes a rule-based matching mechanism to identify potentially related lost and found reports.

Matching considers:

- Item name similarity.
- Item category.
- Location similarity.

A matching score is calculated for each potential match. Results scoring 30 or above are displayed, ordered by their matching score.

Search and Discovery

- Search reports by item name.
- Search by description.
- Search by location.
- Search by category.
- Filter lost and found reports.

Dashboard

- Display available reports.
- Show dashboard statistics.
- Access report details.

Technology Stack

Layer| Technologies
Frontend| HTML5, CSS3, JavaScript
Backend| Node.js, Express.js
Database| MongoDB
Database Driver| MongoDB Native Driver
Password Security| bcryptjs
Middleware| CORS
Environment Configuration| dotenv
Deployment| Render

Project Architecture

CampusConnect/
│
├── backend/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── signup.html
│   ├── script.js
│   └── style.css
│
└── README.md

Backend API Endpoints

Method| Endpoint| Description
GET| "/"| Backend health message
GET| "/api/status"| API status
POST| "/api/signup"| Register a student
POST| "/api/login"| Student login
POST| "/api/reports"| Submit a report
GET| "/api/reports"| Retrieve all reports
GET| "/api/matches/:reportId"| Find potential matches

Database Structure

MongoDB database: "campusconnect"

Users Collection

- studentName
- studentId
- email
- password (hashed)

Reports Collection

Stores submitted lost and found reports, including the report details used by the matching and search functionality.

Installation and Setup

Prerequisites

- Node.js and npm
- MongoDB database
- Git
- Visual Studio Code

1. Clone the repository

git clone https://github.com/Fahima-qw/CampusConnect.git

cd CampusConnect

2. Install backend dependencies

cd backend
npm install

3. Configure environment variables

Create a ".env" file inside the backend directory.

MONGODB_URI=your_mongodb_connection_string
PORT=3000

Replace the MongoDB connection string with your own database credentials.

4. Start the backend

npm start

The backend will run on:

"http://localhost:3000"

5. Run the frontend

Open the frontend folder in Visual Studio Code and run "index.html" using Live Server.

Ensure the frontend API URL points to your running backend.

Future Improvements

- Secure authentication using JWT.
- Improved report validation.
- Image upload support.
- Advanced matching algorithms.
- Student profile management.
- Report status tracking.
- Improved mobile experience.

Project Purpose

CampusConnect was developed to explore practical full-stack development concepts, including frontend design, backend API development, database integration, user account management and rule-based matching.

Built with curiosity, learning and the goal of making campus life easier.

---

Developer: Fahima

GitHub: https://github.com/Fahima-qw

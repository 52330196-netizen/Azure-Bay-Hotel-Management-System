# Azure Bay Resort & Spa
## Hotel Management System

Azure Bay is a full-stack hotel management system designed
to provide customers with an online resort booking experience
and administrators with a centralized management dashboard.

## Live Website

https://52330196-netizen.github.io/Azure-Bay-Hotel-Management-System/

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- React Router

### Backend
- Node.js
- Express.js
- RESTful API
- JSON Web Tokens (JWT)
- bcrypt
- MySQL2

### Database
- MySQL

### Deployment
- GitHub Pages: Frontend
- Render: Backend
- Railway: MySQL Database
- Git and GitHub: Version Control

## Customer Features

- User registration and login
- Browse rooms and suites
- View room details and prices
- Check room availability
- Make and cancel room reservations
- Browse and book resort activities
- View booking history
- View payment status
- Submit reviews
- Send contact messages

## Admin Features

- Secure administrator login
- Dashboard with hotel statistics
- Manage room reservations
- Manage rooms and room types
- Manage resort activities
- View customer information
- Manage payment records
- Manage contact messages
- Manage customer reviews

## Database Structure

The system uses nine relational database tables:

1. Users
2. RoomTypes
3. Rooms
4. Bookings
5. Payments
6. Activities
7. ActivityBookings
8. Reviews
9. ContactMessages

## Project Structure

    Azure Bay/
    ├── backend/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── routes/
    │   ├── server.js
    │   └── package.json
    ├── database/
    │   ├── hotel.sql
    │   └── seed.sql
    ├── frontend/
    │   ├── src/
    │   │   ├── assets/
    │   │   ├── components/
    │   │   ├── App.jsx
    │   │   └── main.jsx
    │   └── package.json
    ├── .gitignore
    └── README.md

## Local Installation

### 1. Clone the Repository

    git clone https://github.com/52330196-netizen/Azure-Bay-Hotel-Management-System.git

### 2. Configure the Database

- Start MySQL using XAMPP.
- Import database/hotel.sql.
- Import database/seed.sql.

### 3. Configure the Backend

    cd backend
    npm install

Create a .env file inside the backend folder:

    PORT=5000
    DB_HOST=127.0.0.1
    DB_PORT=3308
    DB_USER=root
    DB_PASSWORD=
    DB_NAME=azure_bay
    JWT_SECRET=your_secure_random_secret

Adjust the database settings to match your local environment.

Start the backend:

    npm start

### 4. Configure the Frontend

Open another terminal:

    cd frontend
    npm install
    npm run dev

Open the local URL displayed in the terminal.

## System Architecture

React Frontend → Express REST API → MySQL Database

## Security

- Password hashing using bcrypt
- JWT-based authentication
- Role-based access control
- Protected administrator routes
- Parameterized SQL queries
- Environment variables for sensitive credentials

## Payment Management

The system supports recording and tracking hotel payments.
It does not process real online card transactions.

## Deployment Note

The backend is hosted on Render's free plan.
The first request after inactivity may take longer to respond.

Administrator credentials are provided privately for evaluation.

## Project Purpose

This project was developed for academic purposes to demonstrate
full-stack web development, relational database management,
authentication, RESTful API integration, and cloud deployment.

# Azure Bay Resort & Spa
## Hotel Management System

Azure Bay is a full-stack hotel management system that allows guests to explore a beachfront resort, reserve rooms and activities, and manage their bookings. Administrators use a separate, role-protected dashboard to manage the resort's operations.

**Course:** CSCI426 – Advanced Web Programming, Phase 2  
**Developed by:** Ghina Khader (52330196) – Individual project

## Live Deployment

- [Live website (GitHub Pages)](https://52330196-netizen.github.io/Azure-Bay-Hotel-Management-System/)
- [Backend API (Render)](https://azure-bay-hotel-management-system.onrender.com/)
- [Source code repository](https://github.com/52330196-netizen/Azure-Bay-Hotel-Management-System)

The MySQL database is hosted on Railway. The backend may take longer to respond after inactivity on Render's free plan.

## Technologies Used

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, JavaScript, HTML5, CSS3, Vite, React Router |
| Backend | Node.js, Express.js, REST API, MySQL2 |
| Database | MySQL |
| Authentication | JSON Web Tokens (JWT), bcrypt, role-based access control |
| Deployment | GitHub Pages, Render, Railway |
| Version control | Git, GitHub |

## Features

### Customer
- Register, sign in and browse rooms and suites.
- View room information, capacity, amenities and prices.
- Check availability by dates and guest count.
- Make and cancel room and activity reservations.
- View reservation history and payment status.
- Explore dining, submit reviews and send contact messages.

### Administrator
- Access a protected dashboard with statistics for rooms, customers, reservations, revenue and messages.
- Manage room and activity bookings and their statuses.
- Add, edit and delete room types, physical rooms and resort activities.
- View registered customers and their reservation records.
- Record payments and manage refunds.
- Manage guest messages and monitor reviews.

Customers and administrators use the same login page. Administrator-only features are not exposed to ordinary customers.

## Database

The relational MySQL schema contains nine tables:

| Table | Purpose |
| --- | --- |
| Users | Customer and administrator accounts |
| RoomTypes | Room categories, capacity and pricing |
| Rooms | Physical hotel rooms |
| Bookings | Room reservations |
| Payments | Payment records linked to room bookings |
| Activities | Resort activities and pricing |
| ActivityBookings | Customer activity reservations |
| Reviews | Ratings and comments linked to bookings |
| ContactMessages | Guest inquiries and read status |

**Architecture:** React frontend → Express REST API → MySQL database.

## Project Structure

```text
Azure-Bay-Hotel-Management-System/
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
├── screenshots/
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

Node.js, npm, Git and a running MySQL server (for example, MySQL through XAMPP).

### 1. Clone the repository

```bash
git clone https://github.com/52330196-netizen/Azure-Bay-Hotel-Management-System.git
cd Azure-Bay-Hotel-Management-System
```

### 2. Initialize the database

- Start MySQL.
- Import `database/hotel.sql` to create the database and tables.
- Import `database/seed.sql` to insert the initial data.

### 3. Start the backend

```bash
cd backend
npm install
```

Create a `backend/.env` file, using your local database settings:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3308
DB_USER=root
DB_PASSWORD=
DB_NAME=azure_bay
JWT_SECRET=replace_with_a_long_random_secret
```

The MySQL port may be 3306 instead of 3308. Do not commit real credentials or secrets.

```bash
npm start
```

The local API runs at `http://localhost:5000`. If the deployed backend configuration restricts CORS, allow the local frontend origin `http://localhost:5173` during local development.

### 4. Start the frontend

Open a second terminal at the repository root:

```bash
cd frontend
npm install
npm run dev
```

Use the URL shown in the terminal. If the frontend is configured to use the deployed API, change its API base URL to `http://localhost:5000` for local testing.

## Security and Validation

- Password hashing with bcrypt and JWT-based authentication.
- Role-based authorization and protected administrator routes.
- Parameterized SQL queries and relational foreign keys.
- Database constraints for valid prices, guest counts, reservation dates and ratings.
- Environment variables for database credentials and JWT secrets.

Administrator evaluation credentials are provided privately. Payments are recorded for management purposes; the project does not process real online card transactions.

## Screenshots

### Customer website

#### Home page
![Home page](screenshots/home.webp)

#### Rooms and suites
![Rooms and suites](screenshots/rooms.webp)

#### Room details and amenities
![Room amenities](screenshots/room-amenities.webp)

#### Room reservation
![Room reservation](screenshots/booking.webp)

#### Activities
![Activities](screenshots/activities.webp)

#### My bookings
![Room reservations](screenshots/my-bookings.webp)

#### Authentication
![Login](screenshots/login.webp)

Additional views: [Registration](screenshots/register.webp) · [Room details](screenshots/room-details.webp) · [Dining](screenshots/dining.webp) · [Contact](screenshots/contact.webp) · [Activity reservations](screenshots/my-activity-bookings.webp).

### Administrator dashboard

#### Dashboard overview
![Dashboard overview](screenshots/admin-dashboard.webp)

#### Manage bookings
![Manage bookings](screenshots/admin-bookings.webp)

#### Manage room types
![Manage room types](screenshots/admin-room-types.webp)

#### Manage activities
![Manage activities](screenshots/admin-activities.webp)

#### Payments
![Manage payments](screenshots/admin-payments.webp)

Additional views: [Customers](screenshots/admin-customers.webp) · [Messages](screenshots/admin-messages.webp) · [Reviews](screenshots/admin-reviews.webp).

Personal information in screenshots has been obscured for privacy.

## Future Improvements

- Email and SMS notifications for reservations.
- Integration with a secure online payment provider.
- More advanced reporting and occupancy analytics.
- Automated testing and enhanced accessibility.

## Individual Contribution

This is an individual academic project. Ghina Khader was responsible for the frontend, backend, database integration, version control, deployment and documentation.

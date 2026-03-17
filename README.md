# StayEase — Hotel Management System

A full-featured Hotel Management System built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js).

## Features

### 🧳 Guest
- Browse & search hotels (location, price, rating, amenities)
- View hotel details, rooms, and reviews
- Book rooms with date picker & payment
- Manage booking history (cancel bookings)
- Add hotels to favorites
- Leave reviews and ratings
- Profile management

### 🏨 Host (Hotel Owner)
- Dashboard with stats (hotels, rooms, bookings, earnings)
- Create, edit, and delete hotels
- Add rooms with type, pricing, capacity
- Manage bookings (accept/reject)

### 👑 Admin
- Full dashboard with analytics charts
- User management (block/unblock, approve hosts, delete)
- Hotel management (view all, delete)
- Booking monitoring
- Revenue analytics

## Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS v4, React Router v6, Chart.js
- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Auth**: JWT + bcrypt
- **Payments**: Stripe (with demo mode)
- **Images**: Cloudinary
- **UI**: Dark theme with glassmorphism design

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Backend
```bash
cd backend
npm install
# Edit .env with your MongoDB URI, JWT secret, etc.
node seed.js     # Seed demo data
npm run dev      # Start on port 5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev      # Start on port 5173
```

### Demo Credentials
| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@hotel.com   | admin123  |
| Host  | host@hotel.com    | host123   |
| Guest | guest@hotel.com   | guest123  |

## Environment Variables (backend/.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/hotel_management
JWT_SECRET=your_secret
JWT_EXPIRE=30d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
STRIPE_SECRET_KEY=sk_test_your_key
CLIENT_URL=http://localhost:5173
```

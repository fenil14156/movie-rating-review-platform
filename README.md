# Movie Rating & Review Platform

**Intern ID:** CITS810

A full-stack MERN application for browsing, rating, and reviewing movies with TMDB API integration.

## Features

- **Authentication**: User registration, login, profile management with JWT
- **Movie Browsing**: Trending, top-rated, latest releases from TMDB
- **Search & Filter**: Search movies with genre, rating, and year filters
- **Ratings**: 1-5 star rating system with average calculation
- **Reviews**: Write, edit, delete reviews with like functionality
- **Watchlist**: Track movies with status (Want to Watch, Watching, Watched)
- **Recommendations**: Genre-based personalized recommendations
- **Admin Dashboard**: User management, review moderation, platform statistics

## Tech Stack

### Backend

- Node.js & Express
- MongoDB with Mongoose
- JWT Authentication
- TMDB API
- bcrypt for password hashing

### Frontend

- React 18
- Vite
- React Router
- Tailwind CSS
- Lucide Icons
- Axios

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- TMDB API Key (free from [themoviedb.org](https://www.themoviedb.org/))

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Movie Rating & Review Platform"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/movie-platform
JWT_SECRET=your_jwt_secret_key_here_change_in_production
TMDB_API_KEY=your_tmdb_api_key_here
NODE_ENV=development
```

Start the backend server:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### 4. Create Admin User

After setting up the database, create an admin user by updating the role field in MongoDB:

```javascript
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } });
```

## Project Structure

### Backend

```
backend/
├── controllers/       # Route handlers
├── models/           # Mongoose schemas
├── routes/           # API routes
├── middleware/       # Auth & validation middleware
├── services/         # TMDB API service
├── server.js         # Express server entry point
└── package.json
```

### Frontend

```
frontend/
├── src/
│   ├── components/   # Reusable components
│   ├── context/      # React context (Auth)
│   ├── pages/        # Page components
│   ├── services/     # API service
│   ├── App.jsx       # Main app component
│   └── main.jsx      # Entry point
├── index.html
└── package.json
```

## API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/profile` - Get user profile
- `PUT /api/v1/auth/profile` - Update profile
- `PUT /api/v1/auth/change-password` - Change password

### Movies

- `GET /api/v1/movies/homepage` - Get homepage sections
- `GET /api/v1/movies/search` - Search movies
- `GET /api/v1/movies/:id` - Get movie details

### Ratings

- `POST /api/v1/ratings` - Submit/update rating
- `DELETE /api/v1/ratings/:movieId` - Delete rating
- `GET /api/v1/ratings/user/:movieId` - Get user rating

### Reviews

- `POST /api/v1/reviews` - Create review
- `PUT /api/v1/reviews/:reviewId` - Update review
- `DELETE /api/v1/reviews/:reviewId` - Delete review
- `GET /api/v1/reviews/movie/:movieId` - Get movie reviews
- `POST /api/v1/reviews/:reviewId/like` - Toggle like
- `DELETE /api/v1/reviews/:reviewId/admin` - Admin delete review

### Watchlist

- `POST /api/v1/watchlist` - Add to watchlist
- `GET /api/v1/watchlist` - Get watchlist
- `PUT /api/v1/watchlist/:entryId` - Update status
- `DELETE /api/v1/watchlist/:entryId` - Remove from watchlist

### Admin

- `GET /api/v1/admin/stats` - Get dashboard stats
- `GET /api/v1/admin/users` - Get users list
- `PUT /api/v1/admin/users/:userId/ban` - Toggle ban status
- `GET /api/v1/admin/reviews` - Get reviews list

## Environment Variables

### Backend (.env)

- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT token generation
- `TMDB_API_KEY` - TMDB API key
- `NODE_ENV` - Environment (development/production)

## Development

### Running Tests

Manual testing is performed against the acceptance criteria in the SRS document.

### Building for Production

Backend:

```bash
cd backend
npm start
```

Frontend:

```bash
cd frontend
npm run build
```

The built frontend will be in the `frontend/dist` directory.

## Security Features

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens with 7-day expiration
- Protected routes with Bearer token authentication
- Admin role-based access control
- User ban functionality
- Request body size limit (10KB)
- CORS configuration

## Performance Optimizations

- TMDB API responses cached in MongoDB for 24 hours
- MongoDB indexes on frequently queried fields
- Responsive design for mobile (375px) to desktop (1440px)

## License

ISC

## TMDB Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

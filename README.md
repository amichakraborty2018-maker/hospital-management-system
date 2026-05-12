# Hospital Management System

A comprehensive full-stack Hospital Management System built with React 18, Node.js, Express.js, MongoDB, and real-time WebSocket support via Socket.io.

## Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS v3** - Utility-first CSS framework
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **React Query (@tanstack/react-query)** - Server state management
- **Zustand** - Client state management

### Backend
- **Node.js & Express.js** - Server framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **Socket.io** - Real-time WebSocket communication
- **JWT** - Authentication
- **Multer** - File upload handling
- **Nodemailer** - Email service
- **Cloudinary** - Cloud storage for media
- **PDFKit** - PDF generation
- **Helmet** - Security middleware
- **express-rate-limit** - Rate limiting
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Project Structure

```
hospital-management/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── api/              # Axios instance + API calls
│   │   ├── components/       # Reusable components
│   │   │   ├── layout/       # Sidebar, Navbar, Footer
│   │   │   └── ui/           # Buttons, Modals, Cards, etc.
│   │   ├── pages/            # Page modules
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── patients/
│   │   │   ├── beds/
│   │   │   ├── appointments/
│   │   │   ├── staff/
│   │   │   ├── prescriptions/
│   │   │   ├── billing/
│   │   │   ├── inventory/
│   │   │   └── reports/
│   │   ├── context/          # Auth & Socket contexts
│   │   ├── hooks/            # Custom hooks
│   │   ├── utils/            # Helpers & constants
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js        # Vite configuration + API proxy
│   ├── tailwind.config.js    # Tailwind configuration
│   ├── postcss.config.js
│   └── package.json
│
├── server/                    # Node/Express backend
│   ├── config/
│   │   ├── db.js             # MongoDB connection
│   │   └── cloudinary.js     # Cloudinary setup
│   ├── controllers/          # Business logic handlers
│   ├── middleware/           # Auth, roles, error handling
│   ├── models/               # Mongoose schemas
│   ├── routes/               # API routes
│   ├── services/             # Business logic (email, PDF, etc.)
│   ├── sockets/              # Socket.io event handlers
│   ├── server.js             # Entry point
│   └── package.json
│
├── .env.example              # Environment variables template
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v16+)
- npm or yarn
- MongoDB (local or Atlas)
- Cloudinary account (for image storage)
- SMTP email service credentials

### Installation

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd hospital-management
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your credentials:
   - MongoDB URI
   - JWT secret
   - Cloudinary credentials
   - Email service credentials
   - Claude API key (if using AI features)

3. **Install Server Dependencies**
   ```bash
   cd server
   npm install
   ```

4. **Install Client Dependencies**
   ```bash
   cd ../client
   npm install
   ```

### Running the Application

**Terminal 1 - Backend Server:**
```bash
cd server
npm run dev  # Development mode with nodemon
# or
npm start    # Production mode
```

The server will run on `http://localhost:5000`

**Terminal 2 - Frontend Application:**
```bash
cd client
npm run dev
```

The client will run on `http://localhost:5173`

### Building for Production

**Backend:**
```bash
cd server
npm run build
```

**Frontend:**
```bash
cd client
npm run build
npm run preview
```

## Features

### Core Modules
- 🔐 **Authentication & Authorization** - JWT-based with role management
- 👥 **Patient Management** - Complete patient records and history
- 🏥 **Bed Management** - Real-time bed availability tracking
- 📅 **Appointment Scheduling** - Calendar-based appointment system
- 👨‍⚕️ **Staff Management** - Employee profiles and schedules
- 💊 **Prescriptions** - Digital prescription management
- 💰 **Billing** - Invoice generation and payment tracking
- 📦 **Inventory** - Medical supplies and equipment tracking
- 📊 **Reports** - Analytics and reporting dashboard
- 🔔 **Real-time Notifications** - Socket.io-powered updates

### Security Features
- Helmet.js for HTTP headers security
- Rate limiting on API endpoints
- CORS protection
- JWT token authentication
- Password hashing with bcryptjs
- Role-based access control (RBAC)

### Tailwind CSS Custom Theme
- **Primary Color**: Deep Blue (#1e3a5f)
- **Accent Color**: Teal (#0d9488)
- **Danger Color**: Red (#dc2626)
- **Warning Color**: Amber (#d97706)
- **Surface Color**: Light Gray (#f8fafc)

## Configuration

### Vite Proxy
The frontend is configured with a proxy to forward `/api` requests to the backend:
```javascript
// vite.config.js
'/api': {
  target: 'http://localhost:5000',
  changeOrigin: true,
  rewrite: (path) => path.replace(/^\/api/, '')
}
```

### Socket.io Configuration
Real-time communication is enabled with configurable CORS and transport options.

## API Documentation

API endpoints will be documented in the `server/routes/` directory. Each module will have its own router with clear endpoint definitions.

## Environment Variables

See `.env.example` for all required variables:
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `CLOUDINARY_*` - Cloudinary credentials
- `EMAIL_USER` / `EMAIL_PASS` - Email service credentials
- `CLAUDE_API_KEY` - Claude API key for AI features
- `CLIENT_URL` - Frontend URL for CORS
- `SERVER_PORT` - Backend server port

## Development Notes

This is a **scaffolded project** with:
- ✅ Complete folder structure
- ✅ All necessary dependencies configured
- ✅ Basic server setup with middleware
- ✅ Tailwind CSS with custom theme
- ✅ Vite configuration with API proxy
- ✅ MongoDB connection with retry logic
- ⏳ Business logic to be implemented

## Contributing

Instructions for contributing to the project will be added here.

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please open an issue in the repository.

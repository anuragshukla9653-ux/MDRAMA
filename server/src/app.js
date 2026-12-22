import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import medicineRoutes from './routes/medicine.routes.js';
import healthRoutes from './routes/health.routes.js';
import reminderRoutes from './routes/reminder.routes.js';
import caregiverRoutes from './routes/caregiver.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Root route for deployment checks and browser visits.
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Smart Medicine & Health System Backend API',
    healthcheck: '/api/healthcheck'
  });
});

// API Status Route
app.get('/api/healthcheck', (req, res) => {
  res.json({
    status: 'OK',
    system: 'Smart Medicine & Health System Backend API',
    time: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/caregiver', caregiverRoutes);
app.use('/api/admin', adminRoutes);

// Error Middleware
app.use(notFound);
app.use(errorHandler);

export default app;

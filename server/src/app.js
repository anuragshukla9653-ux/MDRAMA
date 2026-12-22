import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from './routes/auth.routes.js';
import medicineRoutes from './routes/medicine.routes.js';
import healthRoutes from './routes/health.routes.js';
import reminderRoutes from './routes/reminder.routes.js';
import caregiverRoutes from './routes/caregiver.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicPath = path.join(__dirname, '../public');

// Middlewares
app.use(cors());
app.use(express.json());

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

// Serve the built frontend and support client-side routes.
app.use(express.static(publicPath));
app.get('*', (req, res, next) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return next();
  }
  return res.sendFile(path.join(publicPath, 'index.html'));
});

// Keep API 404s as JSON instead of returning the frontend.
app.use(notFound);
app.use(errorHandler);

export default app;

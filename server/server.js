import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { connectDB, getDbStatus } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import apiRoutes from './routes/apiRoutes.js';
import dailyAssessmentRoutes from './routes/dailyAssessmentRoutes.js';
import collegeRoutes from './routes/collegeRoutes.js';
import cutoffRoutes from './routes/cutoffRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { initNotificationCron } from './services/notificationCron.js';

// Load Environment Variables
dotenv.config();

const app = express();

// Enable CORS
app.use(cors());

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Connect to Database (with automatic fallback to JSON DB)
connectDB();

// Initialize scheduled notification jobs
initNotificationCron();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/api/daily-assessment', dailyAssessmentRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/cutoff', cutoffRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = getDbStatus();
  res.json({
    status: 'online',
    database: dbStatus.useFallback ? 'Local JSON Fallback' : 'MongoDB (Cloud/Local)',
    fallbackPath: dbStatus.useFallback ? dbStatus.dbPath : null,
    time: new Date().toISOString()
  });
});

// Serve frontend in production
const __dirname = path.resolve();
const clientBuildPath = path.join(__dirname, 'dist');

if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(clientBuildPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('API Server is running. Client build (dist) not found. Run "npm run build" to compile production bundle.');
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  const dbStatus = getDbStatus();
  console.log(`ðŸš€ Server running on port ${PORT}`);
  console.log(`ðŸ—„ï¸  Database Status: ${dbStatus.useFallback ? 'FALLBACK LOCAL JSON DB' : 'CONNECTED TO MONGODB'}`);
});

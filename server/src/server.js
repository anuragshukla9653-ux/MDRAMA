import app from './app.js';
import { connectDB } from './config/db.js';
import { config } from './config/env.js';
import { initReminderScheduler } from './jobs/reminder.job.js';

// Connect to MongoDB
connectDB();

// Start cron jobs
initReminderScheduler();

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`🚀 Server running in ${config.nodeEnv} mode on port ${PORT}`);
  console.log(`🔗 API Endpoint: http://localhost:${PORT}/api`);
});

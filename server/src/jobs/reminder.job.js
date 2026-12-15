import cron from 'node-cron';
import { checkAndTriggerReminders } from '../services/reminder.service.js';

export const initReminderScheduler = () => {
  // Run every minute to check due medication schedules
  cron.schedule('* * * * *', () => {
    checkAndTriggerReminders();
  });
  console.log('⏰ Reminder Scheduler initialized (running every 1 min)...');
};

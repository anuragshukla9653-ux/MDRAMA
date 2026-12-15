import mongoose from 'mongoose';
import { User } from '../models/user.model.js';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_health_db');
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Drop legacy 'username_1' index if present in MongoDB collection
    try {
      await User.collection.dropIndex('username_1');
      console.log('Successfully dropped legacy username_1 index');
    } catch (e) {
      // Index did not exist or already dropped
    }

    // Sync schema indexes with database
    try {
      await User.syncIndexes();
    } catch (e) {
      console.warn('Index sync warning:', e.message);
    }
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.warn(`Running server in decoupled mode. Ensure MongoDB service is started on ${process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_health_db'}`);
  }
};

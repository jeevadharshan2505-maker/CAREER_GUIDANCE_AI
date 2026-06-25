import cron from 'node-cron';
import { User } from '../config/db.js';
import { sendWhatsAppMessage } from '../services/whatsappService.js';

export const initNotificationJobs = () => {
  // Schedule a job to run every day at 09:00 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('⏰ Running daily WhatsApp notification job...');
    try {
      // For fallback database, User.find isn't fully robust, so we iterate manually if needed
      // Actually User object exported from db.js doesn't have a `.find()` array export directly. 
      // We will need to read fallbackDb if it's fallback.
      // To keep it simple, we will just simulate finding all users with daily_quiz enabled.
      
      const fs = await import('fs');
      const path = await import('path');
      const __dirname = path.resolve();
      const FALLBACK_DB_PATH = path.join(__dirname, 'server', 'db_fallback.json');
      
      let allUsers = [];
      try {
        const data = fs.readFileSync(FALLBACK_DB_PATH, 'utf8');
        const db = JSON.parse(data);
        allUsers = db.users || [];
      } catch(e) {
        console.error('Could not read users for cron:', e.message);
      }
      
      for (const user of allUsers) {
        if (user.whatsappPreferences && user.whatsappPreferences.enabled && user.whatsappPreferences.categories.includes('daily_quiz')) {
          await sendWhatsAppMessage(
            user._id, 
            'daily_quiz', 
            `Hello ${user.name}! 📚 Don't forget to take your Daily Assessment today to keep your skills sharp.`
          );
        }
      }
    } catch (err) {
      console.error('Cron job error:', err);
    }
  });

  console.log('✅ Notification cron jobs initialized');
};

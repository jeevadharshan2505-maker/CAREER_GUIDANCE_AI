import twilio from 'twilio';
import { User, Notification } from '../config/db.js';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

let client;
if (accountSid && authToken) {
  try {
    client = twilio(accountSid, authToken);
    console.log('✅ Twilio WhatsApp Client Initialized');
  } catch (err) {
    console.error('⚠️ Twilio initialization failed:', err.message);
  }
} else {
  console.warn('⚠️ Twilio credentials missing. WhatsApp notifications will be simulated in the console.');
}

export const sendWhatsAppMessage = async (userId, category, messageBody) => {
  try {
    const user = await User.findById(userId);
    if (!user) return false;

    if (!user.phone) return false;

    const prefs = user.whatsappPreferences || {};
    if (!prefs.enabled) return false;

    if (!prefs.categories || !prefs.categories.includes(category)) return false;

    let formattedPhone = user.phone;
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+91' + formattedPhone;
    }
    const to = `whatsapp:${formattedPhone}`;

    let status = 'Pending';
    if (client) {
      try {
        const message = await client.messages.create({
          body: messageBody,
          from: twilioNumber,
          to: to
        });
        console.log(`✅ WhatsApp sent to ${formattedPhone}. SID: ${message.sid}`);
        status = 'Sent';
      } catch (twErr) {
        console.error(`❌ Twilio sending error for ${formattedPhone}:`, twErr.message);
        status = 'Failed';
      }
    } else {
      console.log(`\n================= WHATSAPP MOCK =================`);
      console.log(`To: ${formattedPhone} (${user.name})`);
      console.log(`Category: ${category}`);
      console.log(`Message:\n${messageBody}`);
      console.log(`=================================================\n`);
      status = 'Sent (Mock)';
    }

    await Notification.create({
      userId: user._id,
      title: `WhatsApp: ${category.replace('_', ' ').toUpperCase()}`,
      message: messageBody,
      category: category,
      metadata: { whatsappStatus: status }
    });

    return status === 'Sent' || status === 'Sent (Mock)';
  } catch (err) {
    console.error('WhatsApp Service Error:', err);
    return false;
  }
};

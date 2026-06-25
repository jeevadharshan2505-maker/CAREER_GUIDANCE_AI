import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const __dirname = path.resolve();
const FALLBACK_DB_PATH = path.join(__dirname, 'server', 'db_fallback.json');

let useFallback = false;

// Initialize Fallback DB File if not exists
function initFallbackDb() {
  if (!fs.existsSync(FALLBACK_DB_PATH)) {
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify({ users: [], assessments: [], chats: [], notifications: [] }, null, 2));
  }
}

// Fallback Helper Functions
function readFallbackDb() {
  initFallbackDb();
  try {
    const data = fs.readFileSync(FALLBACK_DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading fallback DB, resetting:', err);
    return { users: [], assessments: [], chats: [], notifications: [] };
  }
}

function writeFallbackDb(data) {
  try {
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to fallback DB:', err);
  }
}

// Connect to MongoDB or setup Fallback
export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn('âš ï¸ MONGODB_URI is not defined. Falling back to local JSON database.');
    useFallback = true;
    initFallbackDb();
    return;
  }

  try {
    // Attempt Mongoose connection with a short timeout so it doesn't hang long if offline
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('ðŸ”Œ Connected to MongoDB successfully.');
    useFallback = false;
  } catch (err) {
    console.error('âš ï¸ MongoDB connection failed. Falling back to local JSON database.', err.message);
    useFallback = true;
    initFallbackDb();
  }
};

// --- Fallback Models Implementations ---
const fallbackUser = {
  findOne: async ({ email }) => {
    const db = readFallbackDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return null;
    return {
      ...user,
      comparePassword: async (candidatePassword) => {
        return bcrypt.compare(candidatePassword, user.password);
      }
    };
  },
  findById: async (id) => {
    const db = readFallbackDb();
    const user = db.users.find(u => u._id === id);
    return user || null;
  },
  create: async (userData) => {
    const db = readFallbackDb();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
        const newUser = {
      _id: 'u_' + Math.random().toString(36).substr(2, 9),
      name: userData.name,
      email: userData.email,
      phone: userData.phone || '',
      age: userData.age,
      state: userData.state,
      district: userData.district,
      password: hashedPassword,
      plan: 'free', // 'free' or 'premium'
      whatsappPreferences: userData.whatsappPreferences || {
        enabled: false,
        categories: []
      },
      createdAt: new Date().toISOString()
    };
    
    db.users.push(newUser);
    writeFallbackDb(db);
    return {
      ...newUser,
      comparePassword: async (candidatePassword) => {
        return bcrypt.compare(candidatePassword, newUser.password);
      }
    };
  },
  findByIdAndUpdate: async (id, update) => {
    const db = readFallbackDb();
    const index = db.users.findIndex(u => u._id === id);
    if (index === -1) return null;
    db.users[index] = { ...db.users[index], ...update };
    writeFallbackDb(db);
    return db.users[index];
  }
};

const fallbackAssessment = {
  create: async (assessmentData) => {
    const db = readFallbackDb();
    const newAssessment = {
      _id: 'a_' + Math.random().toString(36).substr(2, 9),
      ...assessmentData,
      createdAt: new Date().toISOString()
    };
    db.assessments.push(newAssessment);
    writeFallbackDb(db);
    return newAssessment;
  },
  find: (query) => {
    const db = readFallbackDb();
    let results = db.assessments.filter(a => a.userId === query.userId);
    return {
      sort: () => {
        // Return sorted results descending by default
        return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }
    };
  }
};

const fallbackChat = {
  create: async (chatData) => {
    const db = readFallbackDb();
    const newChat = {
      _id: 'c_' + Math.random().toString(36).substr(2, 9),
      ...chatData,
      createdAt: new Date().toISOString()
    };
    db.chats.push(newChat);
    writeFallbackDb(db);
    return newChat;
  },
  find: (query) => {
    const db = readFallbackDb();
    let results = db.chats.filter(c => c.userId === query.userId);
    return {
      sort: () => {
        // Return sorted results ascending
        return results.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      }
    };
  }
};

const fallbackDailyQuiz = {
  create: async (data) => {
    const db = readFallbackDb();
    if (!db.dailyQuizzes) db.dailyQuizzes = [];
    const quiz = { _id: 'q_' + Math.random().toString(36).substr(2, 9), ...data, createdAt: new Date().toISOString() };
    db.dailyQuizzes.push(quiz);
    writeFallbackDb(db);
    return quiz;
  },
  findById: async (id) => {
    const db = readFallbackDb();
    return (db.dailyQuizzes || []).find(q => q._id === id) || null;
  },
  find: (query) => {
    const db = readFallbackDb();
    let results = (db.dailyQuizzes || []).filter(q => q.userId === query.userId);
    return { sort: () => results.sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)) };
  }
};

const fallbackDailyResult = {
  create: async (data) => {
    const db = readFallbackDb();
    if (!db.dailyResults) db.dailyResults = [];
    const result = { _id: 'r_' + Math.random().toString(36).substr(2, 9), ...data, createdAt: new Date().toISOString() };
    db.dailyResults.push(result);
    writeFallbackDb(db);
    return result;
  },
  find: (query) => {
    const db = readFallbackDb();
    let results = (db.dailyResults || []).filter(r => r.userId === query.userId);
    return { sort: () => results.sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)) };
  },
  findOne: async (query) => {
    const db = readFallbackDb();
    const results = (db.dailyResults || []).filter(r => r.userId === query.userId);
    // basic mock implementation for findOne (used for checking if already taken)
    if(query.quizId) return results.find(r => r.quizId === query.quizId) || null;
    return results[0] || null;
  }
};


const fallbackNotification = {
  create: async (data) => {
    const db = readFallbackDb();
    if (!db.notifications) db.notifications = [];
    const notif = { _id: 'n_' + Math.random().toString(36).substr(2, 9), ...data, createdAt: new Date().toISOString() };
    db.notifications.push(notif);
    writeFallbackDb(db);
    return notif;
  },
  find: (query) => {
    const db = readFallbackDb();
    let results = (db.notifications || []).filter(n => {
      let match = true;
      if (query.userId && n.userId !== query.userId) match = false;
      if (query.isRead !== undefined && n.isRead !== query.isRead) match = false;
      return match;
    });
    return { sort: () => results.sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)) };
  },
  findByIdAndUpdate: async (id, update) => {
    const db = readFallbackDb();
    const index = (db.notifications || []).findIndex(n => n._id === id);
    if (index === -1) return null;
    db.notifications[index] = { ...db.notifications[index], ...update };
    writeFallbackDb(db);
    return db.notifications[index];
  },
  updateMany: async (query, update) => {
    const db = readFallbackDb();
    let count = 0;
    (db.notifications || []).forEach((n, idx) => {
      if (n.userId === query.userId && (query.isRead === undefined || n.isRead === query.isRead)) {
        db.notifications[idx] = { ...n, ...update };
        count++;
      }
    });
    writeFallbackDb(db);
    return { modifiedCount: count };
  }
};

// --- Mongoose Models Implementations ---
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  age: { type: Number, required: true },
  state: { type: String, required: true },
  district: { type: String, required: true },
  password: { type: String, required: true },
  plan: { type: String, default: 'free' },
  whatsappPreferences: {
    enabled: { type: Boolean, default: false },
    categories: { type: [String], default: [] }
  },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const UserMongoose = mongoose.models.User || mongoose.model('User', userSchema);

const assessmentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  educationType: { type: String, required: true }, // 'school' or 'college'
  stream: { type: String },
  department: { type: String },
  academicInfo: mongoose.Schema.Types.Mixed,
  subjectInterests: mongoose.Schema.Types.Mixed,
  skills: mongoose.Schema.Types.Mixed,
  careerInterests: mongoose.Schema.Types.Mixed,
  aiResponse: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now }
});

const AssessmentMongoose = mongoose.models.Assessment || mongoose.model('Assessment', assessmentSchema);

const chatSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  role: { type: String, required: true }, // 'user' or 'model'
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ChatMongoose = mongoose.models.ChatHistory || mongoose.model('ChatHistory', chatSchema);

const dailyQuizSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  topic: { type: String, required: true },
  difficulty: { type: String, default: 'Intermediate' },
  questions: mongoose.Schema.Types.Mixed, // Array of question objects
  createdAt: { type: Date, default: Date.now }
});
const DailyQuizMongoose = mongoose.models.DailyQuiz || mongoose.model('DailyQuiz', dailyQuizSchema);

const dailyResultSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  quizId: { type: String, required: true },
  topic: { type: String, required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  answers: mongoose.Schema.Types.Mixed, // Array of student answers
  feedback: mongoose.Schema.Types.Mixed, // AI Feedback and explanations
  createdAt: { type: Date, default: Date.now }
});
const DailyResultMongoose = mongoose.models.DailyResult || mongoose.model('DailyResult', dailyResultSchema);


const notificationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  category: { type: String, required: true }, // 'College', 'Quiz', 'Career', 'Admission'
  isRead: { type: Boolean, default: false },
  link: { type: String }, // optional URL to navigate to
  metadata: mongoose.Schema.Types.Mixed, // optional extra data
  createdAt: { type: Date, default: Date.now }
});
const NotificationMongoose = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

// Export wrapper that directs calls
export const User = {
  findOne: async (query) => useFallback ? fallbackUser.findOne(query) : UserMongoose.findOne(query),
  findById: async (id) => useFallback ? fallbackUser.findById(id) : UserMongoose.findById(id),
  create: async (data) => useFallback ? fallbackUser.create(data) : UserMongoose.create(data),
  findByIdAndUpdate: async (id, update) => useFallback ? fallbackUser.findByIdAndUpdate(id, update) : UserMongoose.findByIdAndUpdate(id, update)
};

export const Assessment = {
  create: async (data) => useFallback ? fallbackAssessment.create(data) : AssessmentMongoose.create(data),
  find: (query) => {
    if (useFallback) return fallbackAssessment.find(query);
    return {
      sort: (sortQuery) => AssessmentMongoose.find(query).sort(sortQuery)
    };
  }
};

export const ChatHistory = {
  create: async (data) => useFallback ? fallbackChat.create(data) : ChatMongoose.create(data),
  find: (query) => {
    if (useFallback) return fallbackChat.find(query);
    return {
      sort: (sortQuery) => ChatMongoose.find(query).sort(sortQuery)
    };
  }
};

export const DailyQuiz = {
  create: async (data) => useFallback ? fallbackDailyQuiz.create(data) : DailyQuizMongoose.create(data),
  findById: async (id) => useFallback ? fallbackDailyQuiz.findById(id) : DailyQuizMongoose.findById(id),
  find: (query) => {
    if (useFallback) return fallbackDailyQuiz.find(query);
    return { sort: (sortQuery) => DailyQuizMongoose.find(query).sort(sortQuery) };
  }
};

export const DailyResult = {
  create: async (data) => useFallback ? fallbackDailyResult.create(data) : DailyResultMongoose.create(data),
  find: (query) => {
    if (useFallback) return fallbackDailyResult.find(query);
    return { sort: (sortQuery) => DailyResultMongoose.find(query).sort(sortQuery) };
  },
  findOne: async (query) => useFallback ? fallbackDailyResult.findOne(query) : DailyResultMongoose.findOne(query)
};

export const getDbStatus = () => ({
  useFallback,
  dbPath: FALLBACK_DB_PATH
});


export const Notification = {
  create: async (data) => useFallback ? fallbackNotification.create(data) : NotificationMongoose.create(data),
  find: (query) => {
    if (useFallback) return fallbackNotification.find(query);
    return { sort: (sortQuery) => NotificationMongoose.find(query).sort(sortQuery) };
  },
  findByIdAndUpdate: async (id, update) => useFallback ? fallbackNotification.findByIdAndUpdate(id, update) : NotificationMongoose.findByIdAndUpdate(id, update),
  updateMany: async (query, update) => useFallback ? fallbackNotification.updateMany(query, update) : NotificationMongoose.updateMany(query, update)
};

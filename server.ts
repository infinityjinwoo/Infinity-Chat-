import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import { Filter } from "bad-words";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filter = new Filter();

// Initialize Database
const db = new Database("chat.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    email TEXT,
    rank TEXT DEFAULT 'E Rank',
    age INTEGER,
    gender TEXT,
    birth_date TEXT,
    avatar TEXT,
    crystals INTEGER DEFAULT 0,
    rubies INTEGER DEFAULT 0,
    tokens INTEGER DEFAULT 0,
    bio TEXT DEFAULT '',
    mood TEXT DEFAULT '',
    relationship TEXT DEFAULT 'Single',
    cover_image TEXT DEFAULT '',
    stars INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    is_owner BOOLEAN DEFAULT 0,
    is_banned BOOLEAN DEFAULT 0,
    mute_until DATETIME,
    last_reward_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_realm_time DATETIME
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room TEXT,
    username TEXT,
    avatar TEXT,
    rank TEXT,
    gender TEXT,
    text TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS private_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender TEXT,
    receiver TEXT,
    text TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id TEXT PRIMARY KEY,
    name TEXT,
    description TEXT,
    image TEXT,
    created_by TEXT
  );

  CREATE TABLE IF NOT EXISTS friends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender TEXT,
    receiver TEXT,
    status TEXT DEFAULT 'pending',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(sender, receiver)
  );

  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    reason TEXT,
    admin_username TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ignored_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    ignored_username TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(username, ignored_username)
  );
`);

// Migration: Ensure necessary columns exist
try {
  const userTableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
  const columnsToAdd = [
    { name: "password", type: "TEXT" },
    { name: "email", type: "TEXT" },
    { name: "birth_date", type: "TEXT" },
    { name: "age", type: "INTEGER" },
    { name: "gender", type: "TEXT" },
    { name: "avatar", type: "TEXT" },
    { name: "crystals", type: "INTEGER DEFAULT 0" },
    { name: "rubies", type: "INTEGER DEFAULT 0" },
    { name: "tokens", type: "INTEGER DEFAULT 0" },
    { name: "bio", type: "TEXT DEFAULT ''" },
    { name: "mood", type: "TEXT DEFAULT ''" },
    { name: "relationship", type: "TEXT DEFAULT 'Single'" },
    { name: "cover_image", type: "TEXT DEFAULT ''" },
    { name: "stars", type: "INTEGER DEFAULT 0" },
    { name: "likes", type: "INTEGER DEFAULT 0" },
    { name: "is_owner", type: "BOOLEAN DEFAULT 0" },
    { name: "is_banned", type: "BOOLEAN DEFAULT 0" },
    { name: "mute_until", type: "DATETIME" },
    { name: "mute_chat_until", type: "DATETIME" },
    { name: "mute_private_until", type: "DATETIME" },
    { name: "mute_reason", type: "TEXT" },
    { name: "kicked_until", type: "DATETIME" },
    { name: "kick_reason", type: "TEXT" },
    { name: "last_reward_time", type: "DATETIME" },
    { name: "country", type: "TEXT DEFAULT 'GH'" },
    { name: "last_realm_time", type: "DATETIME" }
  ];

  columnsToAdd.forEach(col => {
    try {
      if (!userTableInfo.some(c => c.name === col.name)) {
        console.log(`Adding column ${col.name} to users table...`);
        db.exec(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`);
      }
    } catch (err) {
      console.error(`Failed to add column ${col.name}:`, err);
    }
  });
  
  // Ensure last_reward_time is populated for all users
  try {
    const checkCol = db.prepare("PRAGMA table_info(users)").all() as any[];
    if (checkCol.some(c => c.name === 'last_reward_time')) {
      db.exec("UPDATE users SET last_reward_time = CURRENT_TIMESTAMP WHERE last_reward_time IS NULL");
    }
  } catch (err) {
    console.error("Failed to update last_reward_time:", err);
  }

  // Rooms table migration
  try {
    const roomTableInfo = db.prepare("PRAGMA table_info(rooms)").all() as any[];
    if (!roomTableInfo.some(c => c.name === 'image')) {
      console.log("Adding column image to rooms table...");
      db.exec("ALTER TABLE rooms ADD COLUMN image TEXT");
    }
  } catch (err) {
    console.error("Failed to add column image to rooms table:", err);
  }

  // Messages table migration
  try {
    const msgTableInfo = db.prepare("PRAGMA table_info(messages)").all() as any[];
    const msgColumns = [
      { name: "avatar", type: "TEXT" },
      { name: "rank", type: "TEXT DEFAULT 'user'" },
      { name: "gender", type: "TEXT" }
    ];

    msgColumns.forEach(col => {
      try {
        if (!msgTableInfo.some(c => c.name === col.name)) {
          db.exec(`ALTER TABLE messages ADD COLUMN ${col.name} ${col.type}`);
        }
      } catch (err) {
        console.error(`Failed to add column ${col.name} to messages:`, err);
      }
    });
  } catch (err) {
    console.error("Failed to migrate messages table:", err);
  }
} catch (err) {
  console.error("Migration failed:", err);
}

// Initial rooms based on user request
const initialRooms = [
  { id: "infinity", name: "Infinity Room", description: "Welcome to TKC! 🌀💬 We're glad you're here 🫂. This is a chill place to talk, vibe, and make new friends and also learn new fun things 😎🤝", image: "https://picsum.photos/seed/infinity/100/100" },
  { id: "quiz", name: "Quiz Room", description: "Test your brain, challenge friends, and learn something new every day. Win bragging rights! 🤓", image: "https://picsum.photos/seed/quiz/100/100" },
  { id: "staff", name: "Staff room", description: "And of course, Staff need their private meetings too 😉", image: "https://picsum.photos/seed/staff/100/100" },
  { id: "music", name: "Music room", description: "🎶chill space to share, discover, and vibe to good music ..open to all genres and good energy.-🎶 ft(Rai)", image: "https://picsum.photos/seed/music/100/100" },
  { id: "commands", name: "Commands check", description: "No description has been written for this room", image: "https://picsum.photos/seed/commands/100/100" },
  { id: "art", name: "Art room", description: "Till art do us part🫶 ft(Rain and Mal)", image: "https://picsum.photos/seed/art/100/100" },
  { id: "complaint", name: "Complaint Room", description: "You can complain in this room. Staff members are requested to check this room time to time . 👍", image: "https://picsum.photos/seed/complaint/100/100" },
  { id: "void", name: "VOID", description: "Owner's private operation room. Restricted access. 🌌", image: "https://api.dicebear.com/7.x/shapes/svg?seed=void" },
];

// Clear existing rooms and insert new ones to match user request
db.prepare("DELETE FROM rooms WHERE created_by = 'system'").run();

initialRooms.forEach(room => {
  db.prepare("INSERT INTO rooms (id, name, description, image, created_by) VALUES (?, ?, ?, ?, ?)").run(room.id, room.name, room.description, room.image, "system");
});

// Ensure Bot users exist
const bots = [
  { username: "Jin", rank: "bot", avatar: "🎭" },
  { username: "Judge", rank: "bot", avatar: "🤖" },
  { username: "Choco", rank: "bot", avatar: "🐱" }
];

bots.forEach(bot => {
  const exists = db.prepare("SELECT * FROM users WHERE username = ?").get(bot.username);
  if (!exists) {
    db.prepare("INSERT INTO users (username, rank, avatar) VALUES (?, ?, ?)").run(bot.username, bot.rank, bot.avatar);
  }
});

// Create reports table
db.exec(`
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT, -- 'message' or 'profile'
    message_id INTEGER,
    target_username TEXT,
    reporter_username TEXT,
    reason TEXT,
    reported_content TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'pending'
  );

  CREATE TABLE IF NOT EXISTS quiz_questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT,
    answer TEXT,
    hint TEXT,
    points INTEGER DEFAULT 70,
    created_by TEXT DEFAULT 'system'
  );
`);

// Seed quiz questions if empty
const existingQuestions = db.prepare("SELECT COUNT(*) as count FROM quiz_questions").get() as { count: number };
if (existingQuestions.count === 0) {
  db.prepare("INSERT INTO quiz_questions (question, answer, hint, points, created_by) VALUES (?, ?, ?, ?, ?)").run("Who is the patron saint of foreign missions", "st francis", "___ francis", 70, "system");
  db.prepare("INSERT INTO quiz_questions (question, answer, hint, points, created_by) VALUES (?, ?, ?, ?, ?)").run("Scramble : adpreaprsei", "reappraised", "r_a_p_a_s_d", 70, "system");
  db.prepare("INSERT INTO quiz_questions (question, answer, hint, points, created_by) VALUES (?, ?, ?, ?, ?)").run("Scramble : abmtylmiu", "immutably", "i_m_t_b_y", 70, "system");
  db.prepare("INSERT INTO quiz_questions (question, answer, hint, points, created_by) VALUES (?, ?, ?, ?, ?)").run("Scramble : muaetdt", "mutated", "m_t_t_d", 70, "system");
}

import bcrypt from "bcryptjs";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  // Track active users: socket.id -> { username, room }
  const activeUsers = new Map<string, { username: string, room: string }>();
  const activeReports = new Set<number>(); // Set of message IDs that are reported
  
  let currentQuizQuestion: any = null;
  let isQuizAcceptingAnswers = false;
  let quizTimer: NodeJS.Timeout | null = null;
  let quizHintTimer: NodeJS.Timeout | null = null;
  let quizAnswerTimer: NodeJS.Timeout | null = null;

  const ticTacToeGames = new Map<string, {
    id: string;
    players: string[];
    board: (string | null)[];
    turn: string;
    status: 'waiting' | 'playing' | 'ended' | 'expired';
    winner?: string;
    loser?: string;
    room: string;
    messageId: number;
  }>();

  const rpsGames = new Map<string, {
    id: string;
    players: string[];
    moves: Record<string, string>; // username -> 'rock' | 'paper' | 'scissors'
    status: 'waiting' | 'playing' | 'ended' | 'expired';
    winner?: string;
    loser?: string;
    room: string;
    messageId: number;
  }>();

  const connectFourGames = new Map<string, {
    id: string;
    players: string[];
    board: (string | null)[][]; // 6 rows x 7 columns
    turn: string;
    status: 'waiting' | 'playing' | 'ended' | 'expired';
    winner?: string;
    loser?: string;
    room: string;
    messageId: number;
  }>();

  const RANK_WEIGHTS: Record<string, number> = {
  'Captain': 100,
  'Strategist': 90,
  'Rulers': 80,
  'Moderator': 70,
  'Trusted': 60,
  'X Rank': 50,
  'S Rank': 40,
  'A Rank': 30,
  'B Rank': 20,
  'C Rank': 10,
  'D Rank': 5,
  'E Rank': 0,
  'bot': 55,
  'Guest': 0
};

// Currency Reward Loop
  setInterval(() => {
    try {
      const now = new Date();
      // Check if column exists before running the loop
      const userTableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
      if (!userTableInfo.some(c => c.name === 'last_reward_time')) {
        console.warn("Skipping currency reward loop: last_reward_time column missing.");
        return;
      }

      activeUsers.forEach((data, socketId) => {
      const user = db.prepare("SELECT * FROM users WHERE username = ?").get(data.username);
      if (!user) return;

      const lastReward = new Date(user.last_reward_time);
      if (now.getTime() - lastReward.getTime() >= 60000) {
        let crystals = 10, rubies = 5, tokens = 0;
        const isStaff = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(user.rank);
        
        if (user.is_owner || user.username.toLowerCase() === 'infinity') {
          crystals = 3000; rubies = 1500; tokens = 150;
        } else if (isStaff) {
          crystals = 20; rubies = 10;
        }

        db.prepare("UPDATE users SET crystals = crystals + ?, rubies = rubies + ?, tokens = tokens + ?, last_reward_time = ? WHERE username = ?")
          .run(crystals, rubies, tokens, now.toISOString(), user.username);
        
        const updatedUser = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(user.username);
        io.to(socketId).emit("currency_update", updatedUser);
      }
    });
    } catch (err) {
      console.error("Error in currency reward loop:", err);
    }
  }, 30000); // Check every 30 seconds

  // Quiz Bot Logic
  const startQuizLoop = () => {
    setInterval(() => {
      if (currentQuizQuestion) return;

      const questions = db.prepare("SELECT * FROM quiz_questions").all();
      if (questions.length === 0) return;

      // Only start quiz if there are users in the quiz room
      const usersInQuiz = Array.from(activeUsers.values()).filter(u => u.room === 'quiz');
      if (usersInQuiz.length === 0) return;

      const question = questions[Math.floor(Math.random() * questions.length)];
      currentQuizQuestion = question;
      isQuizAcceptingAnswers = false;

      const judge = db.prepare("SELECT * FROM users WHERE username = 'Judge'").get();

      const msg = {
        room: 'quiz',
        username: judge.username,
        avatar: judge.avatar,
        rank: "bot",
        gender: "other",
        text: `❓ QUESTION: ${question.question}\n📖 Get ready!`,
        timestamp: new Date().toISOString(),
        isQuiz: true
      };
      io.to('quiz').emit("receive_message", msg);

      // After 15 seconds, allow answers
      quizTimer = setTimeout(() => {
        if (currentQuizQuestion && currentQuizQuestion.id === question.id) {
          isQuizAcceptingAnswers = true;
          const goMsg = {
            room: 'quiz',
            username: judge.username,
            avatar: judge.avatar,
            rank: "bot",
            gender: "other",
            text: `🚀 GO! (${question.answer.split(' ').length} word(s))`,
            timestamp: new Date().toISOString(),
            isQuiz: true
          };
          io.to('quiz').emit("receive_message", goMsg);

          // Hint after 5 seconds of answering time
          quizHintTimer = setTimeout(() => {
            if (currentQuizQuestion && currentQuizQuestion.id === question.id && isQuizAcceptingAnswers) {
              const hintMsg = {
                room: 'quiz',
                username: judge.username,
                avatar: judge.avatar,
                rank: "bot",
                gender: "other",
                text: `⭐ HINT: ${question.hint}`,
                timestamp: new Date().toISOString(),
                isQuiz: true
              };
              io.to('quiz').emit("receive_message", hintMsg);
            }
          }, 5000);

          // End quiz after 15 seconds of answering time
          quizAnswerTimer = setTimeout(() => {
            if (currentQuizQuestion && currentQuizQuestion.id === question.id && isQuizAcceptingAnswers) {
              const failMsg = {
                room: 'quiz',
                username: judge.username,
                avatar: judge.avatar,
                rank: "bot",
                gender: "other",
                text: `Nobody got it. The answer was: ${question.answer}`,
                timestamp: new Date().toISOString(),
                isQuiz: true,
                status: 'fail'
              };
              io.to('quiz').emit("receive_message", failMsg);
              currentQuizQuestion = null;
              isQuizAcceptingAnswers = false;
            }
          }, 15000);
        }
      }, 15000);

    }, 30000); // Check every 30 seconds to start a new quiz
  };

  startQuizLoop();

  // Socket.io logic
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("register", async (data, callback) => {
      const { username, password, email, gender, birthDate } = data;
      const normalizedUsername = username.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedUsername || !password || !normalizedEmail) {
        return callback({ success: false, message: "All fields are required." });
      }

      try {
        const existingUser = db.prepare("SELECT * FROM users WHERE username = ? OR email = ?").get(normalizedUsername, normalizedEmail);
        if (existingUser) {
          return callback({ success: false, message: "Username or Email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Calculate age from birthDate
        const birth = new Date(birthDate);
        const now = new Date();
        let age = now.getFullYear() - birth.getFullYear();
        const m = now.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
            age--;
        }

        db.prepare("INSERT INTO users (username, password, email, gender, birth_date, age) VALUES (?, ?, ?, ?, ?, ?)")
          .run(normalizedUsername, hashedPassword, normalizedEmail, gender, birthDate, age);

        callback({ success: true, message: "Registration successful! Please login." });
      } catch (err) {
        console.error("Registration error:", err);
        callback({ success: false, message: "An error occurred during registration." });
      }
    });

    socket.on("login", async (data, callback) => {
      const { identifier, password } = data; // identifier can be username or email
      const normalizedIdentifier = identifier.trim();

      try {
        const user = db.prepare("SELECT * FROM users WHERE username = ? OR email = ?").get(normalizedIdentifier, normalizedIdentifier.toLowerCase());
        
        if (!user || !user.password) {
          return callback({ success: false, message: "Invalid username/email or password." });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
          return callback({ success: false, message: "Invalid username/email or password." });
        }

        // Check if already logged in
        const isAlreadyLoggedIn = Array.from(activeUsers.values()).some(
          (u) => u.username === user.username
        );
        if (isAlreadyLoggedIn) {
          return callback({ success: false, message: "Account is already logged in." });
        }

        callback({ success: true, user: {
          username: user.username,
          rank: user.rank,
          age: user.age,
          gender: user.gender,
          avatar: user.avatar
        }});
      } catch (err) {
        console.error("Login error:", err);
        callback({ success: false, message: "An error occurred during login." });
      }
    });

    socket.on("guest_login", (data, callback) => {
      const { username } = data;
      const normalizedUsername = username.trim();

      if (!normalizedUsername) {
        return callback({ success: false, message: "Username is required." });
      }

      // Check if username is already in use by an active connection
      const isTaken = Array.from(activeUsers.values()).some(
        (u) => u.username.toLowerCase() === normalizedUsername.toLowerCase()
      );

      if (isTaken) {
        return callback({ success: false, message: "Username is already logged in." });
      }

      // Check if username is a registered account
      const registeredUser = db.prepare("SELECT * FROM users WHERE username = ?").get(normalizedUsername);
      if (registeredUser && registeredUser.password) {
        return callback({ success: false, message: "This username is registered. Please login with password." });
      }

      callback({ success: true, user: {
        username: normalizedUsername,
        rank: 'Guest',
        age: 18,
        gender: 'other',
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest"
      }});
    });

    socket.on("check_login", (data, callback) => {
      const { username } = data;
      const normalizedUsername = username.trim();

      // 1. Check if username is "Infinity" (Owner only)
      if (normalizedUsername.toLowerCase() === "infinity") {
        // If it's Infinity, we let them in, but we'll verify rank later or just assume it's the owner
        // For simplicity, we'll allow "Infinity" but ensure it's the owner rank in DB
      }

      // 2. Check if username is already in use by an active connection
      const isTaken = Array.from(activeUsers.values()).some(
        (u) => u.username.toLowerCase() === normalizedUsername.toLowerCase()
      );

      if (isTaken) {
        return callback({ success: false, message: "Username is already logged in." });
      }

      const user = db.prepare("SELECT rank FROM users WHERE username = ?").get(normalizedUsername);
      callback({ success: true, rank: user ? user.rank : 'E Rank' });
    });

    socket.on("join_room", (data) => {
      const { room, username, age, gender, avatar } = data;
      const normalizedUsername = username.trim();
      
      // Check if banned
      const userCheck = db.prepare("SELECT is_banned, kicked_until, kick_reason FROM users WHERE username = ?").get(normalizedUsername);
      if (userCheck && userCheck.is_banned) {
        socket.emit("error_message", "You are banned from this chat.");
        return;
      }

      if (userCheck && userCheck.kicked_until && new Date(userCheck.kicked_until) > new Date()) {
        const timeLeft = Math.ceil((new Date(userCheck.kicked_until).getTime() - new Date().getTime()) / 60000);
        socket.emit("kicked_status", { reason: userCheck.kick_reason, timeLeft });
        return;
      }

      // Check if room is VOID
      if (room === 'void' && normalizedUsername.toLowerCase() !== 'infinity') {
        socket.emit("error_message", "Access Denied: Only Infinity can enter the VOID.");
        return;
      }

      socket.join(room);
      activeUsers.set(socket.id, { username: normalizedUsername, room });
      
      // Ensure user exists in DB and get their rank
      let user = db.prepare("SELECT * FROM users WHERE username = ?").get(normalizedUsername);
      
      if (!user) {
        const now = new Date().toISOString();
        // Special case: "Infinity" is always owner
        if (normalizedUsername.toLowerCase() === "infinity") {
          db.prepare("INSERT INTO users (username, rank, age, gender, avatar, is_owner, last_reward_time, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(normalizedUsername, 'Captain', age, gender, avatar, 1, now, 'GH');
        } else {
          // All other new users are regular users (E Rank)
          db.prepare("INSERT INTO users (username, rank, age, gender, avatar, last_reward_time, country) VALUES (?, ?, ?, ?, ?, ?, ?)").run(normalizedUsername, 'E Rank', age, gender, avatar, now, 'GH');
        }
        user = db.prepare("SELECT * FROM users WHERE username = ?").get(normalizedUsername);
      } else {
        // Update profile info if provided
        if (age) db.prepare("UPDATE users SET age = ? WHERE username = ?").run(age, normalizedUsername);
        if (gender) db.prepare("UPDATE users SET gender = ? WHERE username = ?").run(gender, normalizedUsername);
        if (avatar) db.prepare("UPDATE users SET avatar = ? WHERE username = ?").run(avatar, normalizedUsername);
        
        // Ensure "Infinity" is owner and Captain
        if (normalizedUsername.toLowerCase() === "infinity") {
          db.prepare("UPDATE users SET rank = 'Captain', is_owner = 1 WHERE username = ?").run(normalizedUsername);
        }
        user = db.prepare("SELECT * FROM users WHERE username = ?").get(normalizedUsername);
      }
      
      socket.emit("user_info", user);
      
      // Send active reports status to staff/owner
      const isStaff = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(user.rank);
      if (isStaff || user.is_owner) {
        socket.emit("reports_status", activeReports.size > 0);
      }
      
      // Send last 50 messages from this room
      const messages = db.prepare("SELECT * FROM messages WHERE room = ? ORDER BY timestamp DESC LIMIT 50").all(room);
      socket.emit("load_messages", messages.reverse());

      // Send rooms list
      const rooms = db.prepare("SELECT * FROM rooms").all();
      socket.emit("rooms_list", rooms);

      // Bot Welcome
      const welcomeMsg = {
        room,
        username: "Bot",
        avatar: "🎭",
        rank: "bot",
        text: `Welcome to ${room}, ${normalizedUsername}! Have a fun and safe chat! 🌟`,
        timestamp: new Date().toISOString(),
      };
      socket.emit("receive_message", welcomeMsg);

      // Broadcast updated online users list
      broadcastOnlineUsers(room);
    });

    const broadcastOnlineUsers = (room: string) => {
      const roomSockets = io.sockets.adapter.rooms.get(room);
      if (!roomSockets) return;

      const usersInRoom: any[] = [];
      roomSockets.forEach((socketId) => {
        const userData = activeUsers.get(socketId);
        if (userData && userData.room === room) {
          const user = db.prepare("SELECT username, rank, age, gender, avatar, is_owner FROM users WHERE username = ?").get(userData.username);
          if (user) usersInRoom.push(user);
        }
      });

      // Add Bot to online users list if it's not already there (Bot is always "online")
      if (!usersInRoom.find(u => u.username === "Jin")) {
        usersInRoom.push({ username: "Jin", rank: "bot", gender: "other", avatar: "🎭" });
      }

      const rankOrder = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted', 'bot', 'X Rank', 'S Rank', 'A Rank', 'B Rank', 'C Rank', 'D Rank', 'E Rank'];
      usersInRoom.sort((a, b) => {
        return rankOrder.indexOf(a.rank) - rankOrder.indexOf(b.rank);
      });

      io.to(room).emit("online_users", usersInRoom);
    };

    socket.on("update_rank", (data) => {
      const { targetUsername, newRank, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      
      if (!admin) return;

      const userRanks = ['X Rank', 'S Rank', 'A Rank', 'B Rank', 'C Rank', 'D Rank', 'E Rank'];
      const staffRanks = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'];

      const isStaff = staffRanks.includes(admin.rank);

      if (admin.is_owner || admin.rank === 'Captain') {
        // Owner/Captain can promote to anything (or at least Captains are often treated as owners)
        if (targetUsername.toLowerCase() === "infinity") return;
        
        db.prepare("UPDATE users SET rank = ? WHERE username = ?").run(newRank, targetUsername);
        io.emit("rank_changed", { username: targetUsername, rank: newRank });
      } else if (isStaff) {
        // Other staff can only promote to user ranks
        if (!userRanks.includes(newRank)) return;
        
        const target = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(targetUsername);
        if (target && (staffRanks.includes(target.rank) || target.is_owner)) return;

        db.prepare("UPDATE users SET rank = ? WHERE username = ?").run(newRank, targetUsername);
        io.emit("rank_changed", { username: targetUsername, rank: newRank });
      }
    });

    socket.on("get_user_profile", (targetUsername, callback) => {
      const user = db.prepare("SELECT * FROM users WHERE username = ?").get(targetUsername);
      if (user) {
        callback(user);
      } else {
        callback(null);
      }
    });

    socket.on("update_profile", (data) => {
      const { username, bio, mood, relationship, avatar, cover_image, age, gender, country } = data;
      const stmt = db.prepare(`
        UPDATE users SET 
          bio = COALESCE(?, bio), 
          mood = COALESCE(?, mood), 
          relationship = COALESCE(?, relationship),
          avatar = COALESCE(?, avatar),
          cover_image = COALESCE(?, cover_image),
          age = COALESCE(?, age),
          gender = COALESCE(?, gender),
          country = COALESCE(?, country)
        WHERE username = ?
      `);
      stmt.run(bio, mood, relationship, avatar, cover_image, age, gender, country, username);
      
      const updatedUser = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
      socket.emit("user_info", updatedUser);
    });

    socket.on("add_room", (data) => {
      const { adminUsername, roomId, name, description } = data;
      const admin = db.prepare("SELECT is_owner FROM users WHERE username = ?").get(adminUsername);
      if (admin && admin.is_owner) {
        db.prepare("INSERT INTO rooms (id, name, description, created_by) VALUES (?, ?, ?, ?)").run(roomId, name, description, adminUsername);
        const rooms = db.prepare("SELECT * FROM rooms").all();
        io.emit("rooms_list", rooms);
      }
    });

    socket.on("delete_room", (data) => {
      const { adminUsername, roomId } = data;
      const admin = db.prepare("SELECT is_owner FROM users WHERE username = ?").get(adminUsername);
      if (admin && admin.is_owner) {
        db.prepare("DELETE FROM rooms WHERE id = ?").run(roomId);
        const rooms = db.prepare("SELECT * FROM rooms").all();
        io.emit("rooms_list", rooms);
      }
    });

    socket.on("send_private_message", (data) => {
      const { sender, receiver, text } = data;
      
      const user = db.prepare("SELECT mute_until, mute_private_until FROM users WHERE username = ?").get(sender);
      if (user) {
        if (user.mute_until && new Date(user.mute_until) > new Date()) {
          socket.emit("error_message", `You are muted until ${new Date(user.mute_until).toLocaleString()}`);
          return;
        }
        if (user.mute_private_until && new Date(user.mute_private_until) > new Date()) {
          socket.emit("error_message", `You are private-muted until ${new Date(user.mute_private_until).toLocaleString()}`);
          return;
        }
      }

      db.prepare("INSERT INTO private_messages (sender, receiver, text) VALUES (?, ?, ?)").run(sender, receiver, text);
      
      // Notify receiver if online
      activeUsers.forEach((u, sid) => {
        if (u.username === receiver) {
          io.to(sid).emit("receive_private_message", { sender, text, timestamp: new Date().toISOString() });
        }
      });
    });

    socket.on("get_private_messages", (data, callback) => {
      const { user1, user2 } = data;
      const msgs = db.prepare(`
        SELECT * FROM private_messages 
        WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)
        ORDER BY timestamp ASC
      `).all(user1, user2, user2, user1);
      callback(msgs);
    });

    socket.on("remove_friend", (data, callback) => {
      const { username, targetUsername } = data;
      db.prepare("DELETE FROM friends WHERE (user1 = ? AND user2 = ?) OR (user1 = ? AND user2 = ?)").run(username, targetUsername, targetUsername, username);
      if (callback) callback({ success: true });
    });

    socket.on("ignore_user", (data, callback) => {
      const { username, targetUsername } = data;
      try {
        db.prepare("INSERT INTO ignored_users (username, ignored_username) VALUES (?, ?)").run(username, targetUsername);
        if (callback) callback({ success: true });
      } catch (err) {
        if (callback) callback({ success: false, message: "Already ignored" });
      }
    });

    socket.on("unignore_user", (data, callback) => {
      const { username, targetUsername } = data;
      db.prepare("DELETE FROM ignored_users WHERE username = ? AND ignored_username = ?").run(username, targetUsername);
      if (callback) callback({ success: true });
    });

    socket.on("send_gift", (data, callback) => {
      const { sender, receiver, amount, type } = data;
      const user = db.prepare("SELECT crystals, rubies FROM users WHERE username = ?").get(sender);
      if (!user) return;

      if (type === 'crystals' && user.crystals < amount) {
        return callback({ success: false, message: "Not enough crystals" });
      }
      if (type === 'rubies' && user.rubies < amount) {
        return callback({ success: false, message: "Not enough rubies" });
      }

      db.prepare(`UPDATE users SET ${type} = ${type} - ? WHERE username = ?`).run(amount, sender);
      db.prepare(`UPDATE users SET ${type} = ${type} + ? WHERE username = ?`).run(amount, receiver);
      
      // Notify receiver
      activeUsers.forEach((u, sid) => {
        if (u.username === receiver) {
          io.to(sid).emit("gift_received", { sender, amount, type });
        }
      });

      callback({ success: true });
    });

    socket.on("send_message", async (data) => {
      const { room, username, avatar, text } = data;
      
      const user = db.prepare("SELECT rank, gender, mute_until, mute_chat_until, mute_reason, last_realm_time, is_owner FROM users WHERE username = ?").get(username);
      if (!user) return;

      // Check if muted
      if (user.mute_until && new Date(user.mute_until) > new Date()) {
        const reason = user.mute_reason ? ` Reason: ${user.mute_reason}` : "";
        socket.emit("error_message", `You are muted until ${new Date(user.mute_until).toLocaleString()}.${reason}`);
        return;
      }
      if (user.mute_chat_until && new Date(user.mute_chat_until) > new Date()) {
        socket.emit("error_message", `You are chat-muted until ${new Date(user.mute_chat_until).toLocaleString()}`);
        return;
      }

      const rank = user.rank;
      const gender = user.gender || 'other';

      // Profanity filter
      const cleanText = filter.isProfane(text) ? filter.clean(text) : text;
      
      // Handle /clear command
      if (cleanText.startsWith("/clear")) {
        const isAuthorized = ['Captain', 'Strategist'].includes(user.rank);
        if (isAuthorized) {
          db.prepare("DELETE FROM messages WHERE room = ?").run(room);
          io.to(room).emit("room_cleared", { username });
          
          const systemMsg = {
            room,
            username: "System",
            avatar: "⚙️",
            rank: "bot",
            text: `Room cleared by ${username}`,
            timestamp: new Date().toISOString(),
          };
          io.to(room).emit("receive_message", systemMsg);
          return;
        } else {
          socket.emit("error_message", "You are not authorized to clear the room.");
          return;
        }
      }

      // Handle /realm command
      if (cleanText.startsWith("/realm")) {
        const now = new Date();
        const lastUse = user.last_realm_time ? new Date(user.last_realm_time) : null;
        const isOwner = user.is_owner === 1;
        
        if (!isOwner && lastUse && (now.getTime() - lastUse.getTime()) < 24 * 60 * 60 * 1000) {
          const nextUse = new Date(lastUse.getTime() + 24 * 60 * 60 * 1000);
          socket.emit("error_message", `The realm is still stabilizing. You can use it again at ${nextUse.toLocaleString()}.`);
          return;
        }

        db.prepare("UPDATE users SET last_realm_time = ? WHERE username = ?").run(now.toISOString(), username);
        socket.emit("trigger_realm");
        return;
      }

      const msg = {
        room,
        username,
        avatar,
        rank,
        gender,
        text: cleanText,
        timestamp: new Date().toISOString(),
      };

      // Save to DB
      const stmt = db.prepare("INSERT INTO messages (room, username, avatar, rank, gender, text, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)");
      const result = stmt.run(room, username, avatar, rank, gender, cleanText, msg.timestamp);
      (msg as any).id = result.lastInsertRowid;

      io.to(room).emit("receive_message", msg);

      // Quiz Logic
      if (room === 'quiz' && currentQuizQuestion && isQuizAcceptingAnswers && cleanText.toLowerCase().trim() === currentQuizQuestion.answer.toLowerCase().trim()) {
        const winner = username;
        const points = currentQuizQuestion.points || 50;
        db.prepare("UPDATE users SET crystals = crystals + ? WHERE username = ?").run(points, winner);
        
        const winnerMsg = {
          room: 'quiz',
          username: "Judge",
          avatar: "🤖",
          rank: "bot",
          text: `🏆 CORRECT! ${winner} answered first and wins ${points} crystals! The answer was: ${currentQuizQuestion.answer}`,
          timestamp: new Date().toISOString(),
        };
        io.to('quiz').emit("receive_message", winnerMsg);
        
        // Reset question
        currentQuizQuestion = null;
        isQuizAcceptingAnswers = false;
        if (quizTimer) clearTimeout(quizTimer);
        if (quizHintTimer) clearTimeout(quizHintTimer);
        if (quizAnswerTimer) clearTimeout(quizAnswerTimer);
        
        // Update winner's currency
        const updatedUser = db.prepare("SELECT * FROM users WHERE username = ?").get(winner);
        const winnerSocketId = Array.from(activeUsers.entries()).find(([_, sid]) => sid.username === winner)?.[0];
        if (winnerSocketId) {
          io.to(winnerSocketId).emit("currency_update", updatedUser);
        }
      }

      // Chatbot Logic
      if (cleanText.toLowerCase().includes("jin") || Math.random() < 0.05) {
        io.to(room).emit("request_bot_response", { room, originalText: cleanText, senderUsername: username });
      }
    });

    socket.on("send_global_shout", (data) => {
      const { username, text } = data;
      const user = db.prepare("SELECT crystals FROM users WHERE username = ?").get(username);
      const cost = 50; // Cost 50 Gold
      
      if (user && user.crystals >= cost) {
        db.prepare("UPDATE users SET crystals = crystals - ? WHERE username = ?").run(cost, username);
        const updatedUser = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
        socket.emit("currency_update", updatedUser);
        
        io.emit("global_shout", { 
          username, 
          text, 
          timestamp: new Date().toISOString(),
          avatar: updatedUser.avatar,
          rank: updatedUser.rank
        });
      } else {
        socket.emit("error_message", "Not enough Gold for a Global Shout! (Costs 50 Gold)");
      }
    });

    socket.on("change_username", (data) => {
      const { targetUsername, adminUsername, newUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      if (!admin) return;

      const isHighStaff = admin.is_owner || admin.rank === 'Captain';
      if (!isHighStaff) return;

      if (!newUsername || newUsername.length < 3) return;

      try {
        db.prepare("UPDATE users SET username = ? WHERE username = ?").run(newUsername, targetUsername);
        db.prepare("UPDATE messages SET username = ? WHERE username = ?").run(newUsername, targetUsername);
        db.prepare("UPDATE private_messages SET sender = ? WHERE sender = ?").run(newUsername, targetUsername);
        db.prepare("UPDATE private_messages SET receiver = ? WHERE receiver = ?").run(newUsername, targetUsername);
        
        io.emit("username_changed", { oldUsername: targetUsername, newUsername });
      } catch (err) {
        socket.emit("error_message", "Username already taken or invalid.");
      }
    });

    socket.on("report_message", (data) => {
      const { messageId, username, reason } = data;
      const msg = db.prepare("SELECT * FROM messages WHERE id = ?").get(messageId);
      if (msg) {
        db.prepare("INSERT INTO reports (type, message_id, reporter_username, reason, reported_content, target_username) VALUES (?, ?, ?, ?, ?, ?)").run(
          'message', messageId, username, reason, msg.text, msg.username
        );
        io.emit("reports_status", true);
      }
    });

    socket.on("report_profile", (data) => {
      const { targetUsername, reporterUsername, reason } = data;
      db.prepare("INSERT INTO reports (type, target_username, reporter_username, reason) VALUES (?, ?, ?, ?)").run(
        'profile', targetUsername, reporterUsername, reason
      );
      io.emit("reports_status", true);
    });

    socket.on("get_reports", (data) => {
      const { adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      const isStaff = admin && (['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(admin.rank) || admin.is_owner === 1);
      
      if (isStaff) {
        const reports = db.prepare("SELECT * FROM reports WHERE status = 'pending' ORDER BY timestamp DESC").all();
        socket.emit("receive_reports", reports);
      }
    });

    socket.on("report_action", (data) => {
      const { reportId, action, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      const isStaff = admin && (['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(admin.rank) || admin.is_owner === 1);
      
      if (isStaff) {
        if (action === 'dismantle') {
          const report = db.prepare("SELECT * FROM reports WHERE id = ?").get(reportId);
          if (report && report.type === 'message') {
            db.prepare("DELETE FROM messages WHERE id = ?").run(report.message_id);
            io.emit("message_deleted", report.message_id);
          }
          // For profile reports, maybe we do something else, but user said "Dismantle"
        }
        db.prepare("UPDATE reports SET status = ? WHERE id = ?").run(action === 'dismantle' ? 'dismantled' : 'ignored', reportId);
        
        const activeReportsCount = db.prepare("SELECT COUNT(*) as count FROM reports WHERE status = 'pending'").get().count;
        io.emit("reports_status", activeReportsCount > 0);
        
        // Refresh reports for the admin
        const reports = db.prepare("SELECT * FROM reports WHERE status = 'pending' ORDER BY timestamp DESC").all();
        socket.emit("receive_reports", reports);
      }
    });

    socket.on("delete_message", (data) => {
      const { messageId, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      const isStaff = admin && (['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(admin.rank) || admin.is_owner === 1);
      
      if (isStaff) {
        db.prepare("DELETE FROM messages WHERE id = ?").run(messageId);
        activeReports.delete(messageId);
        
        io.emit("message_deleted", messageId);
        io.emit("reports_status", activeReports.size > 0);
      }
    });

    socket.on("warn_user", (data) => {
      const { targetUsername, reason, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      const target = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(targetUsername);
      
      if (!admin || !target) return;
      
      const adminWeight = RANK_WEIGHTS[admin.rank] || 0;
      const targetWeight = RANK_WEIGHTS[target.rank] || 0;
      
      // Staff can only moderate lower ranks, not same or higher, and not themselves
      if (adminUsername === targetUsername) return;
      if (adminWeight <= targetWeight && !admin.is_owner) {
        socket.emit("error_message", "You cannot moderate someone of equal or higher rank.");
        return;
      }

      db.prepare("INSERT INTO warnings (username, reason, admin_username) VALUES (?, ?, ?)").run(targetUsername, reason, adminUsername);
      
      // Send real-time warning to target user
      activeUsers.forEach((u, sid) => {
        if (u.username === targetUsername) {
          io.to(sid).emit("user_warned", { reason, adminUsername });
        }
      });
    });

    socket.on("resign_game", (data) => {
      const { gameId, type, username } = data;
      if (type === 'tictactoe') {
        const game = ticTacToeGames.get(gameId);
        if (game && game.status === 'playing') {
          game.status = 'ended';
          game.loser = username;
          game.winner = game.players.find(p => p !== username);
          ticTacToeGames.set(gameId, game);
          io.emit("tictactoe_resigned", game);
        }
      } else if (type === 'rps') {
        const game = rpsGames.get(gameId);
        if (game && game.status === 'playing') {
          game.status = 'ended';
          game.loser = username;
          game.winner = game.players.find(p => p !== username);
          rpsGames.set(gameId, game);
          io.emit("rps_resigned", game);
        }
      } else if (type === 'connect4') {
        const game = connectFourGames.get(gameId);
        if (game && game.status === 'playing') {
          game.status = 'ended';
          game.loser = username;
          game.winner = game.players.find(p => p !== username);
          connectFourGames.set(gameId, game);
          io.emit("connect4_resigned", game);
        }
      }
    });

    socket.on("play_again_request", (data) => {
      const { opponent, gameType, username } = data;
      const opponentSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === opponent)?.[0];
      if (opponentSocketId) {
        io.to(opponentSocketId).emit("play_again_offered", { from: username, gameType });
      }
    });

    socket.on("update_bot_profile", (data) => {
      const { botUsername, avatar, cover_image, adminUsername } = data;
      if (adminUsername.toLowerCase() !== 'infinity') return;

      const stmt = db.prepare("UPDATE users SET avatar = COALESCE(?, avatar), cover_image = COALESCE(?, cover_image) WHERE username = ? AND rank = 'bot'");
      stmt.run(avatar, cover_image, botUsername);
      
      const updatedBot = db.prepare("SELECT * FROM users WHERE username = ?").get(botUsername);
      io.emit("bot_profile_updated", updatedBot);
    });

    socket.on("add_quiz_question", (data) => {
      const { question, answer, hint, points, adminUsername } = data;
      if (adminUsername.toLowerCase() !== 'infinity') return;

      db.prepare("INSERT INTO quiz_questions (question, answer, hint, points, created_by) VALUES (?, ?, ?, ?, ?)").run(question, answer, hint, points, adminUsername);
    });

    socket.on("clear_quiz_questions", (data) => {
      const { adminUsername } = data;
      if (adminUsername.toLowerCase() !== 'infinity') return;

      db.prepare("DELETE FROM quiz_questions").run();
    });

    socket.on("kick_user", (data) => {
      const { targetUsername, reason, duration, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      const target = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(targetUsername);
      
      if (!admin || !target) return;
      
      const adminWeight = RANK_WEIGHTS[admin.rank] || 0;
      const targetWeight = RANK_WEIGHTS[target.rank] || 0;
      
      if (adminUsername === targetUsername) return;
      if (adminWeight <= targetWeight) {
        socket.emit("error_message", "You cannot moderate someone of equal or higher rank.");
        return;
      }

      const isStaff = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(admin.rank) || admin.is_owner === 1;
      
      if (isStaff) {
        const kickedUntil = new Date(Date.now() + duration * 60000).toISOString();
        db.prepare("UPDATE users SET kicked_until = ?, kick_reason = ? WHERE username = ?").run(kickedUntil, reason, targetUsername);
        
        // Disconnect user
        const targetSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === targetUsername)?.[0];
        if (targetSocketId) {
          io.to(targetSocketId).emit("kicked_status", { reason, timeLeft: duration });
          const socket = io.sockets.sockets.get(targetSocketId);
          if (socket) socket.disconnect();
        }
      }
    });

    socket.on("mute_user", (data) => {
      const { targetUsername, reason, duration, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      const target = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(targetUsername);
      
      if (!admin || !target) return;
      
      const adminWeight = RANK_WEIGHTS[admin.rank] || 0;
      const targetWeight = RANK_WEIGHTS[target.rank] || 0;
      
      if (adminUsername === targetUsername) return;
      if (adminWeight <= targetWeight) {
        socket.emit("error_message", "You cannot moderate someone of equal or higher rank.");
        return;
      }

      const isStaff = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(admin.rank) || admin.is_owner === 1;
      
      if (isStaff) {
        const muteUntil = new Date(Date.now() + duration * 60000).toISOString();
        db.prepare("UPDATE users SET mute_until = ?, mute_reason = ? WHERE username = ?").run(muteUntil, reason, targetUsername);
        
        // Notify user
        const targetSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === targetUsername)?.[0];
        if (targetSocketId) {
          io.to(targetSocketId).emit("user_muted", { reason, muteUntil });
        }
      }
    });

    socket.on("ban_user", (data) => {
      const { targetUsername, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      const target = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(targetUsername);
      
      if (!admin || !target) return;
      
      const adminWeight = RANK_WEIGHTS[admin.rank] || 0;
      const targetWeight = RANK_WEIGHTS[target.rank] || 0;
      
      if (adminUsername === targetUsername) return;
      if (adminWeight <= targetWeight) {
        socket.emit("error_message", "You cannot moderate someone of equal or higher rank.");
        return;
      }

      const isStaff = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'].includes(admin.rank) || admin.is_owner === 1;
      
      if (isStaff) {
        db.prepare("UPDATE users SET is_banned = 1 WHERE username = ?").run(targetUsername);
        
        // Disconnect user
        const targetSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === targetUsername)?.[0];
        if (targetSocketId) {
          io.to(targetSocketId).emit("error_message", "You have been permanently banned.");
          const socket = io.sockets.sockets.get(targetSocketId);
          if (socket) socket.disconnect();
        }
      }
    });

    socket.on("send_friend_request", (data, callback) => {
      const { sender, receiver } = data;
      try {
        db.prepare("INSERT INTO friends (sender, receiver, status) VALUES (?, ?, 'pending')").run(sender, receiver);
        
        // Notify receiver
        const receiverSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === receiver)?.[0];
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("new_friend_request", { sender });
        }
        callback({ success: true });
      } catch (err) {
        callback({ success: false, message: "Request already sent or error occurred." });
      }
    });

    socket.on("accept_friend_request", (data) => {
      const { sender, receiver } = data;
      db.prepare("UPDATE friends SET status = 'accepted' WHERE sender = ? AND receiver = ?").run(sender, receiver);
      
      // Notify sender
      const senderSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === sender)?.[0];
      if (senderSocketId) {
        io.to(senderSocketId).emit("friend_request_accepted", { receiver });
      }
    });

    socket.on("decline_friend_request", (data) => {
      const { sender, receiver } = data;
      db.prepare("DELETE FROM friends WHERE sender = ? AND receiver = ?").run(sender, receiver);
    });

    socket.on("get_friends", (username, callback) => {
      const friends = db.prepare(`
        SELECT * FROM friends 
        WHERE (sender = ? OR receiver = ?) AND status = 'accepted'
      `).all(username, username);
      callback(friends);
    });

    socket.on("get_pending_requests", (username, callback) => {
      const requests = db.prepare("SELECT * FROM friends WHERE receiver = ? AND status = 'pending'").all(username);
      callback(requests);
    });

    socket.on("clear_reports", (data) => {
      const { adminUsername } = data;
      const admin = db.prepare("SELECT rank FROM users WHERE username = ?").get(adminUsername);
      if (admin && (admin.rank === 'staff' || admin.rank === 'owner')) {
        activeReports.clear();
        io.emit("reports_status", false);
      }
    });

    socket.on("send_global_notification", (data) => {
      const { adminUsername, message } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      if (!admin) return;
      
      const staffRanks = ['Captain', 'Strategist', 'Rulers', 'Moderator', 'Trusted'];
      if (!staffRanks.includes(admin.rank) && !admin.is_owner) return;

      io.emit("global_notification", { sender: adminUsername, message, timestamp: new Date().toISOString() });
    });

    socket.on("send_bot_message", (data) => {
      const { room, text } = data;
      const botMsg = {
        room,
        username: "Jin",
        avatar: "🎭",
        rank: "bot",
        gender: "other",
        text,
        timestamp: new Date().toISOString(),
      };
      const stmt = db.prepare("INSERT INTO messages (room, username, avatar, rank, gender, text, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)");
      const result = stmt.run(room, "Jin", botMsg.avatar, "bot", "other", text, botMsg.timestamp);
      (botMsg as any).id = result.lastInsertRowid;
      io.to(room).emit("receive_message", botMsg);
    });

    socket.on("share_wallet", (data, callback) => {
      const { sender, receiver, amount, type } = data;
      const senderUser = db.prepare("SELECT crystals, rubies, tokens, rank, is_owner FROM users WHERE username = ?").get(sender);
      if (!senderUser) return callback({ success: false, message: "Sender not found" });

      if (amount < 300 || amount > 30000) {
        return callback({ success: false, message: "Amount must be between 300 and 30000" });
      }

      if (type === 'tokens' && !senderUser.is_owner && sender.toLowerCase() !== 'infinity') {
        return callback({ success: false, message: "Only the owner can share tokens" });
      }

      if (senderUser[type] < amount) {
        return callback({ success: false, message: `Not enough ${type}` });
      }

      db.prepare(`UPDATE users SET ${type} = ${type} - ? WHERE username = ?`).run(amount, sender);
      db.prepare(`UPDATE users SET ${type} = ${type} + ? WHERE username = ?`).run(amount, receiver);
      
      // Notify receiver
      activeUsers.forEach((u, sid) => {
        if (u.username === receiver) {
          io.to(sid).emit("currency_received", { sender, amount, type });
          const updatedReceiver = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(receiver);
          io.to(sid).emit("currency_update", updatedReceiver);
        }
        if (u.username === sender) {
          const updatedSender = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(sender);
          io.to(sid).emit("currency_update", updatedSender);
        }
      });

      callback({ success: true });
    });

    socket.on("buy_rank", (data, callback) => {
      const { username, rankToBuy } = data;
      const user = db.prepare("SELECT crystals, rank FROM users WHERE username = ?").get(username);
      if (!user) return callback({ success: false, message: "User not found" });

      const prices: Record<string, number> = {
        'D Rank': 5000,
        'C Rank': 10000,
        'B Rank': 35000,
        'A Rank': 75000,
        'S Rank': 300000,
        'X Rank': 1000000
      };

      const price = prices[rankToBuy];
      if (!price) return callback({ success: false, message: "Invalid rank" });

      if (user.crystals < price) {
        // Penalty: Kick for 5 minutes
        const kickedUntil = new Date(Date.now() + 5 * 60000).toISOString();
        db.prepare("UPDATE users SET kicked_until = ?, kick_reason = ? WHERE username = ?")
          .run(kickedUntil, "🚨 Penalty: Attempted to buy a rank beyond funds 🚨", username);
        
        callback({ success: false, message: "🚨 Penalty: Attempted to buy a rank beyond funds 🚨" });
        
        const targetSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === username)?.[0];
        if (targetSocketId) {
          io.to(targetSocketId).emit("kicked_status", { reason: "🚨 Penalty: Attempted to buy a rank beyond funds 🚨", timeLeft: 5 });
          const socket = io.sockets.sockets.get(targetSocketId);
          if (socket) socket.disconnect();
        }
        return;
      }

      db.prepare("UPDATE users SET crystals = crystals - ?, rank = ? WHERE username = ?").run(price, rankToBuy, username);
      const updatedUser = db.prepare("SELECT crystals, rubies, tokens, rank FROM users WHERE username = ?").get(username);
      
      io.emit("rank_changed", { username, rank: rankToBuy });
      socket.emit("currency_update", { crystals: updatedUser.crystals, rubies: updatedUser.rubies, tokens: updatedUser.tokens });
      socket.emit("user_info", updatedUser);
      
      callback({ success: true, rank: rankToBuy });
    });

    socket.on("get_top_users", (callback) => {
      const topUsers = db.prepare("SELECT username, avatar, crystals, rank FROM users ORDER BY crystals DESC LIMIT 5").all();
      callback(topUsers);
    });

    socket.on("logout", () => {
      const userData = activeUsers.get(socket.id);
      if (userData) {
        const { room } = userData;
        activeUsers.delete(socket.id);
        broadcastOnlineUsers(room);
      }
    });

    socket.on("start_tictactoe", (data) => {
      const { username, room } = data;
      const gameId = Math.random().toString(36).substring(7);
      const messageId = Date.now();
      const newGame = {
        id: gameId,
        players: [username],
        board: Array(9).fill(null),
        turn: username,
        status: 'waiting' as const,
        room: room,
        messageId: messageId
      };
      ticTacToeGames.set(gameId, newGame);

      // Broadcast to all rooms
      const message = {
        id: messageId,
        room: 'all', // Special room or broadcast to all
        username: "System",
        text: `[Tic-Tac-Toe] ${username} has started a game of tic tac toe. Tap the link to join him (Join Game:${gameId})`,
        timestamp: new Date().toISOString(),
        avatar: "🎲",
        rank: "bot",
        gender: "other"
      };

      // Emit to all connected sockets
      io.emit("receive_message", message);
      socket.emit("tictactoe_started", newGame);

      // Set timeout for 15 seconds
      setTimeout(() => {
        const game = ticTacToeGames.get(gameId);
        if (game && game.status === 'waiting') {
          game.status = 'expired';
          ticTacToeGames.set(gameId, game);
          io.emit("tictactoe_expired", { gameId, messageId });
          
          // Notify the creator
          const creatorSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === username)?.[0];
          if (creatorSocketId) {
            io.to(creatorSocketId).emit("tictactoe_no_opponents", { message: "no one want to play today ☹️" });
          }
        }
      }, 15000);
    });

    socket.on("join_tictactoe", (data, callback) => {
      const { username, gameId } = data;
      const game = ticTacToeGames.get(gameId);

      if (!game) {
        return callback({ success: false, message: "Game not found" });
      }

      if (game.status !== 'waiting' || game.players.length >= 2) {
        return callback({ success: false, message: "game full" });
      }

      if (game.players.includes(username)) {
        return callback({ success: false, message: "You are already in this game" });
      }

      game.players.push(username);
      game.status = 'playing';
      ticTacToeGames.set(gameId, game);

      // Notify both players
      io.emit("tictactoe_joined", game);
      callback({ success: true, game });
    });

    socket.on("make_move_tictactoe", (data) => {
      const { gameId, index, username } = data;
      const game = ticTacToeGames.get(gameId);

      if (!game || game.status !== 'playing' || game.turn !== username) return;
      if (game.board[index]) return;

      const symbol = game.players[0] === username ? 'X' : 'O';
      game.board[index] = symbol;
      
      // Check winner
      const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
        [0, 4, 8], [2, 4, 6]             // Diagonals
      ];

      let winner = null;
      for (const pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (game.board[a] && game.board[a] === game.board[b] && game.board[a] === game.board[c]) {
          winner = username;
          break;
        }
      }

      if (winner) {
        game.status = 'ended';
        game.winner = winner;
        game.loser = game.players.find(p => p !== winner);
        
        // Update currency
        if (game.winner) {
          db.prepare("UPDATE users SET crystals = crystals + 300 WHERE username = ?").run(game.winner);
          const winnerSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === game.winner)?.[0];
          if (winnerSocketId) {
            const updatedUser = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(game.winner);
            io.to(winnerSocketId).emit("currency_update", updatedUser);
          }
        }
        if (game.loser) {
          db.prepare("UPDATE users SET crystals = MAX(0, crystals - 100) WHERE username = ?").run(game.loser);
          const loserSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === game.loser)?.[0];
          if (loserSocketId) {
            const updatedUser = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(game.loser);
            io.to(loserSocketId).emit("currency_update", updatedUser);
          }
        }

        // Broadcast results to all rooms
        const resultMessage = {
          id: Date.now(),
          room: 'all',
          username: "System",
          text: `Winner "${game.winner}" lower "${game.loser}"`,
          timestamp: new Date().toISOString(),
          avatar: "🎲",
          rank: "bot",
          gender: "other"
        };
        io.emit("receive_message", resultMessage);
        io.emit("tictactoe_ended", game);
        ticTacToeGames.delete(gameId);
      } else if (game.board.every(cell => cell !== null)) {
        // Draw
        game.status = 'ended';
        const drawMessage = {
          id: Date.now(),
          room: 'all',
          username: "System",
          text: `Tic-Tac-Toe game ended in a draw between ${game.players[0]} and ${game.players[1]}`,
          timestamp: new Date().toISOString(),
          avatar: "🎲",
          rank: "bot",
          gender: "other"
        };
        io.emit("receive_message", drawMessage);
        io.emit("tictactoe_ended", game);
        ticTacToeGames.delete(gameId);
      } else {
        // Switch turn
        game.turn = game.players.find(p => p !== username)!;
        io.emit("tictactoe_move", game);
      }
    });

    // ROCK PAPER SCISSORS
    socket.on("start_rps", (data) => {
      const { username, room } = data;
      const gameId = Math.random().toString(36).substring(7);
      const messageId = Date.now();
      const newGame = {
        id: gameId,
        players: [username],
        moves: {},
        status: 'waiting' as const,
        room: room,
        messageId: messageId
      };
      rpsGames.set(gameId, newGame);

      const message = {
        id: messageId,
        room: 'all',
        username: "System",
        text: `[RPS] ${username} has started a game of Rock Paper Scissors. Tap to join (Join Game:${gameId})`,
        timestamp: new Date().toISOString(),
        avatar: "✊",
        rank: "bot",
        gender: "other"
      };

      io.emit("receive_message", message);
      socket.emit("rps_started", newGame);

      setTimeout(() => {
        const game = rpsGames.get(gameId);
        if (game && game.status === 'waiting') {
          game.status = 'expired';
          rpsGames.set(gameId, game);
          io.emit("rps_expired", { gameId, messageId });
          const creatorSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === username)?.[0];
          if (creatorSocketId) {
            io.to(creatorSocketId).emit("rps_no_opponents", { message: "no one want to play today ☹️" });
          }
        }
      }, 15000);
    });

    socket.on("join_rps", (data, callback) => {
      const { username, gameId } = data;
      const game = rpsGames.get(gameId);
      if (!game || game.status !== 'waiting' || game.players.length >= 2) {
        return callback({ success: false, message: "Game full or not found" });
      }
      if (game.players.includes(username)) return callback({ success: false, message: "Already in game" });

      game.players.push(username);
      game.status = 'playing';
      rpsGames.set(gameId, game);
      io.emit("rps_joined", game);
      callback({ success: true, game });
    });

    socket.on("make_move_rps", (data) => {
      const { gameId, move, username } = data;
      const game = rpsGames.get(gameId);
      if (!game || game.status !== 'playing') return;
      if (!game.players.includes(username)) return;

      game.moves[username] = move;
      
      if (Object.keys(game.moves).length === 2) {
        const p1 = game.players[0];
        const p2 = game.players[1];
        const m1 = game.moves[p1];
        const m2 = game.moves[p2];

        let winner = null;
        if (m1 === m2) {
          // Draw
        } else if (
          (m1 === 'rock' && m2 === 'scissors') ||
          (m1 === 'paper' && m2 === 'rock') ||
          (m1 === 'scissors' && m2 === 'paper')
        ) {
          winner = p1;
        } else {
          winner = p2;
        }

        game.status = 'ended';
        if (winner) {
          game.winner = winner;
          game.loser = game.players.find(p => p !== winner);
          
          // Update currency
          db.prepare("UPDATE users SET crystals = crystals + 300 WHERE username = ?").run(game.winner);
          db.prepare("UPDATE users SET crystals = MAX(0, crystals - 100) WHERE username = ?").run(game.loser);
          
          [game.winner, game.loser].forEach(u => {
            const sid = Array.from(activeUsers.entries()).find(([_, user]) => user.username === u)?.[0];
            if (sid) {
              const updated = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(u);
              io.to(sid).emit("currency_update", updated);
            }
          });

          const resultMessage = {
            id: Date.now(),
            room: 'all',
            username: "System",
            text: `RPS: Winner "${game.winner}" lower "${game.loser}"`,
            timestamp: new Date().toISOString(),
            avatar: "✊",
            rank: "bot",
            gender: "other"
          };
          io.emit("receive_message", resultMessage);
        } else {
          const drawMessage = {
            id: Date.now(),
            room: 'all',
            username: "System",
            text: `RPS game between ${p1} and ${p2} ended in a DRAW!`,
            timestamp: new Date().toISOString(),
            avatar: "✊",
            rank: "bot",
            gender: "other"
          };
          io.emit("receive_message", drawMessage);
        }
        io.emit("rps_ended", game);
        rpsGames.delete(gameId);
      } else {
        io.emit("rps_move_made", { gameId, username });
      }
    });

    // CONNECT FOUR
    socket.on("start_connect4", (data) => {
      const { username, room } = data;
      const gameId = Math.random().toString(36).substring(7);
      const messageId = Date.now();
      const newGame = {
        id: gameId,
        players: [username],
        board: Array(6).fill(null).map(() => Array(7).fill(null)),
        turn: username,
        status: 'waiting' as const,
        room: room,
        messageId: messageId
      };
      connectFourGames.set(gameId, newGame);

      const message = {
        id: messageId,
        room: 'all',
        username: "System",
        text: `[Connect4] ${username} has started a game of Connect Four. Tap to join (Join Game:${gameId})`,
        timestamp: new Date().toISOString(),
        avatar: "🔵",
        rank: "bot",
        gender: "other"
      };

      io.emit("receive_message", message);
      socket.emit("connect4_started", newGame);

      setTimeout(() => {
        const game = connectFourGames.get(gameId);
        if (game && game.status === 'waiting') {
          game.status = 'expired';
          connectFourGames.set(gameId, game);
          io.emit("connect4_expired", { gameId, messageId });
          const creatorSocketId = Array.from(activeUsers.entries()).find(([_, u]) => u.username === username)?.[0];
          if (creatorSocketId) {
            io.to(creatorSocketId).emit("connect4_no_opponents", { message: "no one want to play today ☹️" });
          }
        }
      }, 15000);
    });

    socket.on("join_connect4", (data, callback) => {
      const { username, gameId } = data;
      const game = connectFourGames.get(gameId);
      if (!game || game.status !== 'waiting' || game.players.length >= 2) {
        return callback({ success: false, message: "Game full or not found" });
      }
      if (game.players.includes(username)) return callback({ success: false, message: "Already in game" });

      game.players.push(username);
      game.status = 'playing';
      connectFourGames.set(gameId, game);
      io.emit("connect4_joined", game);
      callback({ success: true, game });
    });

    socket.on("make_move_connect4", (data) => {
      const { gameId, col, username } = data;
      const game = connectFourGames.get(gameId);
      if (!game || game.status !== 'playing' || game.turn !== username) return;

      // Find lowest empty row in column
      let row = -1;
      for (let r = 5; r >= 0; r--) {
        if (game.board[r][col] === null) {
          row = r;
          break;
        }
      }

      if (row === -1) return;

      const symbol = game.players[0] === username ? 'R' : 'Y';
      game.board[row][col] = symbol;

      // Check win
      const checkWin = (r: number, c: number, s: string) => {
        // Horizontal
        for (let i = 0; i <= 3; i++) {
          if (c - i >= 0 && c - i + 3 < 7 &&
              game.board[r][c-i] === s && game.board[r][c-i+1] === s &&
              game.board[r][c-i+2] === s && game.board[r][c-i+3] === s) return true;
        }
        // Vertical
        for (let i = 0; i <= 3; i++) {
          if (r - i >= 0 && r - i + 3 < 6 &&
              game.board[r-i][c] === s && game.board[r-i+1][c] === s &&
              game.board[r-i+2][c] === s && game.board[r-i+3][c] === s) return true;
        }
        // Diagonal /
        for (let i = 0; i <= 3; i++) {
          if (r + i < 6 && r + i - 3 >= 0 && c - i >= 0 && c - i + 3 < 7 &&
              game.board[r+i][c-i] === s && game.board[r+i-1][c-i+1] === s &&
              game.board[r+i-2][c-i+2] === s && game.board[r+i-3][c-i+3] === s) return true;
        }
        // Diagonal \
        for (let i = 0; i <= 3; i++) {
          if (r - i >= 0 && r - i + 3 < 6 && c - i >= 0 && c - i + 3 < 7 &&
              game.board[r-i][c-i] === s && game.board[r-i+1][c-i+1] === s &&
              game.board[r-i+2][c-i+2] === s && game.board[r-i+3][c-i+3] === s) return true;
        }
        return false;
      };

      if (checkWin(row, col, symbol)) {
        game.status = 'ended';
        game.winner = username;
        game.loser = game.players.find(p => p !== username);
        
        db.prepare("UPDATE users SET crystals = crystals + 300 WHERE username = ?").run(game.winner);
        db.prepare("UPDATE users SET crystals = MAX(0, crystals - 100) WHERE username = ?").run(game.loser);
        
        [game.winner, game.loser].forEach(u => {
          const sid = Array.from(activeUsers.entries()).find(([_, user]) => user.username === u)?.[0];
          if (sid) {
            const updated = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(u);
            io.to(sid).emit("currency_update", updated);
          }
        });

        const resultMessage = {
          id: Date.now(),
          room: 'all',
          username: "System",
          text: `Connect4: Winner "${game.winner}" lower "${game.loser}"`,
          timestamp: new Date().toISOString(),
          avatar: "🔵",
          rank: "bot",
          gender: "other"
        };
        io.emit("receive_message", resultMessage);
        io.emit("connect4_ended", game);
        connectFourGames.delete(gameId);
      } else if (game.board.every(r => r.every(c => c !== null))) {
        game.status = 'ended';
        const drawMessage = {
          id: Date.now(),
          room: 'all',
          username: "System",
          text: `Connect4 game between ${game.players[0]} and ${game.players[1]} ended in a DRAW!`,
          timestamp: new Date().toISOString(),
          avatar: "🔵",
          rank: "bot",
          gender: "other"
        };
        io.emit("receive_message", drawMessage);
        io.emit("connect4_ended", game);
        connectFourGames.delete(gameId);
      } else {
        game.turn = game.players.find(p => p !== username)!;
        io.emit("connect4_move", game);
      }
    });

    socket.on("single_player_game_result", (data) => {
      const { username, won } = data;
      const reward = won ? 500 : 1;
      
      db.prepare("UPDATE users SET crystals = crystals + ? WHERE username = ?").run(reward, username);
      
      const updated = db.prepare("SELECT crystals, rubies, tokens FROM users WHERE username = ?").get(username);
      socket.emit("currency_update", updated);

      if (won) {
        const winMessage = {
          id: Date.now(),
          room: 'all',
          username: "System",
          text: `🎉 ${username} just WON 500 crystals in a single player game!`,
          timestamp: new Date().toISOString(),
          avatar: "🎮",
          rank: "bot",
          gender: "other"
        };
        io.emit("receive_message", winMessage);
      }
    });

    socket.on("change_username", (data) => {
      const { targetUsername, newUsername, adminUsername } = data;
      const admin = db.prepare("SELECT rank, is_owner FROM users WHERE username = ?").get(adminUsername);
      if (!admin) return;

      const staffRanks = ['Captain', 'Strategist', 'Rulers'];
      if (!staffRanks.includes(admin.rank) && !admin.is_owner) return;

      // Check if new username exists
      const exists = db.prepare("SELECT * FROM users WHERE username = ?").get(newUsername);
      if (exists) {
        socket.emit("error_message", "Username already exists.");
        return;
      }

      db.prepare("UPDATE users SET username = ? WHERE username = ?").run(newUsername, targetUsername);
      db.prepare("UPDATE messages SET username = ? WHERE username = ?").run(newUsername, targetUsername);
      db.prepare("UPDATE private_messages SET sender = ? WHERE sender = ?").run(newUsername, targetUsername);
      db.prepare("UPDATE private_messages SET receiver = ? WHERE receiver = ?").run(newUsername, targetUsername);
      
      io.emit("username_changed", { oldUsername: targetUsername, newUsername });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      const userData = activeUsers.get(socket.id);
      if (userData) {
        const room = userData.room;
        activeUsers.delete(socket.id);
        broadcastOnlineUsers(room);
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

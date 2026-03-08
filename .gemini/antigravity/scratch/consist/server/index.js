const fs = require('fs');
const path = require('path');

// Ensure data directory exists BEFORE initializing NeDB
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Datastore = require('nedb');

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'consist_super_secret_2024';

// Middleware
app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], credentials: true }));
app.use(express.json());

// NeDB datastores (file-based)
const db = {
    users: new Datastore({ filename: path.join(dataDir, 'users.db'), autoload: true }),
    habits: new Datastore({ filename: path.join(dataDir, 'habits.db'), autoload: true }),
    logs: new Datastore({ filename: path.join(dataDir, 'logs.db'), autoload: true }),
};

// Auto-compact every minute
db.users.persistence.setAutocompactionInterval(60000);
db.habits.persistence.setAutocompactionInterval(60000);
db.logs.persistence.setAutocompactionInterval(60000);

// ---- Auth Middleware ----
function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    try {
        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
}

// ---- AUTH ROUTES ----

// POST /api/auth/register
app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields required' });
    }

    db.users.findOne({ email }, async (err, existing) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        if (existing) return res.status(409).json({ message: 'Email already registered' });

        try {
            const hash = await bcrypt.hash(password, 10);
            const user = {
                name,
                email,
                password: hash,
                plan: 'free',
                xp: 0,
                level: 1,
                hasCompletedOnboarding: false,
                createdAt: new Date().toISOString(),
            };

            db.users.insert(user, (err2, newUser) => {
                if (err2) return res.status(500).json({ message: 'Error creating account' });
                const { password: _, ...safeUser } = newUser;
                const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, { expiresIn: '30d' });
                return res.status(201).json({ token, user: { ...safeUser, id: newUser._id } });
            });
        } catch (e) {
            return res.status(500).json({ message: 'Server error during registration' });
        }
    });
});

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
    }

    db.users.findOne({ email }, async (err, user) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        if (!user) return res.status(401).json({ message: 'Invalid email or password' });

        try {
            const match = await bcrypt.compare(password, user.password);
            if (!match) return res.status(401).json({ message: 'Invalid email or password' });

            const { password: _, ...safeUser } = user;
            const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '30d' });
            return res.json({ token, user: { ...safeUser, id: user._id } });
        } catch (e) {
            return res.status(500).json({ message: 'Server error during login' });
        }
    });
});

// PATCH /api/auth/xp
app.patch('/api/auth/xp', authMiddleware, (req, res) => {
    const { xp, level } = req.body;
    db.users.update({ _id: req.userId }, { $set: { xp, level } }, {}, (err) => {
        if (err) return res.status(500).json({ message: 'Update failed' });
        return res.json({ success: true });
    });
});

// PATCH /api/auth/profile
app.patch('/api/auth/profile', authMiddleware, (req, res) => {
    db.users.update({ _id: req.userId }, { $set: req.body }, {}, (err) => {
        if (err) return res.status(500).json({ message: 'Update failed' });
        return res.json({ success: true });
    });
});

// ---- HABITS ROUTES ----

// GET /api/habits
app.get('/api/habits', authMiddleware, (req, res) => {
    db.habits
        .find({ userId: req.userId })
        .sort({ pinned: -1, createdAt: -1 })
        .exec((err, habits) => {
            if (err) return res.status(500).json([]);
            res.json(habits.map(h => ({ ...h, id: h._id })));
        });
});

// POST /api/habits
app.post('/api/habits', authMiddleware, (req, res) => {
    const habit = {
        ...req.body,
        userId: req.userId,
        createdAt: new Date().toISOString(),
    };
    db.habits.insert(habit, (err, newHabit) => {
        if (err) return res.status(500).json({ message: 'Error saving habit' });
        res.status(201).json({ ...newHabit, id: newHabit._id });
    });
});

// PUT /api/habits/:id
app.put('/api/habits/:id', authMiddleware, (req, res) => {
    db.habits.update(
        { _id: req.params.id, userId: req.userId },
        { $set: req.body },
        {},
        (err, count) => {
            if (err || !count) return res.status(404).json({ message: 'Habit not found' });
            res.json({ success: true });
        }
    );
});

// DELETE /api/habits/:id
app.delete('/api/habits/:id', authMiddleware, (req, res) => {
    db.habits.remove({ _id: req.params.id, userId: req.userId }, {}, (err) => {
        if (err) return res.status(500).json({ message: 'Delete failed' });
        db.logs.remove({ habitId: req.params.id, userId: req.userId }, { multi: true }, () => { });
        res.json({ success: true });
    });
});

// ---- LOGS ROUTES ----

// GET /api/logs
app.get('/api/logs', authMiddleware, (req, res) => {
    db.logs.find({ userId: req.userId }, (err, logs) => {
        if (err) return res.json({});
        const grouped = {};
        logs.forEach(l => {
            if (!grouped[l.habitId]) grouped[l.habitId] = {};
            grouped[l.habitId][l.date] = {
                done: l.done,
                mood: l.mood,
                reason: l.reason,
                frozen: l.frozen,
            };
        });
        res.json(grouped);
    });
});

// POST /api/logs/:habitId/:date
app.post('/api/logs/:habitId/:date', authMiddleware, (req, res) => {
    const { habitId, date } = req.params;
    const { done, mood, reason, frozen } = req.body;

    db.logs.findOne({ habitId, date, userId: req.userId }, (err, existing) => {
        if (existing) {
            db.logs.update(
                { _id: existing._id },
                { $set: { done, mood, reason, frozen } },
                {},
                () => res.json({ success: true })
            );
        } else {
            db.logs.insert(
                {
                    habitId,
                    date,
                    userId: req.userId,
                    done,
                    mood,
                    reason,
                    frozen,
                    createdAt: new Date().toISOString(),
                },
                (err2, doc) => {
                    if (err2) return res.status(500).json({ message: 'Error saving log' });
                    res.status(201).json({ success: true, id: doc._id });
                }
            );
        }
    });
});

// ---- Health check ----
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});

// ---- Start server ----
app.listen(PORT, () => {
    console.log(`🚀 Consist API running at http://localhost:${PORT}`);
    console.log(`📁 Data directory: ${dataDir}`);
});

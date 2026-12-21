
import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import authRoutes from './routes/authroutes.js';

dotenv.config();
console.log('Environment variables loaded');
console.log('Mongo URI exists:', !!process.env.MONGO_URI);
const app = express();

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/auth', authRoutes);

// Serve frontend files from project root
app.use(express.static(path.resolve(__dirname, '..')));

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'FindIt@Campus backend is running!' });
});

// Start server after MongoDB connects
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
};

startServer();

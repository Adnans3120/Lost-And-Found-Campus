
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

// STUDENT REGISTRATION
router.post('/register', async (req, res) => {
    try {
        const { name, usn, email, phone, branch, semester, password } = req.body;

        if (!name || !usn || !email || !phone || !branch || !semester || !password) {
            return res.status(400).json({
                message: 'Please fill in all required fields.'
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase().trim() },
                { usn: usn.toUpperCase().trim() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email or USN is already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            name,
            usn,
            email,
            phone,
            branch,
            semester,
            password: hashedPassword
        });

        res.status(201).json({
            message: 'Registration successful!',
            user: {
                id: newUser._id,
                name: newUser.name,
                usn: newUser.usn,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('Registration error:', error.message);
        res.status(500).json({
            message: 'Registration failed. Please try again.'
        });
    }
});

// STUDENT LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Please enter email and password.'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful!',
            token,
            user: {
                id: user._id,
                name: user.name,
                usn: user.usn,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({
            message: 'Login failed. Please try again.'
        });
    }
});

export default router;

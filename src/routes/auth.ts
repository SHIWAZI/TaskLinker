import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { signJwt } from '../utils/jwt';

const router = Router();

const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePassword = (password: string) => password.length >= 8;

/**
 * POST /auth/register
 * body: { role, name, email, phone, password }
 */
router.post('/register', async (req, res) => {
  try {
    const { role = 'client', name, email, phone, password } = req.body;
    console.log(req.body,"ooo");

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already exists' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ role, name, email, phone, passwordHash } as any);
    return res.status(201).json({ id: user.id, email: user.email, role: user.role });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /auth/login
 * body: { identifier (email), password }
 */
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
     
    console.log(req.body,"loginbody");
    if (!identifier || !password) {
      return res.status(400).json({
        error: 'identifier and password required'
      });
    }

    const user = await User.findOne({
      where: { email: identifier }
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signJwt({
      userId: user.id,
      role: user.role
    });

    return res.json({
      accessToken: token,
      expiresIn: Number(process.env.JWT_EXPIRES_IN || 3600),
      user: {
        id: user.id,
        role: user.role,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});


export default router;

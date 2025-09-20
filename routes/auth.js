const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Đăng ký
router.post('/register', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json({ message: 'User created' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Đăng nhập
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // Lưu userId vào session
  req.session.userId = user._id;

  // Ghi cookie riêng (ví dụ)
  res.cookie('username', username, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60
  });

  res.json({ message: 'Logged in, cookie set' });
});

// Lấy thông tin user đang đăng nhập
router.get('/profile', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ message: 'Not logged in' });

  // Đọc cookie riêng vừa set
  const customCookie = req.cookies.username || 'anonymous';
  res.json({
    message: `Welcome ${customCookie}`,
    session: req.session.userId
  });
});

// Đăng xuất
router.post('/logout', (req, res) => {
  res.clearCookie('sid');       // xóa cookie session
  res.clearCookie('username');  // xóa cookie tùy chỉnh
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.json({ message: 'Logged out and cookies cleared' });
  });
});

module.exports = router;

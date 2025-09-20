const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');

const app = express();
app.use(express.json());
app.use(cookieParser()); // Đọc cookie tùy chỉnh

// Kết nối MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/sessionApp');

// Cấu hình session sử dụng cookie an toàn
app.use(
  session({
    name: 'sid',                 // tên cookie thay cho connect.sid
    secret: 'yourSecretKey',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: 'mongodb://127.0.0.1:27017/sessionApp' }),
    cookie: {
      httpOnly: true,            // ngăn JS trên trình duyệt đọc cookie
      sameSite: 'lax',           // chống CSRF cơ bản
      secure: false,             // true nếu chạy HTTPS
      maxAge: 1000 * 60 * 60     // 1 giờ
    }
  })
);

app.use('/api', authRoutes);

app.listen(3000, () => console.log('Server running at http://localhost:3000'));

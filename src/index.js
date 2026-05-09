const express = require('express');
const morgan = require('morgan');
const path = require('path');
const session = require('express-session');
const setupRoutes = require('./routes');

const app = express();

app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    name: 'deadline_tracker_sid',
    secret: process.env.SESSION_SECRET || 'deadline-tracker-demo-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 8
    }
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session?.user || null;
  next();
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

setupRoutes(app);

app.use((req, res) => {
  res.status(404).render('sites/about', {
    title: 'Không tìm thấy trang',
    message: 'Trang bạn yêu cầu không tồn tại. Vui lòng quay lại trang chủ để tiếp tục sử dụng hệ thống.'
  });
});

app.use((error, req, res, next) => {
  console.error(error);

  if (req.accepts('html')) {
    return res.status(error.status || 500).render('sites/about', {
      title: 'Đã xảy ra lỗi',
      message: error.message || 'Đã xảy ra lỗi không mong muốn.'
    });
  }

  return res.status(error.status || 500).json({
    message: error.message || 'Đã xảy ra lỗi không mong muốn.'
  });
});

module.exports = app;

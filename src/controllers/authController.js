const { StatusCodes } = require('http-status-codes');
const joi = require('joi');
const { createUser, findUserByEmail } = require('../model/users');
const { verifyPassword } = require('../helpers/auth_helpers');

const registerSchema = joi.object({
  full_name: joi.string().trim().min(2).max(80).required(),
  email: joi.string().trim().email({ tlds: { allow: false } }).required(),
  password: joi.string().min(6).max(128).required(),
  confirm_password: joi.string().required().valid(joi.ref('password')).messages({
    'any.only': 'Xác nhận mật khẩu không khớp.'
  })
});

const loginSchema = joi.object({
  email: joi.string().trim().email({ tlds: { allow: false } }).required(),
  password: joi.string().required()
});

function renderRegister(req, res) {
  res.render('auth/register', {
    title: 'Đăng ký tài khoản',
    errorMessage: null,
    formData: { full_name: '', email: '' }
  });
}

function renderLogin(req, res) {
  res.render('auth/login', {
    title: 'Đăng nhập',
    errorMessage: null,
    email: ''
  });
}

async function register(req, res) {
  const { error, value } = registerSchema.validate(req.body, { abortEarly: true });

  if (error) {
    return res.status(StatusCodes.BAD_REQUEST).render('auth/register', {
      title: 'Đăng ký tài khoản',
      errorMessage: error.details[0].message,
      formData: {
        full_name: req.body.full_name || '',
        email: req.body.email || ''
      }
    });
  }

  const existingUser = await findUserByEmail(value.email);
  if (existingUser) {
    return res.status(StatusCodes.CONFLICT).render('auth/register', {
      title: 'Đăng ký tài khoản',
      errorMessage: 'Email này đã được đăng ký.',
      formData: {
        full_name: value.full_name,
        email: value.email
      }
    });
  }

  const user = await createUser({
    full_name: value.full_name,
    email: value.email,
    password: value.password
  });

  req.session.user = {
    id: user.id,
    full_name: user.full_name,
    email: user.email
  };

  return res.redirect('/');
}

async function login(req, res) {
  const { error, value } = loginSchema.validate(req.body, { abortEarly: true });

  if (error) {
    return res.status(StatusCodes.BAD_REQUEST).render('auth/login', {
      title: 'Đăng nhập',
      errorMessage: error.details[0].message,
      email: req.body.email || ''
    });
  }

  const user = await findUserByEmail(value.email);
  if (!user) {
    return res.status(StatusCodes.UNAUTHORIZED).render('auth/login', {
      title: 'Đăng nhập',
      errorMessage: 'Email hoặc mật khẩu không đúng.',
      email: value.email
    });
  }

  const isValidPassword = await verifyPassword(value.password, user.password_hash);
  if (!isValidPassword) {
    return res.status(StatusCodes.UNAUTHORIZED).render('auth/login', {
      title: 'Đăng nhập',
      errorMessage: 'Email hoặc mật khẩu không đúng.',
      email: value.email
    });
  }

  req.session.user = {
    id: user.id,
    full_name: user.full_name,
    email: user.email
  };

  return res.redirect('/');
}

function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie('deadline_tracker_sid');
    res.redirect('/login');
  });
}

module.exports = {
  renderRegister,
  renderLogin,
  register,
  login,
  logout
};

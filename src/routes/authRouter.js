const express = require('express');
const authRouter = express.Router();
const authController = require('../controllers/authController');
const { requireGuest } = require('../middleware/authMiddleware');

authRouter.get('/register', requireGuest, authController.renderRegister);
authRouter.post('/register', requireGuest, authController.register);
authRouter.get('/login', requireGuest, authController.renderLogin);
authRouter.post('/login', requireGuest, authController.login);
authRouter.post('/logout', authController.logout);

module.exports = authRouter;

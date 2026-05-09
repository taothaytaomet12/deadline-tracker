const express = require('express');
const siteRouter = express.Router();
const siteController = require('../controllers/siteController');
const deadlineController = require('../controllers/deadlineController');
const { requireAuth } = require('../middleware/authMiddleware');

siteRouter.get('/', requireAuth, siteController.home);
siteRouter.get('/about', siteController.about);
siteRouter.get('/deadlines/new', requireAuth, deadlineController.createPage);
siteRouter.get('/deadlines/:id', requireAuth, deadlineController.detailPage);
siteRouter.get('/deadlines/:id/edit', requireAuth, deadlineController.editPage);

module.exports = siteRouter;

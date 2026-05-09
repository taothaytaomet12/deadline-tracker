const express = require('express');
const deadlineRouter = express.Router();
const deadlineController = require('../controllers/deadlineController');
const { requireAuth } = require('../middleware/authMiddleware');

deadlineRouter.use(requireAuth);
deadlineRouter.get('/', deadlineController.getAll);
deadlineRouter.get('/create', deadlineController.createPage);
deadlineRouter.post('/', deadlineController.create);
deadlineRouter.get('/:id', deadlineController.getDetailById);
deadlineRouter.put('/:id', deadlineController.update);
deadlineRouter.delete('/:id', deadlineController.remove);

module.exports = deadlineRouter;

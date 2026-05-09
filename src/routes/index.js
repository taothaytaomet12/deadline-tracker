const deadlineRouter = require('./deadlineRouter');
const siteRouter = require('./siteRouter');
const authRouter = require('./authRouter');

function setupRoutes(app) {
  app.use('/', authRouter);
  app.use('/api/deadlines', deadlineRouter);
  app.use('/', siteRouter);
}

module.exports = setupRoutes;

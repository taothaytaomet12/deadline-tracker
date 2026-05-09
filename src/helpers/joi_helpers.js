const joi = require('joi');

const deadlineSchema = joi.object({
  title: joi.string().trim().min(1).max(120).required(),
  description: joi.string().allow('').max(500).default(''),
  due_date: joi.date().iso().required(),
  priority: joi.string().valid('low', 'medium', 'high').required(),
  status: joi.string().valid('pending', 'in_progress', 'completed').default('pending')
});

module.exports = {
  deadlineSchema
};

/*
  Validation rules for job creation and update requests.
*/
const { body } = require('express-validator');
const { handleValidationErrors } = require('./auth.validator');

const jobValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('requirements').trim().notEmpty().withMessage('Requirements are required'),
  body('type').isIn(['FULL_TIME', 'PART_TIME', 'CONTRACT']).withMessage('Invalid job type'),
  handleValidationErrors
];

module.exports = { jobValidator };

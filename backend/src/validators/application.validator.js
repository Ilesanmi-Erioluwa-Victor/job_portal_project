/*
  Validation rules for job application request bodies.
*/
const { body } = require('express-validator');
const { handleValidationErrors } = require('./auth.validator');

const applyValidator = [
  body('jobId').trim().notEmpty().withMessage('Job ID is required'),
  body('coverLetter')
    .trim()
    .isLength({ min: 20 })
    .withMessage('Cover letter must be at least 20 characters'),
  handleValidationErrors
];

module.exports = { applyValidator };

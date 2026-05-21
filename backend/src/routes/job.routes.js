/*
  Job API routes with Swagger documentation.
*/
const express = require('express');
const {
  listJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  toggleJobStatus,
  deleteJob
} = require('../controllers/job.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { jobValidator } = require('../validators/job.validator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Jobs
 *   description: Job browsing and employer job management
 */

/**
 * @swagger
 * /api/jobs:
 *   get:
 *     summary: List jobs
 *     description: Public endpoint for searching and filtering job listings.
 *     tags: [Jobs]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: location
 *         schema: { type: string }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [FULL_TIME, PART_TIME, CONTRACT] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [OPEN, CLOSED] }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Jobs returned }
 *       500: { description: Server error }
 */
router.get('/', listJobs);

/**
 * @swagger
 * /api/jobs/employer/mine:
 *   get:
 *     summary: List logged-in employer jobs
 *     description: Returns all jobs created by the authenticated employer.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Employer jobs returned }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Server error }
 */
router.get('/employer/mine', protect, requireRole('EMPLOYER'), getMyJobs);

/**
 * @swagger
 * /api/jobs:
 *   post:
 *     summary: Create a job
 *     description: Allows an employer to create a new job listing.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, company, location, description, requirements, type]
 *             properties:
 *               title: { type: string }
 *               company: { type: string }
 *               location: { type: string }
 *               description: { type: string }
 *               requirements: { type: string }
 *               salary: { type: string }
 *               type: { type: string, enum: [FULL_TIME, PART_TIME, CONTRACT] }
 *     responses:
 *       201: { description: Job created }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Server error }
 */
router.post('/', protect, requireRole('EMPLOYER'), jobValidator, createJob);

/**
 * @swagger
 * /api/jobs/{id}:
 *   get:
 *     summary: Get job details
 *     description: Returns a single job with employer information and application count.
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Job returned }
 *       404: { description: Job not found }
 *       500: { description: Server error }
 */
router.get('/:id', getJobById);

/**
 * @swagger
 * /api/jobs/{id}:
 *   put:
 *     summary: Update a job
 *     description: Updates a job owned by the authenticated employer.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, company, location, description, requirements, type]
 *             properties:
 *               title: { type: string }
 *               company: { type: string }
 *               location: { type: string }
 *               description: { type: string }
 *               requirements: { type: string }
 *               salary: { type: string }
 *               type: { type: string, enum: [FULL_TIME, PART_TIME, CONTRACT] }
 *     responses:
 *       200: { description: Job updated }
 *       400: { description: Validation error }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Job not found }
 *       500: { description: Server error }
 */
router.put('/:id', protect, requireRole('EMPLOYER'), jobValidator, updateJob);

/**
 * @swagger
 * /api/jobs/{id}/status:
 *   patch:
 *     summary: Toggle job status
 *     description: Switches a job between OPEN and CLOSED.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Status toggled }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Job not found }
 *       500: { description: Server error }
 */
router.patch('/:id/status', protect, requireRole('EMPLOYER'), toggleJobStatus);

/**
 * @swagger
 * /api/jobs/{id}:
 *   delete:
 *     summary: Delete a job
 *     description: Deletes a job owned by the authenticated employer.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Job deleted }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Job not found }
 *       500: { description: Server error }
 */
router.delete('/:id', protect, requireRole('EMPLOYER'), deleteJob);

module.exports = router;

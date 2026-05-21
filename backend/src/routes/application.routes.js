/*
  Application API routes with Swagger documentation.
*/
const express = require('express');
const {
  applyForJob,
  getApplicationsForJob,
  getMyApplications,
  updateApplicationStatus
} = require('../controllers/application.controller');
const { protect } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { handleResumeUpload } = require('../middleware/upload.middleware');
const { applyValidator } = require('../validators/application.validator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Applications
 *   description: Job application submission and review
 */

/**
 * @swagger
 * /api/applications:
 *   post:
 *     summary: Apply for a job
 *     description: Allows a job seeker to submit a cover letter and PDF resume.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [jobId, coverLetter, resumeFile]
 *             properties:
 *               jobId: { type: string }
 *               coverLetter: { type: string, minLength: 20 }
 *               resumeFile: { type: string, format: binary }
 *     responses:
 *       201: { description: Application created }
 *       400: { description: Validation, upload, or closed job error }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Job not found }
 *       409: { description: Duplicate application }
 *       500: { description: Server error }
 */
router.post('/', protect, requireRole('JOBSEEKER'), handleResumeUpload, applyValidator, applyForJob);

/**
 * @swagger
 * /api/applications/job/{jobId}:
 *   get:
 *     summary: List applications for a job
 *     description: Returns applications for a job owned by the authenticated employer.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Applications returned }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Job not found }
 *       500: { description: Server error }
 */
router.get('/job/:jobId', protect, requireRole('EMPLOYER'), getApplicationsForJob);

/**
 * @swagger
 * /api/applications/mine:
 *   get:
 *     summary: List my applications
 *     description: Returns applications submitted by the authenticated job seeker.
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Applications returned }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       500: { description: Server error }
 */
router.get('/mine', protect, requireRole('JOBSEEKER'), getMyApplications);

/**
 * @swagger
 * /api/applications/{id}/status:
 *   patch:
 *     summary: Update application status
 *     description: Allows an employer to update the status of an application for their job.
 *     tags: [Applications]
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
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [PENDING, REVIEWED, ACCEPTED, REJECTED] }
 *     responses:
 *       200: { description: Status updated }
 *       400: { description: Invalid status }
 *       401: { description: Unauthorized }
 *       403: { description: Forbidden }
 *       404: { description: Application not found }
 *       500: { description: Server error }
 */
router.patch('/:id/status', protect, requireRole('EMPLOYER'), updateApplicationStatus);

module.exports = router;

/*
  Handles job applications, applicant lists, and application status updates.
*/
const { PrismaClient } = require('@prisma/client');
const { sendEmail } = require('../utils/email');

const prisma = new PrismaClient();

const getPagination = (req) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const limit = Math.max(parseInt(req.query.limit || '10', 10), 1);
  return { page, limit, skip: (page - 1) * limit };
};

const countApplicationStatuses = async (where) => {
  const [total, grouped] = await Promise.all([
    prisma.application.count({ where }),
    prisma.application.groupBy({ by: ['status'], where, _count: { status: true } })
  ]);

  const counts = { total, pending: 0, reviewed: 0, accepted: 0, rejected: 0 };
  grouped.forEach((item) => {
    counts[item.status.toLowerCase()] = item._count.status;
  });
  return counts;
};

const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { employer: { select: { email: true } } }
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.status === 'CLOSED') {
      return res.status(400).json({ success: false, message: 'This job is no longer accepting applications' });
    }

    try {
      const application = await prisma.application.create({
        data: {
          jobId,
          applicantId: req.user.id,
          coverLetter,
          resumePath: `uploads/${req.file.filename}`
        },
        include: {
          job: { select: { title: true, company: true } },
          applicant: { select: { fullName: true, email: true } }
        }
      });

      await sendEmail({
        to: job.employer.email,
        subject: `New Application for ${job.title}`,
        text: `You have received a new application from ${req.user.fullName} for your job listing '${job.title}'. Log in to your dashboard to review it.`
      });

      return res.status(201).json({ success: true, data: application });
    } catch (error) {
      if (error.code === 'P2002') {
        return res.status(409).json({ success: false, message: 'You have already applied for this job' });
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

const getApplicationsForJob = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const job = await prisma.job.findUnique({ where: { id: req.params.jobId } });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.employerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not own this job' });
    }

    const where = { jobId: req.params.jobId };
    const [applications, total, counts] = await Promise.all([
      prisma.application.findMany({
        where,
        orderBy: { appliedAt: 'desc' },
        skip,
        take: limit,
        include: { applicant: { select: { fullName: true, email: true, phone: true, location: true } } }
      }),
      prisma.application.count({ where }),
      countApplicationStatuses(where)
    ]);

    res.json({
      success: true,
      data: { job, applications, counts },
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const where = { applicantId: req.user.id };

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        orderBy: { appliedAt: 'desc' },
        skip,
        take: limit,
        include: { job: { select: { id: true, title: true, company: true, location: true, type: true, status: true } } }
      }),
      prisma.application.count({ where })
    ]);

    res.json({
      success: true,
      data: applications,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['PENDING', 'REVIEWED', 'ACCEPTED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status' });
    }

    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: {
        job: true,
        applicant: { select: { fullName: true, email: true } }
      }
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.job.employerId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not own this job' });
    }

    const updatedApplication = await prisma.application.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        job: { select: { title: true, company: true } },
        applicant: { select: { fullName: true, email: true } }
      }
    });

    if (status === 'ACCEPTED') {
      await sendEmail({
        to: application.applicant.email,
        subject: 'Congratulations! Your application was accepted',
        text: `Dear ${application.applicant.fullName}, your application for '${application.job.title}' at ${application.job.company} has been accepted. The employer will be in touch shortly.`
      });
    }

    if (status === 'REJECTED') {
      await sendEmail({
        to: application.applicant.email,
        subject: 'Update on your application',
        text: `Dear ${application.applicant.fullName}, thank you for applying for '${application.job.title}' at ${application.job.company}. After careful consideration, the employer has decided not to move forward with your application at this time.`
      });
    }

    res.json({ success: true, data: updatedApplication });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getApplicationsForJob,
  getMyApplications,
  updateApplicationStatus
};

/*
  Handles public job browsing and employer job management.
*/
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getPagination = (req) => {
  const page = Math.max(parseInt(req.query.page || '1', 10), 1);
  const limit = Math.max(parseInt(req.query.limit || '10', 10), 1);
  return { page, limit, skip: (page - 1) * limit };
};

const buildJobFilters = (query) => {
  const filters = {};

  if (query.search) {
    filters.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { company: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } }
    ];
  }

  if (query.location) {
    filters.location = { contains: query.location, mode: 'insensitive' };
  }

  if (['FULL_TIME', 'PART_TIME', 'CONTRACT'].includes(query.type)) {
    filters.type = query.type;
  }

  if (['OPEN', 'CLOSED'].includes(query.status)) {
    filters.status = query.status;
  }

  return filters;
};

const listJobs = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const where = buildJobFilters(req.query);

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { _count: { select: { applications: true } } }
      }),
      prisma.job.count({ where })
    ]);

    res.json({
      success: true,
      data: jobs,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: req.params.id },
      include: {
        employer: { select: { id: true, fullName: true, email: true, phone: true, location: true } },
        _count: { select: { applications: true } }
      }
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

const getMyJobs = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req);
    const where = { employerId: req.user.id };

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { _count: { select: { applications: true } } }
      }),
      prisma.job.count({ where })
    ]);

    const jobsWithCounts = await Promise.all(
      jobs.map(async (job) => {
        const grouped = await prisma.application.groupBy({
          by: ['status'],
          where: { jobId: job.id },
          _count: { status: true }
        });
        const counts = { total: job._count.applications, pending: 0, reviewed: 0, accepted: 0, rejected: 0 };
        grouped.forEach((item) => {
          counts[item.status.toLowerCase()] = item._count.status;
        });
        return { ...job, applicationCounts: counts };
      })
    );

    res.json({
      success: true,
      data: jobsWithCounts,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    const job = await prisma.job.create({
      data: { ...req.body, employerId: req.user.id, status: 'OPEN' }
    });
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

const ensureEmployerOwnsJob = async (jobId, employerId) => {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return { error: { status: 404, message: 'Job not found' } };
  if (job.employerId !== employerId) return { error: { status: 403, message: 'You do not own this job' } };
  return { job };
};

const updateJob = async (req, res, next) => {
  try {
    const { error } = await ensureEmployerOwnsJob(req.params.id, req.user.id);
    if (error) return res.status(error.status).json({ success: false, message: error.message });

    const { title, company, location, description, requirements, salary, type } = req.body;
    const job = await prisma.job.update({
      where: { id: req.params.id },
      data: { title, company, location, description, requirements, salary, type }
    });

    res.json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

const toggleJobStatus = async (req, res, next) => {
  try {
    const { job, error } = await ensureEmployerOwnsJob(req.params.id, req.user.id);
    if (error) return res.status(error.status).json({ success: false, message: error.message });

    const updatedJob = await prisma.job.update({
      where: { id: req.params.id },
      data: { status: job.status === 'OPEN' ? 'CLOSED' : 'OPEN' }
    });

    res.json({ success: true, data: updatedJob });
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const { error } = await ensureEmployerOwnsJob(req.params.id, req.user.id);
    if (error) return res.status(error.status).json({ success: false, message: error.message });

    await prisma.application.deleteMany({ where: { jobId: req.params.id } });
    await prisma.job.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Job deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  toggleJobStatus,
  deleteJob
};

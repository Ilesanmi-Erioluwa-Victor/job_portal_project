/*
  Seeds the database with test employers, job seekers, jobs, and applications.
*/
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password123", 10);

  const techstar = await prisma.user.create({
    data: {
      fullName: "TechStar Nigeria",
      email: "techstar@test.com",
      password,
      role: "EMPLOYER",
      phone: "08010000001",
      location: "Lagos, Nigeria",
    },
  });

  const quickhire = await prisma.user.create({
    data: {
      fullName: "QuickHire SME",
      email: "quickhire@test.com",
      password,
      role: "EMPLOYER",
      phone: "08010000002",
      location: "Abuja, Nigeria",
    },
  });

  const chidi = await prisma.user.create({
    data: {
      fullName: "Chidi Okafor",
      email: "chidi@test.com",
      password,
      role: "JOBSEEKER",
      phone: "08020000001",
      location: "Enugu, Nigeria",
    },
  });

  const amaka = await prisma.user.create({
    data: {
      fullName: "Amaka Eze",
      email: "amaka@test.com",
      password,
      role: "JOBSEEKER",
      phone: "08020000002",
      location: "Owerri, Nigeria",
    },
  });

  const jobs = await Promise.all([
    prisma.job.create({
      data: {
        title: "Frontend Developer",
        company: "TechStar Nigeria",
        location: "Lagos",
        description: "Build responsive user interfaces for SME business tools.",
        requirements: "React.js, JavaScript, HTML, CSS, and teamwork skills.",
        salary: "NGN 250,000 - 350,000",
        type: "FULL_TIME",
        employerId: techstar.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "IT Support Assistant",
        company: "TechStar Nigeria",
        location: "Lagos",
        description:
          "Support staff with hardware, software, and network issues.",
        requirements:
          "Basic networking, troubleshooting, and communication skills.",
        salary: "NGN 100,000",
        type: "PART_TIME",
        employerId: techstar.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Database Migration Consultant",
        company: "TechStar Nigeria",
        location: "Remote",
        description: "Assist SMEs with moving legacy data into MongoDB.",
        requirements: "MongoDB, data cleaning, and documentation experience.",
        salary: "Project based",
        type: "CONTRACT",
        employerId: techstar.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "HR Officer",
        company: "QuickHire SME",
        location: "Abuja",
        description:
          "Coordinate recruitment and employee records for SME clients.",
        requirements:
          "HR experience, Microsoft Office, and good communication.",
        salary: "NGN 180,000",
        type: "FULL_TIME",
        employerId: quickhire.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Digital Marketing Intern",
        company: "QuickHire SME",
        location: "Ibadan",
        description:
          "Create social media content and track campaign performance.",
        requirements: "Content writing, Canva, and basic analytics knowledge.",
        salary: "NGN 80,000",
        type: "PART_TIME",
        employerId: quickhire.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Backend Developer",
        company: "TechStar Nigeria",
        location: "Lagos",
        description: "Maintain REST APIs and database-backed services.",
        requirements: "Node.js, Express.js, MongoDB, and REST API knowledge.",
        salary: "NGN 300,000 - 450,000",
        type: "FULL_TIME",
        status: "CLOSED",
        employerId: techstar.id,
      },
    }),
  ]);

  await prisma.application.createMany({
    data: [
      {
        jobId: jobs[0].id,
        applicantId: chidi.id,
        coverLetter:
          "I am interested in this frontend role and have practical React project experience.",
        resumePath: "uploads/sample-chidi.pdf",
        status: "PENDING",
      },
      {
        jobId: jobs[0].id,
        applicantId: amaka.id,
        coverLetter:
          "I have worked on responsive websites and would like to join your frontend team.",
        resumePath: "uploads/sample-amaka.pdf",
        status: "REVIEWED",
      },
    ],
  });
}

main()
  .then(async () => {
    console.log("Database seeded successfully");
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

/*
  Seeds the database with test employers, job seekers, jobs, and applications.
*/
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

const writeMinimalPdf = (filePath, lines) => {
  const escape = (s) =>
    s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

  const contentLines = lines.map(
    (line, i) =>
      `BT /F1 ${i === 0 ? 22 : 14} Tf 72 ${720 - i * 28} Td (${escape(line)}) Tj ET`
  );
  const stream = contentLines.join("\n");

  const parts = [];
  const offsets = [];
  let pos = 0;
  const add = (s) => {
    parts.push(s);
    pos += Buffer.byteLength(s, "binary");
  };
  const startObj = (n) => {
    offsets[n] = pos;
    add(`${n} 0 obj\n`);
  };
  const endObj = () => add("endobj\n");

  add("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
  startObj(1);
  add("<</Type /Catalog /Pages 2 0 R>>\n");
  endObj();
  startObj(2);
  add("<</Type /Pages /Kids [3 0 R] /Count 1>>\n");
  endObj();
  startObj(3);
  add(
    "<</Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources <</Font <</F1 5 0 R>>>>>>\n"
  );
  endObj();
  startObj(4);
  add(
    `<</Length ${Buffer.byteLength(stream, "binary")}>>\nstream\n${stream}\nendstream\n`
  );
  endObj();
  startObj(5);
  add("<</Type /Font /Subtype /Type1 /BaseFont /Helvetica>>\n");
  endObj();

  const xrefOffset = pos;
  add("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) {
    add(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  add("trailer\n<</Size 6 /Root 1 0 R>>\nstartxref\n");
  add(`${xrefOffset}\n%%EOF\n`);

  fs.writeFileSync(filePath, parts.join(""), "binary");
};

const ensureSampleResume = (fileName, lines) => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const filePath = path.join(UPLOADS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    writeMinimalPdf(filePath, lines);
  }
};

async function main() {
  ensureSampleResume("sample-chidi.pdf", [
    "Chidi Okafor",
    "Frontend Developer",
    "Email: chidi@test.com  |  Location: Enugu, Nigeria",
    "",
    "Summary:",
    "Frontend developer with hands-on React experience building",
    "responsive interfaces for SME tools and dashboards.",
    "",
    "Skills: React, JavaScript, HTML, CSS, REST APIs, Git",
    "Experience: 2+ years building production UIs",
  ]);

  ensureSampleResume("sample-amaka.pdf", [
    "Amaka Eze",
    "Frontend Developer",
    "Email: amaka@test.com  |  Location: Owerri, Nigeria",
    "",
    "Summary:",
    "Frontend developer focused on responsive web experiences",
    "and accessible UI components.",
    "",
    "Skills: React, TypeScript, CSS, Figma, REST APIs",
    "Experience: 3+ years in agency and product teams",
  ]);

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
    prisma.job.create({
      data: {
        title: "Mobile App Developer",
        company: "TechStar Nigeria",
        location: "Lagos",
        description:
          "Build and maintain cross-platform mobile apps for SME clients using React Native.",
        requirements:
          "React Native, JavaScript, REST API integration, and Play Store / App Store deployment experience.",
        salary: "NGN 280,000 - 400,000",
        type: "FULL_TIME",
        employerId: techstar.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "UI/UX Designer",
        company: "TechStar Nigeria",
        location: "Remote",
        description:
          "Design intuitive interfaces and user flows for SME business dashboards and mobile apps.",
        requirements:
          "Figma, Adobe XD, user research, wireframing, and prototyping skills.",
        salary: "NGN 200,000 - 320,000",
        type: "CONTRACT",
        employerId: techstar.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "DevOps Engineer",
        company: "TechStar Nigeria",
        location: "Lagos",
        description:
          "Set up CI/CD pipelines, manage cloud infrastructure, and monitor production systems.",
        requirements:
          "Docker, Kubernetes, AWS, Linux, and infrastructure-as-code experience.",
        salary: "NGN 350,000 - 500,000",
        type: "FULL_TIME",
        employerId: techstar.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "QA / Test Engineer",
        company: "TechStar Nigeria",
        location: "Remote",
        description:
          "Write and execute test plans, log bugs, and ensure release quality across web products.",
        requirements:
          "Manual and automated testing, Selenium or Cypress, attention to detail, and basic scripting.",
        salary: "NGN 150,000 - 220,000",
        type: "PART_TIME",
        employerId: techstar.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Accountant",
        company: "QuickHire SME",
        location: "Abuja",
        description:
          "Manage daily bookkeeping, payroll, tax filings, and monthly financial reports for SME clients.",
        requirements:
          "B.Sc. in Accounting, knowledge of QuickBooks or Sage, and ICAN/ATIN affiliation is a plus.",
        salary: "NGN 200,000 - 280,000",
        type: "FULL_TIME",
        employerId: quickhire.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Customer Success Officer",
        company: "QuickHire SME",
        location: "Port Harcourt",
        description:
          "Onboard new SME clients, handle support queries, and drive product adoption across accounts.",
        requirements:
          "Strong communication, CRM tools (HubSpot/Zoho), and at least 1 year in a client-facing role.",
        salary: "NGN 130,000 - 180,000",
        type: "FULL_TIME",
        employerId: quickhire.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Content Writer",
        company: "QuickHire SME",
        location: "Remote",
        description:
          "Write blog posts, product copy, and case studies that help SMEs grow their online presence.",
        requirements:
          "Excellent written English, SEO basics, WordPress, and ability to meet weekly content targets.",
        salary: "NGN 90,000 - 140,000",
        type: "CONTRACT",
        employerId: quickhire.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Business Development Executive",
        company: "QuickHire SME",
        location: "Ibadan",
        description:
          "Identify and close new SME clients, run product demos, and build a regional sales pipeline.",
        requirements:
          "Sales experience, strong negotiation skills, and willingness to travel within the south-west region.",
        salary: "NGN 150,000 base + commission",
        type: "FULL_TIME",
        status: "CLOSED",
        employerId: quickhire.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Data Analyst Intern",
        company: "QuickHire SME",
        location: "Abuja",
        description:
          "Support the operations team with data cleaning, dashboard reports, and ad-hoc analysis.",
        requirements:
          "Excel, Google Sheets, basic SQL, and a willingness to learn Python or Power BI.",
        salary: "NGN 60,000",
        type: "PART_TIME",
        status: "CLOSED",
        employerId: quickhire.id,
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

/*
  Nodemailer helper for sending optional Gmail SMTP notifications.
*/
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async ({ to, subject, text, html }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('Email skipped: EMAIL_USER or EMAIL_PASS is not configured');
      return;
    }

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
      html
    });
  } catch (error) {
    console.error('Email sending failed:', error.message);
  }
};

module.exports = { sendEmail };

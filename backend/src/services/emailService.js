const nodemailer = require('nodemailer');
const { smtp } = require('../config/environment');

// If SMTP is not configured we just print the email in the terminal (handy for development)
const transporter = smtp.host
  ? nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    })
  : nodemailer.createTransport({ jsonTransport: true });

async function sendMail({ to, subject, text, html }) {
  if (!to) return;
  const info = await transporter.sendMail({ from: smtp.from, to, subject, text, html });
  if (!smtp.host) {
    console.log('\n📧 [DEV EMAIL - SMTP not configured]\nTo:', to, '\nSubject:', subject, '\n' + text + '\n');
  }
  return info;
}

async function sendContactNotification(contact) {
  const to = smtp.notify || smtp.user;
  if (!to) return null;
  return sendMail({
    to,
    subject: `New enquiry: ${contact.subject || 'Website contact form'}`,
    text: `From: ${contact.name} <${contact.email}>\nPhone: ${contact.phone || '-'}\n\n${contact.message}`,
  });
}

module.exports = { sendMail, sendContactNotification };

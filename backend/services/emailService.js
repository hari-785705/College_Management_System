const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');
const { baseTemplate } = require('../templates/emailTemplates');

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let cachedTransporter = null;

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

async function sendNotification({
  recipientUser = null,
  recipientEmail = '',
  recipientRole = 'all',
  title,
  message,
  type = 'general',
  channel = 'both',
  link = '',
  ctaLabel = '',
  ctaUrl = '',
  htmlBody = '',
  metadata = {},
}) {
  let emailStatus = 'not_applicable';
  let emailError = '';
  let emailMessageId = '';
  let sentAt = null;

  const shouldSendEmail = (channel === 'email' || channel === 'both') && Boolean(recipientEmail);

  if (shouldSendEmail) {
    const transporter = getTransporter();
    if (!transporter) {
      emailStatus = 'skipped_no_smtp';
      emailError = 'SMTP credentials are not configured in backend .env';
    } else {
      try {
        const html = baseTemplate({
          title,
          preheader: message.slice(0, 110),
          bodyHtml: htmlBody || `<p>${message.replace(/\n/g, '<br/>')}</p>`,
          ctaLabel,
          ctaUrl: ctaUrl || (link ? `${process.env.CLIENT_URL || 'http://localhost:5173'}${link}` : ''),
        });
        const info = await transporter.sendMail({
          from: process.env.SMTP_FROM || `"Nexora Institute ERP" <${process.env.SMTP_USER}>`,
          to: recipientEmail,
          subject: `[Nexora ERP] ${title}`,
          text: message,
          html,
        });
        emailStatus = 'sent';
        emailMessageId = info.messageId || '';
        sentAt = new Date();
      } catch (err) {
        emailStatus = 'failed';
        emailError = err.message || 'SMTP send failed';
      }
    }
  }

  const notification = await Notification.create({
    recipientUser: recipientUser || undefined,
    recipientEmail: recipientEmail || undefined,
    recipientRole,
    title,
    message,
    type,
    channel,
    link,
    emailStatus,
    emailError,
    emailMessageId,
    sentAt,
    metadata,
  });

  return notification;
}

module.exports = { sendNotification, isSmtpConfigured };

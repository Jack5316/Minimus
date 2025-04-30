// src/lib/email.ts
import nodemailer from "nodemailer";

export async function sendEmail({ to, subject, html }: {
  to: string;
  subject: string;
  html: string;
}) {
  // Create a transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: `"Minimis" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });
}

"use server";
import { sendEmail as sendNodemailerEmail } from "@/lib/email"; // reusing nodemailer logic

//to send an email using nodemailer
interface EmailData {
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    message: string;
    createdAt: Date;
    id: number;
};

export async function sendEmail(data: EmailData) {
    const html = `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${data.firstName} ${data.lastName}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Phone:</strong> ${data.contactNumber}</p>
      <p><strong>Message:</strong><br>${data.message}</p>
      <p><em>Submitted at ${data.createdAt.toLocaleString()}</em></p>
    `;
  
    await sendNodemailerEmail({
      to: "aiminimis@gmail.com",
      subject: "New Contact Form Submission",
      html,
    });
  
    return { success: true };
  }
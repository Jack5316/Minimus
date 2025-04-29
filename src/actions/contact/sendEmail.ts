"use server";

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

    return true;
}
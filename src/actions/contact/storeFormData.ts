"use server";

import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { sendEmail } from "./sendEmail"; // adjust path

// define the validation schema to match prisma model
const contactFormSchema = z.object({
    firstName: z.string().min(1, "First name is required")
                         .max(30, "First name cannot exceed 30 characters"),
    lastName: z.string().min(1, "Last name is required")
                        .max(30, "Last name cannot exceed 30 characters"),
    email: z.string().email("Invalid email address")
                     .max(50, "Email cannot exceed 50 characters"),
    contactNumber: z.string().min(5, "Valid contact number is required")
                             .max(20, "Contact number cannot exceed 20 characters"),
    message: z.string().min(10, "Message must be at least 10 characters")
                       .max(1000, "Message cannot exceed 1000 characters"),    
  });

export async function storeFormData(formData: FormData) {

    try {
        // extract data from the FormData object
        const data = {
            firstName: formData.get("firstName"),
            lastName: formData.get("lastName"),
            email: formData.get("email"),
            contactNumber: formData.get("contactNumber"),
            message: formData.get("message"),
        }

        // validate the data
        const parsedData = contactFormSchema.parse(data);

        // store in database
        const savedContact = await prisma.contactForm.create({
            data: {
                firstName: parsedData.firstName,
                lastName: parsedData.lastName,
                email: parsedData.email,
                contactNumber: parsedData.contactNumber,
                message: parsedData.message,
            },
        });

        await sendEmail(savedContact);

        // Return success result with the created record
        return { 
            success: true, 
            data: savedContact,
            message: "Contact form submitted successfully"
        };

    } catch (error) {
      console.error("Error storing contact form data:", error);
      
      // Handle validation errors
      if (error instanceof z.ZodError) {
        const formattedErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          formattedErrors[err.path[0]] = err.message;
        });
        
        return {
          success: false,
          errors: formattedErrors,
          message: "Validation failed"
        };
      }
      
      // Handle other errors
      return { 
        success: false, 
        message: "Failed to store contact information" 
      };
    }
  }
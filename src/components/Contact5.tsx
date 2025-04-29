"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { storeFormData } from "@/actions/contact/storeFormData";
import { sendEmail } from "@/actions/contact/sendEmail";

import { Controller } from "react-hook-form";
import { send } from "process";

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
  agreeToPolicy: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the privacy policy" })
  })
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export function Contact5() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid, isDirty, touchedFields },
    reset
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      contactNumber: "",
      message: "",
    },
    mode: "onChange" // Enable real-time validation as fields change
  });

  const onSubmit = async (data: ContactFormValues) => {
    setIsSubmitting(true);
    setSubmitSuccess(null);
    setSubmitError(null);
  
    try {
      // Convert the form data to FormData for the server action
      const formData = new FormData();
      formData.append("firstName", data.firstName);
      formData.append("lastName", data.lastName);
      formData.append("email", data.email);
      formData.append("contactNumber", data.contactNumber);
      formData.append("message", data.message);
  
      const result = await storeFormData(formData);

      let sendEmailResult = false;
      if (result.data) {
        const sendEmailResult = await sendEmail(result.data);
      } else {
        throw new Error("Could not store data on the server.");
      }
  
      if (result.success && sendEmailResult) {
        setSubmitSuccess("Thank you! Your message has been submitted successfully.");
        reset(); // This should reset all form fields and errors
      } else {
        setSubmitError(result.message || "Something went wrong. Please try again.");
      }
    } catch (error) {
      setSubmitError("An unexpected error occurred. Please try again later.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <section className="py-32">
      <div className="container">
        <div className="mb-14 text-center">
          <span className="text-sm font-semibold">Reach Out to the Minimis Team</span>
          <h1 className="mt-1 mb-3 text-3xl font-semibold md:text-4xl">
            We Are Here to Help
          </h1>
          <p className="text-lg text-muted-foreground">
            Please fill out the form below, and we will get back to you soon.
          </p>
        </div>

        {submitSuccess && (
          <div className="mx-auto max-w-[464px] mb-6 p-4 bg-green-50 text-green-700 rounded border border-green-200">
            {submitSuccess}
          </div>
        )}

        {submitError && (
          <div className="mx-auto max-w-[464px] mb-6 p-4 bg-red-50 text-red-700 rounded border border-red-200">
            {submitError}
          </div>
        )}

        <form 
          onSubmit={handleSubmit(onSubmit)}
          className="mx-auto flex max-w-[464px] flex-col gap-6"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="firstName">
                First Name<sup className="ml-0.5">*</sup>
              </Label>
              <Input 
                id="firstName" 
                placeholder="Your First Name"
                {...register("firstName")}
                className={errors.firstName ? "border-red-500" : ""}
              />
              {errors.firstName && (
                <p className="text-sm text-red-500 mt-1">{errors.firstName.message}</p>
              )}
            </div>
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="lastName">
                Last Name<sup className="ml-0.5">*</sup>
              </Label>
              <Input 
                id="lastName" 
                placeholder="Your Last Name"
                {...register("lastName")}
                className={errors.lastName ? "border-red-500" : ""}
              />
              {errors.lastName && (
                <p className="text-sm text-red-500 mt-1">{errors.lastName.message}</p>
              )}
            </div>
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="email">
              Email Address<sup className="ml-0.5">*</sup>
            </Label>
            <Input 
              type="email" 
              id="email" 
              placeholder="Your Email"
              {...register("email")}
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
            )}
          </div>
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor="contactNumber">
              Contact Number<sup className="ml-0.5">*</sup>
            </Label>
            <Input 
              type="text" 
              id="contactNumber" 
              placeholder="+44 7890 123456"
              {...register("contactNumber")}
              className={errors.contactNumber ? "border-red-500" : ""}
            />
            {errors.contactNumber && (
              <p className="text-sm text-red-500 mt-1">{errors.contactNumber.message}</p>
            )}
          </div>
          <div className="grid w-full gap-1.5">
            <Label htmlFor="message">
              Your Message<sup className="ml-0.5">*</sup>
            </Label>
            <Textarea
              id="message"
              placeholder="Let us know how we can assist you"
              {...register("message")}
              className={errors.message ? "border-red-500" : ""}
            />
            {errors.message && (
              <p className="text-sm text-red-500 mt-1">{errors.message.message}</p>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Controller
              name="agreeToPolicy"
              control={control} // You need to add control to your useForm destructuring
              render={({ field }) => (
                <Checkbox
                  id="agreeToPolicy"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className={errors.agreeToPolicy ? "border-red-500" : ""}
                />
              )}
            />
            <label
              htmlFor="agreeToPolicy"
              className="text-sm leading-none font-medium text-muted-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              I agree to Minimis&apos;
              <span className="ml-1 underline"><a href="/privacy">privacy policy</a></span>
            </label>
          </div>
          {errors.agreeToPolicy && !submitSuccess && (
            <p className="text-sm text-red-500 -mt-4">{errors.agreeToPolicy.message}</p>
          )}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </Button>
        </form>
      </div>
    </section>
  );
}
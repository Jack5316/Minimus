/**
 * Model & Creation Validation Rules
 * 
 * Contains validation rules specifically for model and creation forms
 */

import * as z from "zod";
import { InteractionType, SizeType, DifficultyType } from "@prisma/client";

// Validation for URLs
const urlRegex = /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

// Title validation - handles both model and creation titles with different max lengths
export const titleValidator = (maxLength: number = 50) => 
  z.string()
    .min(3, "Title must be at least 3 characters")
    .max(maxLength, `Title must be less than ${maxLength} characters`)
    .refine((title) => !title.includes("://"), {
      message: "Title cannot contain URLs",
    });

// Repository link validation
export const repoLinkValidator = z.string()
  .url("Please enter a valid URL")
  .min(1, "Repository link is required")
  .refine((url) => {
    // Check for common code repository domains
    const validDomains = [
      "github.com", 
      "gitlab.com", 
      "bitbucket.org", 
      "dev.azure.com",
      "sourceforge.net",
      "codeberg.org"
    ];
    try {
      const urlObj = new URL(url);
      return validDomains.some(domain => urlObj.hostname.includes(domain));
    } catch {
      return false;
    }
  }, { message: "Please provide a link to a recognized code repository" });

// Summary validation
export const summaryValidator = z.string()
  .min(10, "Summary must be at least 10 characters")
  .max(400, "Summary must be less than 400 characters");

// Full description validation
export const descriptionValidator = z.string()
  .min(10, "Description must be at least 10 characters")
  .refine((desc) => desc.length > 0 && desc !== "<p></p>", {
    message: "Description is required",
  });

// Ethical considerations validation
export const ethicalUseValidator = z.string()
  .min(10, "Ethical considerations must be at least 10 characters")
  .max(500, "Ethical considerations must be less than 500 characters");

// License validator
export const licenseValidator = z.string()
  .min(1, "Please select a license");

// Model type validator
export const modelTypeValidator = z.string()
  .min(1, "Please select a model type")
  .refine((value) => 
    Object.values(InteractionType).includes(value as InteractionType), 
    { message: "Invalid model type" }
  );

// Model size validator
export const modelSizeValidator = z.string()
  .min(1, "Please select a model size")
  .refine((value) => 
    Object.values(SizeType).includes(value as SizeType), 
    { message: "Invalid model size" }
  );

// Model difficulty validator
export const modelDifficultyValidator = z.string()
  .min(1, "Please select a difficulty level")
  .refine((value) => 
    Object.values(DifficultyType).includes(value as DifficultyType), 
    { message: "Invalid difficulty level" }
  );

// Hardware requirements validator
export const hardwareReqsValidator = z.string()
  .min(5, "Hardware requirements must be at least 5 characters")
  .max(255, "Hardware requirements must be less than 255 characters");

// Instructions array validator
export const instructionsValidator = z.array(z.string())
  .min(1, "At least one instruction is required");

// Example usage validator
export const exampleUsageValidator = z.string()
  .min(10, "Example usage must be at least 10 characters")
  .max(500, "Example usage must be less than 500 characters");

// Additional resources array validator
export const resourcesValidator = z.array(z.string())
  .refine((resources) => {
    // Verify that all resources are valid URLs
    if (resources.length === 0) return true;
    return resources.every(resource => urlRegex.test(resource));
  }, { message: "All resources must be valid URLs" });

// Use cases array validator
export const useCasesValidator = z.array(z.string())
  .min(1, "At least one use case is required");

// Complete model form schema
export const modelFormSchema = z.object({
  title: titleValidator(50),
  repoLink: repoLinkValidator,
  summary: summaryValidator,
  fullDescription: descriptionValidator,
  ethicalUse: ethicalUseValidator,
  licenseId: licenseValidator,
  modelType: modelTypeValidator,
  modelSize: modelSizeValidator,
  modelDifficulty: modelDifficultyValidator
});

// Complete creation form schema
export const creationFormSchema = z.object({
  title: titleValidator(150),
  summary: summaryValidator,
  fullDescription: descriptionValidator,
  modelId: z.string().min(1, "Please select a model"),
  licenseId: licenseValidator
});

// Type definitions for the forms
export type ModelFormValues = z.infer<typeof modelFormSchema>;
export type CreationFormValues = z.infer<typeof creationFormSchema>;
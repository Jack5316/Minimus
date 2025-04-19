"use server";

import { BlobServiceClient } from "@azure/storage-blob";
import { prisma } from "@/lib/prisma";

// Initialize Azure Blob Storage client
const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING || "");
const containerClient = blobServiceClient.getContainerClient(process.env.AZURE_STORAGE_CONTAINER_NAME || "");

/**
 * Test function to verify Azure Blob Storage connection and functionality
 * This function uploads a test file, verifies it exists, and then deletes it
 */
export async function testBlobConnection(): Promise<{
  success: boolean;
  message: string;
  details?: {
    uploadSuccess?: boolean;
    downloadSuccess?: boolean;
    deleteSuccess?: boolean;
    uploadUrl?: string;
    connectionString?: string;
    containerName?: string;
  };
}> {
  try {
    console.log("Starting Azure Blob Storage connection test...");
    
    // Check if connection string and container name are set
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME;
    
    if (!connectionString) {
      return {
        success: false,
        message: "Azure Storage connection string is not configured",
        details: {
          connectionString: "Not configured"
        }
      };
    }
    
    if (!containerName) {
      return {
        success: false,
        message: "Azure Storage container name is not configured",
        details: {
          containerName: "Not configured"
        }
      };
    }
    
    // Create a test file name with timestamp to ensure uniqueness
    const testFileName = `test-file-${Date.now()}.txt`;
    const blobClient = containerClient.getBlockBlobClient(testFileName);
    
    // Create a simple test content
    const testContent = `This is a test file created at ${new Date().toISOString()}`;
    
    // Upload the test file
    console.log(`Uploading test file: ${testFileName}`);
    await blobClient.upload(testContent, testContent.length);
    
    // Get the URL of the uploaded file
    const uploadUrl = blobClient.url;
    console.log(`Test file uploaded successfully. URL: ${uploadUrl}`);
    
    // Verify the file exists by trying to get its properties
    console.log("Verifying file exists...");
    const properties = await blobClient.getProperties();
    console.log(`File properties retrieved: Content length: ${properties.contentLength}`);
    
    // Try to download the file
    console.log("Attempting to download the file...");
    const downloadResponse = await blobClient.download(0);
    
    let downloadSuccess = false;
    if (downloadResponse.readableStreamBody) {
      // Convert the stream to a string
      const chunks = [];
      for await (const chunk of downloadResponse.readableStreamBody) {
        chunks.push(chunk);
      }
      const downloadedContent = Buffer.concat(chunks).toString('utf-8');
      
      // Verify the content matches
      downloadSuccess = downloadedContent === testContent;
      console.log(`Download successful. Content matches: ${downloadSuccess}`);
    }
    
    // Delete the test file
    console.log("Cleaning up - deleting test file...");
    await blobClient.delete();
    console.log("Test file deleted successfully");
    
    return {
      success: true,
      message: "Azure Blob Storage connection test completed successfully",
      details: {
        uploadSuccess: true,
        downloadSuccess,
        deleteSuccess: true,
        uploadUrl,
        connectionString: "Configured (hidden for security)",
        containerName
      }
    };
  } catch (error) {
    console.error("Error testing Azure Blob Storage connection:", error);
    return {
      success: false,
      message: `Azure Blob Storage connection test failed: ${error instanceof Error ? error.message : String(error)}`,
      details: {
        connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING ? "Configured (may be invalid)" : "Not configured",
        containerName: process.env.AZURE_STORAGE_CONTAINER_NAME
      }
    };
  }
}

/**
 * Test function to verify that the database can be updated with file information
 */
export async function testDatabaseFileUpdate(): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> {
  try {
    console.log("Testing database file update functionality...");
    
    // First, check if we have any test creations we can use
    const testCreation = await prisma.modelCreation.findFirst({
      orderBy: {
        creationID: 'desc'
      }
    });
    
    if (!testCreation) {
      return {
        success: false,
        message: "No creations found in the database to test with"
      };
    }
    
    // Create a test file record
    const testFileRecord = await prisma.creationFile.create({
      data: {
        creationId: testCreation.creationID,
        fileName: `test-db-file-${Date.now()}.txt`,
        fileUrl: `https://example.com/test-file-${Date.now()}.txt`,
        fileSize: 1024,
        fileType: "text/plain",
        isThumbail: false
      }
    });
    
    console.log(`Test file record created with ID: ${testFileRecord.id}`);
    
    // Try to update the creation's imageUrl
    const updatedCreation = await prisma.modelCreation.update({
      where: {
        creationID: testCreation.creationID
      },
      data: {
        imageUrl: `https://example.com/test-thumbnail-${Date.now()}.jpg`
      }
    });
    
    console.log(`Creation updated with new imageUrl: ${updatedCreation.imageUrl}`);
    
    // Clean up - delete the test file record
    await prisma.creationFile.delete({
      where: {
        id: testFileRecord.id
      }
    });
    
    console.log("Test file record deleted successfully");
    
    return {
      success: true,
      message: "Database file update test completed successfully",
      details: {
        creationId: testCreation.creationID,
        testFileId: testFileRecord.id,
        updatedImageUrl: updatedCreation.imageUrl
      }
    };
  } catch (error) {
    console.error("Error testing database file update:", error);
    return {
      success: false,
      message: `Database file update test failed: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

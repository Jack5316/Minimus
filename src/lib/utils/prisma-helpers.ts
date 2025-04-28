/**
 * Helper functions for handling Prisma data conversion issues
 */

/**
 * Safely converts a string or array field to an array
 * This handles cases where array fields might be stored as JSON strings in the database
 * or when Prisma returns values in unexpected formats
 *
 * @param field The field that should be an array
 * @returns An array, either the original array or parsed from JSON string
 */
export function ensureArray<T>(field: unknown): T[] {
  // If it's already an array, return it directly
  if (Array.isArray(field)) {
    return field as T[];
  }

  // Handle JSON string representations of arrays
  if (typeof field === 'string') {
    try {
      const parsed = JSON.parse(field);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_) {
      // If parsing fails, it might be a single string value
      // Return as a single-item array
      return [field] as unknown as T[];
    }
  }
  
  // Handle Prisma's special Value types that may contain JSON data
  if (field && typeof field === 'object') {
    // Handle the specific format seen in the error: Value { typed: Json(Some(Array [])), native_column_type: None }
    if ('typed' in field) {
      const jsonData = field.typed;
      
      // Handle Json(Some(Array [])) format
      if (jsonData && typeof jsonData === 'object') {
        // If jsonData has a Some property with an array
        if ('Some' in jsonData && Array.isArray(jsonData.Some)) {
          return jsonData.Some as T[];
        }
        
        // If jsonData itself is an array
        if (Array.isArray(jsonData)) {
          return jsonData as T[];
        }
      }
    }
    
    // Try converting directly if it has a toString method and looks like an array
    try {
      const strValue = String(field);
      if (strValue.startsWith('[') && strValue.endsWith(']')) {
        const parsed = JSON.parse(strValue);
        if (Array.isArray(parsed)) {
          return parsed as T[];
        }
      }
    } catch (err) {
      console.warn('Error parsing object to array:', err);
    }
  }

  // Default to empty array when nothing else works
  return [];
}

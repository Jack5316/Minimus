// Test script to check array conversion

// Helper function to ensure arrays - updated version matching the TypeScript implementation
function ensureArray(field) {
  // If it's already an array, return it directly
  if (Array.isArray(field)) {
    return field;
  }

  // Handle JSON string representations of arrays
  if (typeof field === 'string') {
    try {
      const parsed = JSON.parse(field);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (_) {
      // If parsing fails, it might be a single string value
      // Return as a single-item array
      return [field];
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
          return jsonData.Some;
        }
        
        // If jsonData itself is an array
        if (Array.isArray(jsonData)) {
          return jsonData;
        }
      }
    }
    
    // Try converting directly if it has a toString method and looks like an array
    try {
      const strValue = String(field);
      if (strValue.startsWith('[') && strValue.endsWith(']')) {
        const parsed = JSON.parse(strValue);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Error parsing object to array:', err);
    }
  }

  // Default to empty array when nothing else works
  return [];
}

// Test cases
const testCases = [
  { name: "Already an array", value: ["a", "b", "c"], expected: ["a", "b", "c"] },
  { name: "JSON string array", value: '["a", "b", "c"]', expected: ["a", "b", "c"] },
  { name: "Empty JSON array", value: '[]', expected: [] },
  { name: "Invalid JSON", value: 'not json', expected: ['not json'] },
  { name: "Null", value: null, expected: [] },
  { name: "Undefined", value: undefined, expected: [] },
  // Special Prisma format cases
  { 
    name: "Prisma Value object with Some array", 
    value: { typed: { Some: ["a", "b", "c"] }, native_column_type: null },
    expected: ["a", "b", "c"]
  },
  {
    name: "Prisma Value object with empty array",
    value: { typed: { Some: [] }, native_column_type: null },
    expected: []
  },
  {
    name: "Prisma Value object with direct array",
    value: { typed: ["a", "b", "c"], native_column_type: null },
    expected: ["a", "b", "c"]
  }
];

// Run tests
testCases.forEach(test => {
  const result = ensureArray(test.value);
  const passed = JSON.stringify(result) === JSON.stringify(test.expected);
  console.log(`Test: ${test.name} - ${passed ? 'PASSED' : 'FAILED'}`);
  if (!passed) {
    console.log(`  Expected: ${JSON.stringify(test.expected)}`);
    console.log(`  Got: ${JSON.stringify(result)}`);
  }
});

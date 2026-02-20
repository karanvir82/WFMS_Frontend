// This simulates parsing a CSV/Excel file.
// Later, you can replace this specific function with 'papaparse' or 'xlsx' logic.

export const parseFileHeaders = async (file: File): Promise<string[]> => {
  return new Promise((resolve) => {
    // Simulate a slight delay for parsing
    setTimeout(() => {
      // Return mock columns based on the file type or just generic mocks
      // This is the data you wanted to move out of the component
      const mockColumns = [
        "Employee_Name",
        "Reported_Manager",
        "Circle",
        "Total_Amount",
        "Disbursal",
        "Remarks",
        "Extra_Field_For_Testing",
      ];
      resolve(mockColumns);
    }, 500);
  });
};

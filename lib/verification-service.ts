/**
 * Service for handling verification of identity documents
 */

// Simulate NIN verification
export async function verifyNIN(nin: string): Promise<{ verified: boolean; message: string }> {
  try {
    if (!/^\d{11}$/.test(nin)) {
      return {
        verified: false,
        message: "Invalid NIN format. NIN must be 11 digits.",
      };
    }

    const response = await fetch("https://kyc-api.netapps.ng/api/v1/kyc/nin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-secret-key": process.env.NETAPPS_SECRET_KEY as string,
      },
      body: JSON.stringify({ nin }),
    });
    
    const data = await response.json();

    if (!response.ok || data?.success === false) {
      return {
        verified: false,
        message: data?.message || `API error: ${response.statusText}`,
    }
  
    // Ensure all code paths return a value
    return {
      verified: false,
      message: "Unexpected error occurred.",
    };
    }

    return {
      verified: true,
      message: data?.message || "NIN verified successfully",
    };
  } catch (error) {
    console.error("NIN API verification error:", error);
    return {
      verified: false,
      message: "Something went wrong during NIN verification.",
    };
  }
}

  /**
   * Simulate BVN verification
   */
  export async function verifyBVN(bvn: string): Promise<{ verified: boolean; message: string }> {
    // Add a delay to simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
  
    // Validate BVN format (11 digits)
    if (!/^\d{11}$/.test(bvn)) {
      return {
        verified: false,
        message: "Invalid BVN format. BVN must be 11 digits.",
      };
    }
  
    // For demo purposes, always return success
    return {
      verified: true,
      message: "BVN verified successfully",
    };
  }


// (Duplicate implementation removed)

// Function to validate bank account details
export async function verifyBankAccount(
  accountNumber: string,
  bankCode: string,
): Promise<{ verified: boolean; message: string }> {
  // In a real application, this would call a bank verification API
  // For demo purposes, we'll simulate a successful verification

  // Add a delay to simulate API call
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Validate account number format (10 digits)
  if (!/^\d{10}$/.test(accountNumber)) {
    return {
      verified: false,
      message: "Invalid account number format. Account number must be 10 digits.",
    }
  }

  // For demo purposes, always return success
  return {
    verified: true,
    message: "Bank account verified successfully",
  }
}

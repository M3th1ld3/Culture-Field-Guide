import { apiRequest } from "./queryClient";

export const PRICE_IDS = {
  monthly: "price_1ScGgIANmXA11LVsFSNFTkLl",
  annual: "price_1ScGgIANmXA11LVsJfFjWtBF",
};

export async function createCheckoutSession(priceId: string): Promise<string> {
  const response = await apiRequest("POST", "/api/checkout", { priceId });
  const data = await response.json();
  return data.url;
}

export async function redirectToCheckout(priceId: string): Promise<void> {
  try {
    const url = await createCheckoutSession(priceId);
    if (url) {
      window.location.href = url;
    }
  } catch (error: any) {
    if (error.message?.includes("401")) {
      throw new Error("Please sign in to continue with checkout");
    } else {
      throw error;
    }
  }
}

export async function redirectToCustomerPortal(): Promise<void> {
  try {
    const response = await apiRequest("POST", "/api/customer-portal", {});
    const data = await response.json();
    if (data.url) {
      window.location.href = data.url;
    }
  } catch (error: any) {
    if (error.message?.includes("401")) {
      throw new Error("Please sign in to access the billing portal");
    } else {
      throw error;
    }
  }
}

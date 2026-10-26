/**
 * Lemon Squeezy Payment Gateway Integration Service
 * Multi-Currency Global Merchant of Record (MoR) for Subscriptions & One-Time Payments
 */

export interface LemonSqueezyConfig {
  apiKey: string | null;
  storeId: string | null;
  variantId: string | null;
  webhookSecret: string | null;
  isConfigured: boolean;
}

export function getLemonSqueezyConfig(): LemonSqueezyConfig {
  const apiKey =
    process.env.LEMON_SQUEEZY_API_KEY ||
    (process.env as any)["lemon sqeuezy"] ||
    null;
  const storeId = process.env.LEMON_SQUEEZY_STORE_ID || "505466";
  const variantId = process.env.LEMON_SQUEEZY_VARIANT_ID || null;
  const webhookSecret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET || null;

  return {
    apiKey,
    storeId,
    variantId,
    webhookSecret,
    isConfigured: Boolean(apiKey && storeId),
  };
}

/**
 * Fetch products and variants from the configured Lemon Squeezy store.
 */
export async function getLemonSqueezyProducts() {
  const { apiKey, storeId } = getLemonSqueezyConfig();
  if (!apiKey || !storeId) {
    throw new Error("Lemon Squeezy API Key or Store ID is not configured in .env.local");
  }

  const res = await fetch(`https://api.lemonsqueezy.com/v1/products?filter[store_id]=${storeId}`, {
    headers: {
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
      Authorization: `Bearer ${apiKey}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.errors?.[0]?.detail || `Failed to fetch products: ${res.statusText}`);
  }

  const data = await res.json();
  return data.data || [];
}

/**
 * Fetch variants for the store to automatically detect active subscription plan IDs.
 */
export async function getLemonSqueezyVariants() {
  const { apiKey } = getLemonSqueezyConfig();
  if (!apiKey) return [];

  const res = await fetch("https://api.lemonsqueezy.com/v1/variants", {
    headers: {
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
      Authorization: `Bearer ${apiKey}`,
    },
    cache: "no-store",
  });

  if (!res.ok) return [];
  const data = await res.json();
  return data.data || [];
}

/**
 * Create a Lemon Squeezy Hosted Checkout Session
 */
export async function createLemonSqueezyCheckout(params: {
  userId: string;
  workspaceId: string;
  userEmail?: string;
  userName?: string;
  redirectUrl?: string;
  variantId?: string;
}) {
  const config = getLemonSqueezyConfig();
  if (!config.apiKey || !config.storeId) {
    throw new Error("Lemon Squeezy API Key or Store ID is missing in environment variables.");
  }

  // Resolve Variant ID: Use provided, or from env, or discover first variant in store
  let targetVariantId = params.variantId || config.variantId;

  if (!targetVariantId) {
    const variants = await getLemonSqueezyVariants();
    if (variants && variants.length > 0) {
      targetVariantId = variants[0].id;
    }
  }

  if (!targetVariantId) {
    throw new Error(
      "NO_VARIANT_FOUND: No product variant was found in your Lemon Squeezy store. Please create a product at https://app.lemonsqueezy.com/products/new, then copy its Variant ID into LEMON_SQUEEZY_VARIANT_ID in your .env.local file."
    );
  }

  const origin =
    params.redirectUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  const payload = {
    data: {
      type: "checkouts",
      attributes: {
        checkout_data: {
          email: params.userEmail,
          name: params.userName,
          custom: {
            user_id: params.userId,
            workspace_id: params.workspaceId,
          },
        },
        product_options: {
          redirect_url: `${origin}/settings?billing=success`,
        },
      },
      relationships: {
        store: {
          data: {
            type: "stores",
            id: String(config.storeId),
          },
        },
        variant: {
          data: {
            type: "variants",
            id: String(targetVariantId),
          },
        },
      },
    },
  };

  const res = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
    method: "POST",
    headers: {
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    const errorMsg =
      data.errors?.[0]?.detail ||
      data.errors?.[0]?.title ||
      `Lemon Squeezy Checkout error (${res.status})`;
    throw new Error(errorMsg);
  }

  const checkoutUrl = data.data?.attributes?.url;
  if (!checkoutUrl) {
    throw new Error("Checkout URL was not returned by Lemon Squeezy API.");
  }

  return {
    url: checkoutUrl,
    checkoutId: data.data?.id,
    variantId: targetVariantId,
  };
}

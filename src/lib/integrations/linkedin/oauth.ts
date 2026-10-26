import { LinkedInTokenResponse, LinkedInUserInfo, LinkedInOrganizationAcl } from "./types";

const LINKEDIN_AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
const LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const LINKEDIN_USERINFO_URL = "https://api.linkedin.com/v2/userinfo";
const LINKEDIN_ORGANIZATION_ACLS_URL = "https://api.linkedin.com/v2/organizationalEntityAcls?q=roleAssignee";

// Personal Profile Scopes (OpenID Connect + Member Social Publishing now enabled)
export const PERSONAL_LINKEDIN_SCOPES = [
  "openid",
  "profile",
  "email",
  "w_member_social",
];


// Organization / Company Page Scopes (Community Management API & Organization Publishing)
export const ORGANIZATION_LINKEDIN_SCOPES = [
  "openid",
  "profile",
  "email",
  "w_member_social",
  "w_organization_social",
  "r_organization_social",
  "rw_organization_admin",
];

export function getLinkedInAuthUrl(
  state: string,
  appType: "member" | "organization" = "member",
  redirectUri?: string,
  prompt?: string
): string {
  const isOrg = appType === "organization";
  const clientId = isOrg
    ? (process.env.LINKEDIN_ORG_CLIENT_ID || process.env.LINKEDIN_CLIENT_ID)
    : process.env.LINKEDIN_CLIENT_ID;

  const configuredRedirect = isOrg
    ? (process.env.LINKEDIN_ORG_REDIRECT_URI || process.env.LINKEDIN_REDIRECT_URI)
    : process.env.LINKEDIN_REDIRECT_URI;

  const redirect = redirectUri || configuredRedirect || `${process.env.NEXT_PUBLIC_APP_URL || "https://mylink.softwaresutra.com"}/api/auth/linkedin/callback`;

  if (!clientId) {
    throw new Error(isOrg ? "LINKEDIN_ORG_CLIENT_ID is missing." : "LINKEDIN_CLIENT_ID is missing.");
  }

  const scopes = isOrg ? ORGANIZATION_LINKEDIN_SCOPES : PERSONAL_LINKEDIN_SCOPES;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirect,
    state: state,
    scope: scopes.join(" "),
  });

  if (prompt) {
    params.set("prompt", prompt);
  }

  return `${LINKEDIN_AUTH_URL}?${params.toString()}`;
}


export async function exchangeCodeForTokens(
  code: string,
  appType: "member" | "organization" = "member",
  redirectUri?: string
): Promise<LinkedInTokenResponse> {
  const isOrg = appType === "organization";
  let clientId = isOrg ? process.env.LINKEDIN_ORG_CLIENT_ID : process.env.LINKEDIN_CLIENT_ID;
  let clientSecret = isOrg ? process.env.LINKEDIN_ORG_CLIENT_SECRET : process.env.LINKEDIN_CLIENT_SECRET;

  // Fallback if not configured separately
  if (!clientId || !clientSecret) {
    clientId = process.env.LINKEDIN_CLIENT_ID;
    clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  }

  const configuredRedirect = isOrg
    ? (process.env.LINKEDIN_ORG_REDIRECT_URI || process.env.LINKEDIN_REDIRECT_URI)
    : process.env.LINKEDIN_REDIRECT_URI;

  const redirect = redirectUri || configuredRedirect || `${process.env.NEXT_PUBLIC_APP_URL || "https://mylink.softwaresutra.com"}/api/auth/linkedin/callback`;

  if (!clientId || !clientSecret) {
    throw new Error("Missing LinkedIn client credentials in environment variables.");
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirect,
  });

  const res = await fetch(LINKEDIN_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    // If org exchange fails, retry with personal credentials as fallback
    if (isOrg && process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET) {
      const fallbackBody = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
        redirect_uri: redirect,
      });
      const fallbackRes = await fetch(LINKEDIN_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: fallbackBody.toString(),
      });
      if (fallbackRes.ok) {
        return fallbackRes.json();
      }
    }
    throw new Error(`LinkedIn token exchange failed: ${res.status} - ${errText}`);
  }

  return res.json();
}

/**
 * Fetches real full profile details (Clean Name, Picture, Email, Sub) from LinkedIn OpenID UserInfo endpoint
 */
export async function getLinkedInUserInfo(
  accessToken: string,
  idToken?: string
): Promise<LinkedInUserInfo> {
  let picture: string | null = null;
  let cleanName = "";
  let given = "";
  let family = "";
  let email: string | null = null;
  let sub = "linkedin_member";

  // 1. Decode OpenID id_token JWT payload if available
  if (idToken) {
    try {
      const parts = idToken.split(".");
      if (parts.length >= 2) {
        const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf-8"));
        if (payload.sub) sub = payload.sub;
        if (payload.name && !String(payload.name).includes("undefined")) {
          cleanName = String(payload.name).trim();
        }
        if (payload.given_name) given = String(payload.given_name).trim();
        if (payload.family_name) family = String(payload.family_name).trim();
        if (payload.picture) picture = payload.picture;
        if (payload.email) email = payload.email;
      }
    } catch (e) {
      console.warn("Notice: decoding id_token payload:", e);
    }
  }

  // 2. Query OpenID /v2/userinfo endpoint for live details
  try {
    const res = await fetch(LINKEDIN_USERINFO_URL, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (data.sub) sub = data.sub;
      if (data.given_name && data.given_name !== "undefined") {
        given = String(data.given_name).trim();
      }
      if (data.family_name && data.family_name !== "undefined") {
        family = String(data.family_name).trim();
      }

      if (data.name && !String(data.name).includes("undefined")) {
        cleanName = String(data.name).trim();
      } else if (!cleanName && (given || family)) {
        cleanName = `${given} ${family}`.trim();
      }

      if (data.picture || data.picture_url || data.profile_picture || data.avatar) {
        picture = data.picture || data.picture_url || data.profile_picture || data.avatar;
      }
      if (data.email) {
        email = data.email;
      }
    }
  } catch (e) {
    console.warn("UserInfo endpoint notice:", e);
  }

  // Fallback: If picture is still null, try LinkedIn v2/me endpoint with profile picture projection
  if (!picture) {
    try {
      const meRes = await fetch(
        "https://api.linkedin.com/v2/me?projection=(id,profilePicture(displayImage~:playableStreams))",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      if (meRes.ok) {
        const meData = await meRes.json();
        const elements = meData.profilePicture?.["displayImage~"]?.elements;
        if (Array.isArray(elements) && elements.length > 0) {
          // Pick highest resolution identifier
          const highest = elements[elements.length - 1];
          const streamUrl = highest?.identifiers?.[0]?.identifier;
          if (streamUrl) {
            picture = streamUrl;
          }
        }
      }
    } catch {
      // Ignore if not permitted
    }
  }

  return {
    sub,
    name: cleanName || "Creator",
    given_name: given || undefined,
    family_name: family || undefined,
    picture: picture || undefined,
    email: email || undefined,
  };
}



export async function getAuthorizedOrganizations(accessToken: string): Promise<Array<{ id: string; name: string; vanityName?: string; logoUrl?: string }>> {
  try {
    const res = await fetch(LINKEDIN_ORGANIZATION_ACLS_URL, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Restli-Protocol-Version": "2.0.0",
      },
    });

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    const elements: LinkedInOrganizationAcl[] = data.elements || [];

    const orgs = [];
    for (const item of elements) {
      if (item.state === "APPROVED") {
        const orgUrn = item.organizationalTarget;
        const orgId = orgUrn.replace("urn:li:organization:", "");
        
        try {
          const orgDetailsRes = await fetch(`https://api.linkedin.com/v2/organizations/${orgId}`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "X-Restli-Protocol-Version": "2.0.0",
            },
          });
          if (orgDetailsRes.ok) {
            const orgData = await orgDetailsRes.json();
            orgs.push({
              id: orgId,
              name: orgData.localizedName || `Company ${orgId}`,
              vanityName: orgData.vanityName,
            });
          } else {
            orgs.push({ id: orgId, name: `Company Page (${orgId})` });
          }
        } catch {
          orgs.push({ id: orgId, name: `Company Page (${orgId})` });
        }
      }
    }
    return orgs;
  } catch (error) {
    console.error("Error fetching organizations:", error);
    return [];
  }
}

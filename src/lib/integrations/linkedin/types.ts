export interface LinkedInTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  refresh_token_expires_in?: number;
  scope: string;
  token_type: string;
  id_token?: string;
}

export interface LinkedInUserInfo {
  sub: string;
  name: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email?: string;
}

export interface LinkedInOrganizationAcl {
  role: string;
  state: string;
  roleAssignee: string;
  organizationalTarget: string; // e.g. "urn:li:organization:12345"
  organizationDetails?: {
    id: string;
    localizedName: string;
    vanityName?: string;
    logoV2?: Record<string, unknown>;
  };
}

export interface LinkedInMediaUploadInitRequest {
  initializeUploadRequest: {
    owner: string; // e.g. "urn:li:person:..." or "urn:li:organization:..."
  };
}

export interface LinkedInMediaUploadInitResponse {
  value: {
    uploadUrlExpiresAt: number;
    uploadUrl: string;
    image?: string; // asset URN e.g. "urn:li:image:..."
    video?: string; // asset URN e.g. "urn:li:video:..."
    document?: string; // asset URN e.g. "urn:li:document:..."
  };
}

export type LinkedInPostDistributionTarget = {
  feedDistribution: "MAIN_FEED" | "NONE";
  targetEntities?: Array<Record<string, unknown>>;
};

export interface LinkedInCreatePostRequest {
  author: string; // e.g. "urn:li:person:..." or "urn:li:organization:..."
  commentary: string;
  visibility: "PUBLIC" | "CONNECTIONS" | "LOGGED_IN";
  distribution?: LinkedInPostDistributionTarget;
  lifecycleState: "PUBLISHED" | "DRAFT";
  isReshareDisabledByAuthor?: boolean;
  content?: {
    media?: {
      title?: string;
      id: string; // asset URN e.g. "urn:li:image:..." or "urn:li:document:..."
      altText?: string;
    };
    multiImage?: {
      images: Array<{
        id: string;
        altText?: string;
      }>;
    };
    article?: {
      source: string;
      title?: string;
      description?: string;
      thumbnail?: string;
    };
  };
}

export interface LinkedInPostResponse {
  id: string; // e.g. "urn:li:share:..." or "urn:li:ugcPost:..."
}

import {
  LinkedInMediaUploadInitResponse,
} from "./types";

const LINKEDIN_IMAGES_API = "https://api.linkedin.com/rest/images?action=initializeUpload";
const LINKEDIN_VIDEOS_API = "https://api.linkedin.com/rest/videos?action=initializeUpload";
const LINKEDIN_DOCUMENTS_API = "https://api.linkedin.com/rest/documents?action=initializeUpload";
const LINKEDIN_API_VERSION = "202604";

/**
 * Initializes a media upload session on LinkedIn (Image, Video, Document/PDF)
 */
export async function initializeMediaUpload(
  accessToken: string,
  ownerUrn: string,
  mediaType: "image" | "video" | "document"
): Promise<{ uploadUrl: string; assetUrn: string }> {
  let endpoint = LINKEDIN_IMAGES_API;
  let key = "image";

  if (mediaType === "video") {
    endpoint = LINKEDIN_VIDEOS_API;
    key = "video";
  } else if (mediaType === "document") {
    endpoint = LINKEDIN_DOCUMENTS_API;
    key = "document";
  }

  const payload = {
    initializeUploadRequest: {
      owner: ownerUrn,
    },
  };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "LinkedIn-Version": LINKEDIN_API_VERSION,
      "X-Restli-Protocol-Version": "2.0.0",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to initialize LinkedIn media upload: ${res.status} - ${errText}`);
  }

  const data: LinkedInMediaUploadInitResponse = await res.json();
  const uploadUrl = data.value.uploadUrl;
  const assetUrn = (data.value as any)[key] || data.value.image || data.value.video || data.value.document;

  return { uploadUrl, assetUrn };
}

/**
 * Uploads media binary buffer directly to LinkedIn's signed upload URL
 */
export async function uploadMediaBinary(
  uploadUrl: string,
  binaryBuffer: Buffer | ArrayBuffer | Blob,
  contentType: string
): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
    },
    body: binaryBuffer as any,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to upload media binary to LinkedIn: ${res.status} - ${errText}`);
  }
}

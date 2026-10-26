import { LinkedInCreatePostRequest, LinkedInPostResponse } from "./types";

const LINKEDIN_POSTS_API = "https://api.linkedin.com/rest/posts";
const LINKEDIN_API_VERSION = "202604";

export interface PublishPostParams {
  accessToken: string;
  authorUrn: string; // e.g. "urn:li:person:abc" or "urn:li:organization:123"
  commentary: string;
  mediaAssetUrns?: string[];
  mediaType?: "image" | "video" | "document";
  articleUrl?: string;
  articleTitle?: string;
  visibility?: "PUBLIC" | "CONNECTIONS" | "LOGGED_IN";
}

/**
 * Publishes organic text, image, multi-image, document (carousel), or video posts to LinkedIn
 */
export async function createLinkedInPost(params: PublishPostParams): Promise<LinkedInPostResponse> {
  const {
    accessToken,
    authorUrn,
    commentary,
    mediaAssetUrns = [],
    mediaType: _mediaType,
    articleUrl,
    articleTitle,
    visibility = "PUBLIC",
  } = params;

  const payload: LinkedInCreatePostRequest = {
    author: authorUrn,
    commentary: commentary,
    visibility: visibility,
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  // Attach media content if available
  if (mediaAssetUrns.length === 1) {
    payload.content = {
      media: {
        id: mediaAssetUrns[0],
        title: commentary.slice(0, 50) || "Post attachment",
      },
    };
  } else if (mediaAssetUrns.length > 1) {
    payload.content = {
      multiImage: {
        images: mediaAssetUrns.map((urn) => ({ id: urn })),
      },
    };
  } else if (articleUrl) {
    payload.content = {
      article: {
        source: articleUrl,
        title: articleTitle || "Article Link",
      },
    };
  }

  const res = await fetch(LINKEDIN_POSTS_API, {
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
    const errorText = await res.text();
    throw new Error(`LinkedIn post publication failed [${res.status}]: ${errorText}`);
  }

  // LinkedIn returns post URN in the 'x-restli-id' header or response body
  const postId = res.headers.get("x-restli-id") || res.headers.get("x-linkedin-id") || "";
  
  let responseData: any = {};
  try {
    responseData = await res.json();
  } catch {
    // Response might be 201 Created with empty body and header id
  }

  return {
    id: postId || responseData.id || "urn:li:share:published",
  };
}

/**
 * Deletes a published post directly from the author's LinkedIn profile or organization page
 */
export async function deleteLinkedInPost(params: {
  accessToken: string;
  postUrn: string;
}): Promise<{ success: boolean; message?: string }> {
  const { accessToken, postUrn } = params;

  if (!postUrn || !accessToken) {
    return { success: false, message: "Missing postUrn or accessToken" };
  }

  try {
    const encodedUrn = encodeURIComponent(postUrn);
    const deleteUrl = `${LINKEDIN_POSTS_API}/${encodedUrn}`;

    const res = await fetch(deleteUrl, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "LinkedIn-Version": LINKEDIN_API_VERSION,
        "X-Restli-Protocol-Version": "2.0.0",
      },
    });

    if (res.status === 204 || res.status === 200) {
      return { success: true };
    }

    if (res.status === 404) {
      // Post was already removed or does not exist on LinkedIn
      return { success: true, message: "Post was already removed on LinkedIn." };
    }

    // Try fallback v2 shares endpoint if URN starts with urn:li:share:
    if (postUrn.startsWith("urn:li:share:")) {
      const shareId = postUrn.replace("urn:li:share:", "");
      const v2Res = await fetch(`https://api.linkedin.com/v2/shares/${shareId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "X-Restli-Protocol-Version": "2.0.0",
        },
      });
      if (v2Res.status === 204 || v2Res.status === 200 || v2Res.status === 404) {
        return { success: true };
      }
    }

    const errText = await res.text();
    console.warn(`LinkedIn post deletion returned [${res.status}]:`, errText);
    return { success: false, message: `LinkedIn API error [${res.status}]: ${errText}` };
  } catch (err: any) {
    console.error("deleteLinkedInPost error:", err);
    return { success: false, message: err.message || "Failed to contact LinkedIn delete API" };
  }
}

export interface FetchedLinkedInPost {
  urn: string;
  commentary: string;
  createdAt: string;
  mediaType?: "image" | "video" | "document" | "article" | "none";
  mediaUrl?: string;
  mediaUrn?: string;
}

/**
 * Resolves a LinkedIn image/asset URN to its real public CDN download URL (media.licdn.com)
 */
export async function getLinkedInImageDownloadUrl(
  accessToken: string,
  imageUrn: string
): Promise<string | null> {
  if (!imageUrn) return null;

  if (imageUrn.startsWith("http://") || imageUrn.startsWith("https://")) {
    return imageUrn;
  }

  // 1. Try modern LinkedIn Images API (for urn:li:image:...)
  if (imageUrn.startsWith("urn:li:image:")) {
    try {
      const encodedUrn = encodeURIComponent(imageUrn);
      const res = await fetch(`${LINKEDIN_POSTS_API.replace("/posts", "/images")}/${encodedUrn}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "LinkedIn-Version": LINKEDIN_API_VERSION,
          "X-Restli-Protocol-Version": "2.0.0",
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.downloadUrl) return data.downloadUrl;
      }
    } catch (e) {
      console.warn("Could not resolve urn:li:image downloadUrl:", e);
    }
  }

  // 2. Try digitalmediaAssets API (for urn:li:digitalmediaAsset:...)
  if (imageUrn.startsWith("urn:li:digitalmediaAsset:")) {
    try {
      const assetId = imageUrn.replace("urn:li:digitalmediaAsset:", "");
      const res = await fetch(`https://api.linkedin.com/v2/digitalmediaAssets/${assetId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "X-Restli-Protocol-Version": "2.0.0",
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.downloadUrl) return data.downloadUrl;
        const artifacts = data.artifacts || [];
        if (artifacts.length > 0 && artifacts[0].fileIdentifyingUrlPath) {
          return artifacts[0].fileIdentifyingUrlPath;
        }
      }
    } catch (e) {
      console.warn("Could not resolve digitalmediaAsset downloadUrl:", e);
    }
  }

  return null;
}

/**
 * Fetches author's historical posts from LinkedIn (both Personal Profile and Organization Pages)
 * Resolves post wording, created timestamp, and image CDN URLs.
 */
export async function fetchLinkedInPosts(params: {
  accessToken: string;
  authorUrn: string;
  count?: number;
}): Promise<FetchedLinkedInPost[]> {
  const { accessToken, authorUrn, count = 50 } = params;
  const postsMap = new Map<string, FetchedLinkedInPost>();

  // 1. Primary: Try modern LinkedIn REST Posts API
  try {
    const encodedAuthor = encodeURIComponent(authorUrn);
    const url = `${LINKEDIN_POSTS_API}?author=${encodedAuthor}&q=author&count=${count}&sortBy=LAST_MODIFIED`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "LinkedIn-Version": LINKEDIN_API_VERSION,
        "X-Restli-Protocol-Version": "2.0.0",
      },
    });

    if (res.ok) {
      const data = await res.json();
      const elements = data.elements || [];

      for (const item of elements) {
        const urn = item.id || "";
        const commentary = item.commentary || item.text?.text || "";
        const createdMs = item.createdAt || item.created?.time || Date.now();
        const createdAt = new Date(createdMs).toISOString();

        let mediaType: FetchedLinkedInPost["mediaType"] = "none";
        let mediaUrn: string | undefined;

        if (item.content?.media?.id) {
          mediaType = "image";
          mediaUrn = item.content.media.id;
        } else if (item.content?.multiImage?.images?.length > 0) {
          mediaType = "image";
          mediaUrn = item.content.multiImage.images[0].id;
        } else if (item.content?.article) {
          mediaType = "article";
          mediaUrn = item.content.article.thumbnail || item.content.article.source;
        }

        let mediaUrl: string | undefined;
        if (mediaUrn) {
          mediaUrl = (await getLinkedInImageDownloadUrl(accessToken, mediaUrn)) || undefined;
        }

        if (commentary || urn) {
          postsMap.set(urn, {
            urn,
            commentary,
            createdAt,
            mediaType,
            mediaUrl,
            mediaUrn,
          });
        }
      }
    }
  } catch (err) {
    console.warn("Modern LinkedIn REST Posts API failed, falling back:", err);
  }

  // 2. Fallback / Augment with v2 UGC Posts API (contains native mobile/web uploads)
  try {
    const url = `https://api.linkedin.com/v2/ugcPosts?q=authors&authors=List(${encodeURIComponent(authorUrn)})&count=${count}&sortBy=LAST_MODIFIED`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Restli-Protocol-Version": "2.0.0",
      },
    });

    if (res.ok) {
      const data = await res.json();
      const elements = data.elements || [];

      for (const item of elements) {
        const urn = item.id || "";
        if (postsMap.has(urn)) continue;

        const shareContent = item.specificContent?.["com.linkedin.ugc.ShareContent"];
        const commentary = shareContent?.shareCommentary?.text || "";
        const createdMs = item.created?.time || Date.now();
        const createdAt = new Date(createdMs).toISOString();

        let mediaType: FetchedLinkedInPost["mediaType"] = "none";
        let mediaUrl: string | undefined;

        const mediaItem = shareContent?.media?.[0];
        if (mediaItem) {
          mediaType = "image";
          // Check for direct thumbnail URL
          mediaUrl = mediaItem.thumbnails?.[0]?.url;
          if (!mediaUrl && mediaItem.media) {
            mediaUrl = (await getLinkedInImageDownloadUrl(accessToken, mediaItem.media)) || undefined;
          }
        }

        if (commentary || urn) {
          postsMap.set(urn, {
            urn,
            commentary,
            createdAt,
            mediaType,
            mediaUrl,
            mediaUrn: mediaItem?.media,
          });
        }
      }
    }
  } catch (err) {
    console.warn("v2 ugcPosts fallback failed:", err);
  }

  // 3. Fallback / Augment with v2 Shares API (handles older shared links & media)
  try {
    const url = `https://api.linkedin.com/v2/shares?q=owners&owners=${encodeURIComponent(authorUrn)}&count=${count}&sortBy=LAST_MODIFIED`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-Restli-Protocol-Version": "2.0.0",
      },
    });

    if (res.ok) {
      const data = await res.json();
      const elements = data.elements || [];

      for (const item of elements) {
        const urn = item.id || item.activity || "";
        if (postsMap.has(urn)) continue;

        const commentary = item.text?.text || "";
        const createdMs = item.created?.time || Date.now();
        const createdAt = new Date(createdMs).toISOString();

        let mediaType: FetchedLinkedInPost["mediaType"] = "none";
        let mediaUrl: string | undefined;

        const entity = item.content?.contentEntities?.[0];
        if (entity) {
          mediaType = "image";
          mediaUrl = entity.thumbnails?.[0]?.resolvedUrl || entity.entityLocation;
        }

        if (commentary || urn) {
          postsMap.set(urn, {
            urn,
            commentary,
            createdAt,
            mediaType,
            mediaUrl,
          });
        }
      }
    }
  } catch (err) {
    console.warn("v2 Shares fallback failed:", err);
  }

  return Array.from(postsMap.values());
}

import dns from "dns/promises";
import net from "net";

/**
 * Checks if an IPv4 address belongs to private, loopback, link-local, or reserved ranges.
 */
export function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
    return true; // Treat malformed as unsafe
  }

  const [a, b, c] = parts;

  // 0.0.0.0/8 (Current network)
  if (a === 0) return true;

  // 10.0.0.0/8 (Private)
  if (a === 10) return true;

  // 127.0.0.0/8 (Loopback)
  if (a === 127) return true;

  // 169.254.0.0/16 (Link-local, AWS/GCP/Azure metadata 169.254.169.254)
  if (a === 169 && b === 254) return true;

  // 172.16.0.0/12 (Private 172.16.0.0 - 172.31.255.255)
  if (a === 172 && b >= 16 && b <= 31) return true;

  // 192.168.0.0/16 (Private)
  if (a === 192 && b === 168) return true;

  // 100.64.0.0/10 (Shared address space / Carrier-grade NAT)
  if (a === 100 && b >= 64 && b <= 127) return true;

  // 192.0.0.0/24 (IETF Protocol Assignments)
  if (a === 192 && b === 0 && c === 0) return true;

  // 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 (TEST-NET documentation)
  if (a === 192 && b === 0 && c === 2) return true;
  if (a === 198 && b === 51 && c === 100) return true;
  if (a === 203 && b === 0 && c === 113) return true;

  // 224.0.0.0/4 (Multicast 224.0.0.0 - 239.255.255.255)
  if (a >= 224 && a <= 239) return true;

  // 240.0.0.0/4 (Reserved for future use)
  if (a >= 240) return true;

  // Broadcast
  if (ip === "255.255.255.255") return true;

  return false;
}

/**
 * Checks if an IPv6 address belongs to loopback, unique-local, link-local, or IPv4-mapped private ranges.
 */
export function isPrivateIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase().trim();

  // ::1 (Loopback) or :: (Unspecified)
  if (normalized === "::1" || normalized === "::" || normalized === "0:0:0:0:0:0:0:1") {
    return true;
  }

  // IPv4-mapped IPv6 (::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (normalized.startsWith("::ffff:")) {
    const v4Part = normalized.replace("::ffff:", "");
    if (net.isIPv4(v4Part)) {
      return isPrivateIPv4(v4Part);
    }
    return true;
  }

  // fc00::/7 (Unique local address)
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) {
    return true;
  }

  // fe80::/10 (Link-local address)
  if (
    normalized.startsWith("fe8") ||
    normalized.startsWith("fe9") ||
    normalized.startsWith("fea") ||
    normalized.startsWith("feb")
  ) {
    return true;
  }

  return false;
}

/**
 * Validates whether an IP address is private, loopback, or reserved.
 */
export function isPrivateIP(ip: string): boolean {
  if (net.isIPv4(ip)) {
    return isPrivateIPv4(ip);
  }
  if (net.isIPv6(ip)) {
    return isPrivateIPv6(ip);
  }
  return true; // Unknown IP format is rejected
}

/**
 * Validates a target URL against SSRF vulnerabilities:
 * - Checks protocol is strictly http: or https:
 * - Resolves hostname via DNS and verifies all IP addresses are public
 */
export async function validateUrlForSSRF(targetUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(targetUrl);
  } catch {
    throw new Error("Invalid URL provided");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Forbidden protocol: "${parsed.protocol}". Only HTTP and HTTPS are permitted.`);
  }

  const hostname = parsed.hostname.toLowerCase().trim();
  if (!hostname) {
    throw new Error("URL must have a valid hostname");
  }

  // Check common local names
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Access to local or internal hostnames is prohibited.");
  }

  // If hostname is directly an IP literal
  if (net.isIP(hostname)) {
    if (isPrivateIP(hostname)) {
      throw new Error("Access to private, loopback, or metadata IP addresses is prohibited.");
    }
    return parsed;
  }

  // Resolve hostname via DNS lookup to inspect actual IP destinations
  try {
    const lookupResults = await dns.lookup(hostname, { all: true });
    if (!lookupResults || lookupResults.length === 0) {
      throw new Error(`Hostname "${hostname}" could not be resolved.`);
    }

    for (const record of lookupResults) {
      if (isPrivateIP(record.address)) {
        throw new Error(
          `Security restriction: Destination resolved to private/internal IP address (${record.address}).`
        );
      }
    }
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("Security restriction")) {
      throw err;
    }
    throw new Error(`DNS resolution failed for hostname "${hostname}".`);
  }

  return parsed;
}

export interface SafeFetchOptions {
  headers?: Record<string, string>;
  timeoutMs?: number;
  maxRedirects?: number;
  maxSizeBytes?: number;
}

/**
 * Executes a fetch with complete SSRF protection:
 * - Validates initial destination against private IP / metadata addresses
 * - Follows redirects manually, re-validating each hop against SSRF rules
 * - Limits response size to prevent memory exhaustion (DoS)
 * - Enforces request timeout
 */
export async function safeFetchWithSSRFProtection(
  targetUrl: string,
  options: SafeFetchOptions = {}
): Promise<{ text: string; status: number; headers: Headers; finalUrl: string }> {
  const {
    headers = {},
    timeoutMs = 8000,
    maxRedirects = 3,
    maxSizeBytes = 5 * 1024 * 1024, // 5MB limit
  } = options;

  let currentUrl = targetUrl;
  let redirectsCount = 0;

  while (redirectsCount <= maxRedirects) {
    const validatedUrl = await validateUrlForSSRF(currentUrl);

    const controller = new AbortController();
    const timeoutTimer = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await fetch(validatedUrl.toString(), {
        headers,
        redirect: "manual", // Intercept redirects for manual validation!
        signal: controller.signal,
      });
    } catch (fetchErr: unknown) {
      clearTimeout(timeoutTimer);
      if (fetchErr instanceof Error && fetchErr.name === "AbortError") {
        throw new Error(`Request timed out after ${timeoutMs}ms`);
      }
      throw fetchErr;
    }
    clearTimeout(timeoutTimer);

    // Handle Redirects (301, 302, 303, 307, 308)
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) {
        throw new Error(`Received redirect status ${response.status} with no Location header`);
      }

      const nextUrl = new URL(location, validatedUrl.toString()).href;
      currentUrl = nextUrl;
      redirectsCount++;
      continue;
    }

    if (!response.ok) {
      throw new Error(`Website request failed with HTTP ${response.status}`);
    }

    // Check Content-Length if available
    const contentLength = response.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > maxSizeBytes) {
      throw new Error(`Response size exceeds limit of ${maxSizeBytes} bytes`);
    }

    // Read response body with chunk size limit
    if (!response.body) {
      return {
        text: "",
        status: response.status,
        headers: response.headers,
        finalUrl: validatedUrl.toString(),
      };
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      if (value) {
        receivedBytes += value.length;
        if (receivedBytes > maxSizeBytes) {
          reader.cancel();
          throw new Error(`Response body exceeded maximum allowed size of ${maxSizeBytes} bytes`);
        }
        chunks.push(value);
      }
    }

    const totalBuffer = Buffer.concat(chunks);
    const text = totalBuffer.toString("utf-8");

    return {
      text,
      status: response.status,
      headers: response.headers,
      finalUrl: validatedUrl.toString(),
    };
  }

  throw new Error(`Exceeded maximum allowed redirects (${maxRedirects})`);
}

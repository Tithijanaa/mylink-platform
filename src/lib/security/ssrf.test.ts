import { describe, it, expect } from "vitest";
import { isPrivateIPv4, isPrivateIPv6, validateUrlForSSRF } from "./ssrf";

describe("SSRF Protection Utility", () => {
  describe("isPrivateIPv4", () => {
    it("identifies private 10.x.x.x addresses", () => {
      expect(isPrivateIPv4("10.0.0.1")).toBe(true);
      expect(isPrivateIPv4("10.255.255.255")).toBe(true);
    });

    it("identifies loopback 127.x.x.x addresses", () => {
      expect(isPrivateIPv4("127.0.0.1")).toBe(true);
      expect(isPrivateIPv4("127.1.2.3")).toBe(true);
    });

    it("identifies link-local metadata addresses (169.254.x.x)", () => {
      expect(isPrivateIPv4("169.254.169.254")).toBe(true);
      expect(isPrivateIPv4("169.254.1.1")).toBe(true);
    });

    it("identifies 172.16-31.x.x addresses", () => {
      expect(isPrivateIPv4("172.16.0.1")).toBe(true);
      expect(isPrivateIPv4("172.31.255.254")).toBe(true);
      expect(isPrivateIPv4("172.32.0.1")).toBe(false); // Public
    });

    it("identifies 192.168.x.x addresses", () => {
      expect(isPrivateIPv4("192.168.1.1")).toBe(true);
    });

    it("allows standard public IPv4 addresses", () => {
      expect(isPrivateIPv4("8.8.8.8")).toBe(false);
      expect(isPrivateIPv4("1.1.1.1")).toBe(false);
      expect(isPrivateIPv4("93.184.216.34")).toBe(false);
    });
  });

  describe("isPrivateIPv6", () => {
    it("identifies loopback ::1", () => {
      expect(isPrivateIPv6("::1")).toBe(true);
    });

    it("identifies IPv4-mapped loopback", () => {
      expect(isPrivateIPv6("::ffff:127.0.0.1")).toBe(true);
      expect(isPrivateIPv6("::ffff:169.254.169.254")).toBe(true);
    });

    it("identifies unique local (fc00::/7)", () => {
      expect(isPrivateIPv6("fc00::1")).toBe(true);
      expect(isPrivateIPv6("fd12:3456:789a::1")).toBe(true);
    });

    it("identifies link-local (fe80::/10)", () => {
      expect(isPrivateIPv6("fe80::1")).toBe(true);
    });
  });

  describe("validateUrlForSSRF", () => {
    it("rejects non-http/https protocols", async () => {
      await expect(validateUrlForSSRF("file:///etc/passwd")).rejects.toThrow(/Forbidden protocol/);
      await expect(validateUrlForSSRF("gopher://127.0.0.1:70/")).rejects.toThrow(/Forbidden protocol/);
      await expect(validateUrlForSSRF("ftp://example.com")).rejects.toThrow(/Forbidden protocol/);
    });

    it("rejects direct loopback and private IP literals", async () => {
      await expect(validateUrlForSSRF("http://127.0.0.1")).rejects.toThrow(/prohibited/);
      await expect(validateUrlForSSRF("http://169.254.169.254/latest/meta-data")).rejects.toThrow(/prohibited/);
      await expect(validateUrlForSSRF("http://10.0.0.1/admin")).rejects.toThrow(/prohibited/);
      await expect(validateUrlForSSRF("http://localhost:3000")).rejects.toThrow(/prohibited/);
    });

    it("allows valid public web URLs", async () => {
      const url = await validateUrlForSSRF("https://example.com");
      expect(url.hostname).toBe("example.com");
    });
  });
});

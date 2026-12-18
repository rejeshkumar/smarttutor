import "server-only";
import { X509Certificate } from "node:crypto";
import http from "node:http";
import https from "node:https";
import tls from "node:tls";

/**
 * Downloads a file over HTTPS from a server that sends an incomplete certificate chain.
 *
 * ncert.nic.in sends only its own certificate, not the intermediate CA that signed it. Browsers
 * fetch the missing intermediate themselves (from the "CA Issuers" address in the certificate);
 * Node doesn't, so a plain fetch fails with UNABLE_TO_GET_ISSUER_CERT_LOCALLY. We do what the
 * browser does: read the leaf certificate, download its issuer, and retry with that issuer added.
 * The chain is still fully verified against the normal root certificates.
 */
const CHAIN_ERRORS = new Set(["UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "UNABLE_TO_VERIFY_LEAF_SIGNATURE"]);
const issuerCache = new Map<string, string[]>();

export type Download = { status: number; contentLength: number; bytes: Uint8Array };

export async function downloadWithChain(url: string, timeoutMs: number, maxBytes: number): Promise<Download> {
  const host = new URL(url).hostname;
  const cached = issuerCache.get(host);
  try {
    return await get(url, timeoutMs, maxBytes, cached);
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (cached || !code || !CHAIN_ERRORS.has(code)) throw e;
    const issuers = await missingIssuers(host, timeoutMs);
    if (issuers.length === 0) throw e;
    issuerCache.set(host, issuers);
    return get(url, timeoutMs, maxBytes, issuers);
  }
}

function get(url: string, timeoutMs: number, maxBytes: number, extraCa?: string[], redirects = 2): Promise<Download> {
  return new Promise((resolve, reject) => {
    const request = https.get(
      url,
      {
        ca: extraCa ? [...tls.rootCertificates, ...extraCa] : undefined,
        headers: { "User-Agent": "SmartTutor textbook importer", Accept: "application/pdf" },
        timeout: timeoutMs,
      },
      (response) => {
        const status = response.statusCode ?? 0;
        const location = response.headers.location;
        if (status >= 300 && status < 400 && location && redirects > 0) {
          response.resume();
          const next = new URL(location, url);
          if (next.protocol !== "https:" || next.hostname !== new URL(url).hostname) {
            reject(new Error(`Redirected away from ${new URL(url).hostname}`));
            return;
          }
          get(next.toString(), timeoutMs, maxBytes, extraCa, redirects - 1).then(resolve, reject);
          return;
        }
        const contentLength = Number(response.headers["content-length"] ?? 0);
        if (contentLength > maxBytes) {
          response.destroy();
          resolve({ status, contentLength, bytes: new Uint8Array() });
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        response.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > maxBytes) {
            response.destroy();
            resolve({ status, contentLength: size, bytes: new Uint8Array() });
            return;
          }
          chunks.push(chunk);
        });
        response.on("end", () => resolve({ status, contentLength: size, bytes: new Uint8Array(Buffer.concat(chunks)) }));
        response.on("error", reject);
      },
    );
    request.on("timeout", () => request.destroy(Object.assign(new Error("timed out"), { name: "TimeoutError" })));
    request.on("error", reject);
  });
}

/** The leaf certificate the server presents, read without trusting it (only to find its issuer). */
function peerCertificate(host: string, timeoutMs: number): Promise<X509Certificate> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port: 443, servername: host, rejectUnauthorized: false, timeout: timeoutMs }, () => {
      const cert = socket.getPeerX509Certificate();
      socket.end();
      if (cert) resolve(cert);
      else reject(new Error("no certificate"));
    });
    socket.on("timeout", () => socket.destroy(new Error("timed out")));
    socket.on("error", reject);
  });
}

/** "CA Issuers - URI:http://…" from a certificate's Authority Information Access. */
export function caIssuersUrl(infoAccess: string | undefined): string | null {
  const m = infoAccess?.match(/CA Issuers - URI:(\S+)/);
  return m ? m[1] : null;
}

function fetchCertificate(url: string, timeoutMs: number): Promise<X509Certificate> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https:") ? https : http;
    const request = client.get(url, { timeout: timeoutMs }, (response) => {
      const chunks: Buffer[] = [];
      response.on("data", (c: Buffer) => chunks.push(c));
      response.on("end", () => {
        try {
          resolve(new X509Certificate(Buffer.concat(chunks)));
        } catch (e) {
          reject(e);
        }
      });
      response.on("error", reject);
    });
    request.on("timeout", () => request.destroy(new Error("timed out")));
    request.on("error", reject);
  });
}

/** Up to two intermediate certificates above the server's own, as PEM. */
async function missingIssuers(host: string, timeoutMs: number): Promise<string[]> {
  const found: string[] = [];
  let cert = await peerCertificate(host, timeoutMs);
  for (let i = 0; i < 2; i++) {
    const url = caIssuersUrl(cert.infoAccess);
    if (!url) break;
    const issuer = await fetchCertificate(url, timeoutMs);
    if (!cert.checkIssued(issuer)) break;
    found.push(issuer.toString());
    if (issuer.checkIssued(issuer)) break; // reached a self-signed root
    cert = issuer;
  }
  return found;
}

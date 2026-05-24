import { createHash, createHmac } from 'node:crypto';

const ALGORITHM = 'AWS4-HMAC-SHA256';
const UNSIGNED_PAYLOAD = 'UNSIGNED-PAYLOAD';

export interface PresignParams {
  /** HTTP method the presigned URL authorizes. Defaults to `PUT`. */
  method?: string;
  /**
   * S3-compatible endpoint origin used by default — both for the host folded
   * into the AWS SigV4 canonical request AND for the returned URL.
   * Example: `http://localhost:9000`.
   *
   * In split-network deployments (e.g. API container talking to MinIO via
   * `http://minio:9000` while the browser must reach it at
   * `http://localhost:9000`), set `publicEndpoint` so signing and the URL
   * agree on the browser-reachable host. See `publicEndpoint` below.
   */
  endpoint: string;
  /**
   * Optional browser-reachable endpoint that OVERRIDES `endpoint` for BOTH
   * the canonical host signed into the request AND the returned URL. This
   * single field guarantees the wire host and the signature host can never
   * diverge — the most common cause of MinIO/S3 `SignatureDoesNotMatch`
   * errors in Docker-style deployments.
   */
  publicEndpoint?: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Object path relative to the endpoint host, e.g. `/bucket/path/to/key`. */
  objectPath: string;
  /** Lifetime of the signed URL, in seconds. */
  expiresInSeconds: number;
  /** Current time — passed in to keep this function pure and deterministic. */
  now: Date;
  /** AWS service name. Defaults to `s3`. */
  service?: string;
  /**
   * Extra query parameters folded into the signed canonical query — e.g.
   * `response-content-disposition` for download URLs that should force a
   * browser save-as with the original file name. Values are RFC-3986 encoded.
   */
  extraQueryParams?: Record<string, string>;
}

/** RFC 3986 encoding — stricter than `encodeURIComponent` (also encodes `!*'()`). */
function rfc3986Encode(value: string): string {
  return encodeURIComponent(value).replace(
    /[!*'()]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function encodePath(path: string): string {
  return path
    .split('/')
    .map((segment) => rfc3986Encode(segment))
    .join('/');
}

function sha256Hex(data: string): string {
  return createHash('sha256').update(data, 'utf8').digest('hex');
}

function hmac(key: string | Buffer, data: string): Buffer {
  return createHmac('sha256', key).update(data, 'utf8').digest();
}

/** Formats a Date as an AWS `amz-date` basic timestamp (`YYYYMMDDTHHMMSSZ`). */
function amzTimestamp(now: Date): string {
  return now
    .toISOString()
    .replace(/\.\d{3}/, '')
    .replace(/[:-]/g, '');
}

/**
 * Generates an AWS Signature Version 4 presigned URL for an S3-compatible
 * object store (MinIO, Cloudflare R2, AWS S3). Pure and deterministic: with
 * `UNSIGNED-PAYLOAD` the caller may upload any body with the signed method.
 */
export function presignS3Url(params: PresignParams): string {
  const method = params.method ?? 'PUT';
  const service = params.service ?? 's3';

  // The wire endpoint — used for BOTH the host folded into the canonical
  // request AND the host of the returned URL. When `publicEndpoint` is
  // supplied it always wins, eliminating any chance of the signature host
  // and the URL host diverging (the classic Docker `SignatureDoesNotMatch`
  // footgun: API signs with `minio:9000` but hands the browser a URL
  // pointing at `localhost:9000`).
  const wireEndpoint = params.publicEndpoint ?? params.endpoint;
  const url = new URL(wireEndpoint);
  const host = url.host;
  const canonicalUri = encodePath(params.objectPath);

  const amzDate = amzTimestamp(params.now);
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${params.region}/${service}/aws4_request`;

  // Merge AWS auth params and caller-supplied extras into a single record.
  // The AWS auth keys MUST win on collision (we never let a caller override
  // `X-Amz-Signature`, etc.) so they're spread last.
  const queryParams: Record<string, string> = {
    ...(params.extraQueryParams ?? {}),
    'X-Amz-Algorithm': ALGORITHM,
    'X-Amz-Credential': `${params.accessKeyId}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(params.expiresInSeconds),
    'X-Amz-SignedHeaders': 'host',
  };

  // Per AWS SigV4: "Sort the parameter names by character code point in
  // ascending order." Encode both name and value FIRST, then sort the
  // resulting list by the encoded name using strict code-point comparison
  // (NOT `String.prototype.localeCompare`, which is locale-aware and
  // case-insensitive — it would sort `response-content-disposition` BEFORE
  // `X-Amz-Algorithm`, producing a canonical request MinIO/S3 won't
  // reconstruct, i.e. `SignatureDoesNotMatch`).
  const canonicalQuery = Object.entries(queryParams)
    .map(([key, value]) => [rfc3986Encode(key), rfc3986Encode(value)] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  const canonicalRequest = [
    method,
    canonicalUri,
    canonicalQuery,
    `host:${host}\n`,
    'host',
    UNSIGNED_PAYLOAD,
  ].join('\n');

  const stringToSign = [ALGORITHM, amzDate, credentialScope, sha256Hex(canonicalRequest)].join(
    '\n',
  );

  const kDate = hmac(`AWS4${params.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, params.region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  return `${url.protocol}//${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

import { createHash, createHmac } from 'node:crypto';

const ALGORITHM = 'AWS4-HMAC-SHA256';
const UNSIGNED_PAYLOAD = 'UNSIGNED-PAYLOAD';

export interface PresignParams {
  /** HTTP method the presigned URL authorizes. Defaults to `PUT`. */
  method?: string;
  /** S3-compatible endpoint origin, e.g. `http://localhost:9000`. */
  endpoint: string;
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
  const url = new URL(params.endpoint);
  const host = url.host;
  const canonicalUri = encodePath(params.objectPath);

  const amzDate = amzTimestamp(params.now);
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${params.region}/${service}/aws4_request`;

  const queryParams: Record<string, string> = {
    'X-Amz-Algorithm': ALGORITHM,
    'X-Amz-Credential': `${params.accessKeyId}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(params.expiresInSeconds),
    'X-Amz-SignedHeaders': 'host',
  };
  const canonicalQuery = Object.entries(queryParams)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, value]) => `${rfc3986Encode(key)}=${rfc3986Encode(value)}`)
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

import { randomBytes } from 'node:crypto';

import { CreateBucketCommand, HeadBucketCommand, S3Client } from '@aws-sdk/client-s3';
import { storage } from '@clinic/utils';
import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Presigned upload URLs are short-lived — the client must upload promptly. */
const UPLOAD_URL_TTL_SECONDS = 900;

/** Presigned download URLs only need to survive the click → browser fetch chain. */
const DOWNLOAD_URL_TTL_SECONDS = 300;

/**
 * Presigned VIEW URLs (M6.1 — PHI viewer) are deliberately the tightest TTL
 * in the codebase: 60 s is the smallest window that survives a slow first
 * byte while still being too short to be useful if intercepted. Distinct
 * from the download TTL — different threat model, different number.
 */
const VIEW_URL_TTL_SECONDS = 60;

/**
 * Errors thrown by the S3 SDK when the bucket is already there. Catching
 * these makes the bootstrap idempotent against concurrent boots and against
 * a bucket created out-of-band (e.g. by `mc mb`).
 */
const ALREADY_EXISTS_ERRORS = new Set(['BucketAlreadyOwnedByYou', 'BucketAlreadyExists']);

/**
 * Issues presigned PUT/GET URLs for the S3-compatible object store (MinIO in
 * dev, Cloudflare R2 in prod). The actual signing is delegated to the pure
 * `presignS3Url` utility; this service only supplies configuration AND, on
 * boot, ensures the configured bucket exists so a fresh `docker compose up`
 * needs no manual `mc mb`/MinIO Console step.
 *
 * Two endpoints are tracked:
 *
 * - **internalEndpoint** (`STORAGE_ENDPOINT`) — how the API container itself
 *   reaches storage. In Docker this is typically `http://minio:9000`. This
 *   is the endpoint the AWS SDK uses for the bootstrap calls.
 * - **publicEndpoint** (`STORAGE_PUBLIC_ENDPOINT`, defaults to
 *   `internalEndpoint`) — the host the **browser** must use. When the two
 *   differ, `presignS3Url` is given both and the public host wins for BOTH
 *   the signed canonical request AND the returned URL.
 */
@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);

  private readonly internalEndpoint: string;
  private readonly publicEndpoint: string;
  private readonly region: string;
  private readonly bucket: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;

  constructor(config: ConfigService) {
    this.internalEndpoint = config.getOrThrow<string>('STORAGE_ENDPOINT');
    this.publicEndpoint = config.get<string>('STORAGE_PUBLIC_ENDPOINT') ?? this.internalEndpoint;
    this.region = config.getOrThrow<string>('STORAGE_REGION');
    this.bucket = config.getOrThrow<string>('STORAGE_BUCKET');
    this.accessKeyId = config.getOrThrow<string>('STORAGE_ACCESS_KEY');
    this.secretAccessKey = config.getOrThrow<string>('STORAGE_SECRET_KEY');
  }

  /**
   * On app boot, verify the bucket exists; create it if not. Best-effort:
   * any connection or permission failure is logged but does NOT crash the
   * API — presigned URLs are still useful to existing buckets, and tests
   * that don't spin up MinIO would otherwise fail to boot the module.
   */
  async onModuleInit(): Promise<void> {
    const client = new S3Client({
      endpoint: this.internalEndpoint,
      region: this.region,
      credentials: {
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
      },
      forcePathStyle: true, // MinIO + R2 expect path-style (vs virtual-hosted)
    });

    try {
      await client.send(new HeadBucketCommand({ Bucket: this.bucket }));
      this.logger.log(`Storage bucket '${this.bucket}' already exists.`);
      return;
    } catch (err) {
      // Anything other than a 404 means the bucket might be there but we
      // couldn't reach storage at all — log and don't try to create.
      const name = (err as Error & { name?: string }).name;
      const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
      if (name !== 'NotFound' && name !== 'NoSuchBucket' && status !== 404) {
        this.logger.warn(
          `Could not verify storage bucket '${this.bucket}': ${(err as Error).message}`,
        );
        return;
      }
    }

    try {
      await client.send(new CreateBucketCommand({ Bucket: this.bucket }));
      this.logger.log(`Created storage bucket '${this.bucket}'.`);
    } catch (err) {
      const name = (err as Error & { name?: string }).name ?? '';
      if (ALREADY_EXISTS_ERRORS.has(name)) {
        // Lost a race with another API instance / manual creation — fine.
        this.logger.log(`Storage bucket '${this.bucket}' was created concurrently.`);
        return;
      }
      this.logger.warn(
        `Failed to create storage bucket '${this.bucket}': ${(err as Error).message}`,
      );
    }
  }

  /** Builds a collision-resistant, traversal-safe object key for a patient file. */
  buildStorageKey(patientId: string, fileName: string): string {
    const unique = randomBytes(8).toString('hex');
    return `patients/${patientId}/${unique}-${storage.sanitizeFileName(fileName)}`;
  }

  /** Returns a presigned PUT URL the browser can upload the file bytes to. */
  createUploadUrl(storageKey: string): string {
    return storage.presignS3Url({
      method: 'PUT',
      endpoint: this.internalEndpoint,
      publicEndpoint: this.publicEndpoint,
      region: this.region,
      accessKeyId: this.accessKeyId,
      secretAccessKey: this.secretAccessKey,
      objectPath: `/${this.bucket}/${storageKey}`,
      expiresInSeconds: UPLOAD_URL_TTL_SECONDS,
      now: new Date(),
    });
  }

  /**
   * Returns a presigned GET URL that downloads the object with a friendly,
   * original-filename save-as. `response-content-disposition` is folded into
   * the signed canonical query so the storage server enforces the header.
   */
  createDownloadUrl(storageKey: string, fileName: string): string {
    const safeName = storage.sanitizeFileName(fileName);
    return storage.presignS3Url({
      method: 'GET',
      endpoint: this.internalEndpoint,
      publicEndpoint: this.publicEndpoint,
      region: this.region,
      accessKeyId: this.accessKeyId,
      secretAccessKey: this.secretAccessKey,
      objectPath: `/${this.bucket}/${storageKey}`,
      expiresInSeconds: DOWNLOAD_URL_TTL_SECONDS,
      now: new Date(),
      extraQueryParams: {
        'response-content-disposition': `attachment; filename="${safeName}"`,
      },
    });
  }

  /**
   * Returns a presigned GET URL for the M6.1 PHI inline-view flow.
   *
   * Differences from `createDownloadUrl`:
   *
   * - TTL is 60 s (vs 300 s) — the URL is fetched into a Blob immediately by
   *   the modal and never needs to outlive that single request.
   * - NO `response-content-disposition` query parameter — the storage server
   *   serves the object with its native MIME type so the browser renders the
   *   bytes inline rather than triggering a save dialog.
   *
   * The web client must consume this URL via `fetch()` and pipe the body into
   * `URL.createObjectURL(blob)` — never assign it to `window.location` or an
   * `<a href>`, which would leak the URL into browser history.
   */
  createViewUrl(storageKey: string): string {
    return storage.presignS3Url({
      method: 'GET',
      endpoint: this.internalEndpoint,
      publicEndpoint: this.publicEndpoint,
      region: this.region,
      accessKeyId: this.accessKeyId,
      secretAccessKey: this.secretAccessKey,
      objectPath: `/${this.bucket}/${storageKey}`,
      expiresInSeconds: VIEW_URL_TTL_SECONDS,
      now: new Date(),
    });
  }
}

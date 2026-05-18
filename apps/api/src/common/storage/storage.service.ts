import { randomBytes } from 'node:crypto';

import { storage } from '@clinic/utils';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Presigned upload URLs are short-lived — the client must upload promptly. */
const UPLOAD_URL_TTL_SECONDS = 900;

/**
 * Issues presigned PUT URLs for the S3-compatible object store (MinIO in dev,
 * Cloudflare R2 in prod). The actual signing is delegated to the pure
 * `presignS3Url` utility; this service only supplies configuration.
 */
@Injectable()
export class StorageService {
  private readonly endpoint: string;
  private readonly region: string;
  private readonly bucket: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;

  constructor(config: ConfigService) {
    this.endpoint = config.getOrThrow<string>('STORAGE_ENDPOINT');
    this.region = config.getOrThrow<string>('STORAGE_REGION');
    this.bucket = config.getOrThrow<string>('STORAGE_BUCKET');
    this.accessKeyId = config.getOrThrow<string>('STORAGE_ACCESS_KEY');
    this.secretAccessKey = config.getOrThrow<string>('STORAGE_SECRET_KEY');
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
      endpoint: this.endpoint,
      region: this.region,
      accessKeyId: this.accessKeyId,
      secretAccessKey: this.secretAccessKey,
      objectPath: `/${this.bucket}/${storageKey}`,
      expiresInSeconds: UPLOAD_URL_TTL_SECONDS,
      now: new Date(),
    });
  }
}

import { presignS3Url } from './presignS3Url';

describe('presignS3Url', () => {
  it('matches the canonical AWS SigV4 presigned-URL example', () => {
    // From AWS docs: "Authenticating Requests: Using Query Parameters
    // (AWS Signature Version 4)" — the documented known-answer test vector.
    const url = presignS3Url({
      method: 'GET',
      endpoint: 'https://examplebucket.s3.amazonaws.com',
      objectPath: '/test.txt',
      region: 'us-east-1',
      service: 's3',
      accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
      secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      expiresInSeconds: 86400,
      now: new Date('2013-05-24T00:00:00.000Z'),
    });

    expect(url).toContain(
      'X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404',
    );
    expect(url).toContain('X-Amz-Credential=AKIAIOSFODNN7EXAMPLE%2F20130524%2Fus-east-1%2Fs3');
    expect(url).toContain('X-Amz-Date=20130524T000000Z');
    expect(url).toContain('X-Amz-Expires=86400');
  });

  it('presigns a path-style PUT for a MinIO-style endpoint with a port', () => {
    const url = presignS3Url({
      endpoint: 'http://localhost:9000',
      objectPath: '/clinic-attachments/patients/abc/scan.pdf',
      region: 'us-east-1',
      accessKeyId: 'minioadmin',
      secretAccessKey: 'minioadmin',
      expiresInSeconds: 900,
      now: new Date('2026-05-18T10:00:00.000Z'),
    });

    expect(url.startsWith('http://localhost:9000/clinic-attachments/patients/abc/scan.pdf?')).toBe(
      true,
    );
    expect(url).toContain('X-Amz-Algorithm=AWS4-HMAC-SHA256');
    expect(url).toContain('X-Amz-SignedHeaders=host');
    expect(url).toMatch(/X-Amz-Signature=[0-9a-f]{64}$/);
  });

  it('is deterministic for identical inputs and changes when the time changes', () => {
    const base = {
      endpoint: 'http://localhost:9000',
      objectPath: '/bucket/key.png',
      region: 'us-east-1',
      accessKeyId: 'minioadmin',
      secretAccessKey: 'minioadmin',
      expiresInSeconds: 600,
    };
    const a = presignS3Url({ ...base, now: new Date('2026-05-18T10:00:00.000Z') });
    const b = presignS3Url({ ...base, now: new Date('2026-05-18T10:00:00.000Z') });
    const c = presignS3Url({ ...base, now: new Date('2026-05-18T11:00:00.000Z') });

    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});

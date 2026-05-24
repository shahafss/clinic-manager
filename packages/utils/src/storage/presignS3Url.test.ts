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

  it('folds extraQueryParams into the signed canonical query (e.g. response-content-disposition)', () => {
    const url = presignS3Url({
      method: 'GET',
      endpoint: 'http://localhost:9000',
      objectPath: '/clinic-attachments/patients/abc/scan.pdf',
      region: 'us-east-1',
      accessKeyId: 'minioadmin',
      secretAccessKey: 'minioadmin',
      expiresInSeconds: 300,
      now: new Date('2026-05-25T09:00:00.000Z'),
      extraQueryParams: {
        'response-content-disposition': 'attachment; filename="Scan Result.pdf"',
      },
    });

    expect(url).toContain(
      'response-content-disposition=attachment%3B%20filename%3D%22Scan%20Result.pdf%22',
    );
    expect(url).toMatch(/X-Amz-Signature=[0-9a-f]{64}$/);
  });

  describe('canonical query sorting (AWS SigV4 strict code-point order)', () => {
    function queryKeysOf(url: string): string[] {
      const queryWithoutSignature = url.split('?')[1]!.split('&X-Amz-Signature=')[0]!;
      return queryWithoutSignature.split('&').map((pair) => pair.split('=')[0]!);
    }

    const baseInputs = {
      method: 'GET' as const,
      endpoint: 'http://localhost:9000',
      objectPath: '/bucket/key.pdf',
      region: 'us-east-1',
      accessKeyId: 'minioadmin',
      secretAccessKey: 'minioadmin',
      expiresInSeconds: 300,
      now: new Date('2026-05-25T10:00:00.000Z'),
    };

    it('orders X-Amz-* (uppercase) BEFORE response-content-disposition (lowercase) by code point', () => {
      const url = presignS3Url({
        ...baseInputs,
        extraQueryParams: {
          'response-content-disposition': 'attachment; filename="x.pdf"',
        },
      });

      const keys = queryKeysOf(url);
      const xIdx = keys.indexOf('X-Amz-Algorithm');
      const rIdx = keys.indexOf('response-content-disposition');

      expect(xIdx).toBeGreaterThan(-1);
      expect(rIdx).toBeGreaterThan(-1);
      // X (0x58) < r (0x72) in code-point order — uppercase wins.
      // This is the exact regression locale-aware sorting introduced:
      // `localeCompare` would put `response-content-disposition` first.
      expect(xIdx).toBeLessThan(rIdx);
    });

    it('produces a canonical query that is byte-equal to a code-point sort of its own keys', () => {
      const url = presignS3Url({
        ...baseInputs,
        extraQueryParams: {
          'response-content-disposition': 'attachment; filename="z.pdf"',
          'response-content-type': 'application/pdf',
        },
      });

      const keys = queryKeysOf(url);
      // String#sort with no comparator uses code-point (UTF-16) order, which
      // matches AWS's required ordering for ASCII parameter names.
      const expected = [...keys].sort();
      expect(keys).toEqual(expected);
    });

    it('keeps `X-Amz-Signature` as the LAST query parameter in the returned URL', () => {
      const url = presignS3Url({
        ...baseInputs,
        extraQueryParams: { 'response-content-disposition': 'attachment; filename="z.pdf"' },
      });
      expect(url).toMatch(/&X-Amz-Signature=[0-9a-f]{64}$/);
    });
  });

  it('produces different signatures when extraQueryParams change', () => {
    const base = {
      method: 'GET',
      endpoint: 'http://localhost:9000',
      objectPath: '/bucket/key.pdf',
      region: 'us-east-1',
      accessKeyId: 'minioadmin',
      secretAccessKey: 'minioadmin',
      expiresInSeconds: 300,
      now: new Date('2026-05-25T09:00:00.000Z'),
    };
    const a = presignS3Url({
      ...base,
      extraQueryParams: { 'response-content-disposition': 'attachment; filename="a.pdf"' },
    });
    const b = presignS3Url({
      ...base,
      extraQueryParams: { 'response-content-disposition': 'attachment; filename="b.pdf"' },
    });

    expect(a).not.toBe(b);
  });

  describe('publicEndpoint override (Docker / split-network)', () => {
    const baseInputs = {
      method: 'GET' as const,
      objectPath: '/clinic-attachments/patients/abc/scan.pdf',
      region: 'us-east-1',
      accessKeyId: 'minioadmin',
      secretAccessKey: 'minioadmin',
      expiresInSeconds: 300,
      now: new Date('2026-05-25T10:00:00.000Z'),
    };

    it('uses publicEndpoint for both the URL host AND the signed canonical host', () => {
      const url = presignS3Url({
        ...baseInputs,
        endpoint: 'http://minio:9000',
        publicEndpoint: 'http://localhost:9000',
      });

      // URL host is the browser-reachable one
      expect(
        url.startsWith('http://localhost:9000/clinic-attachments/patients/abc/scan.pdf?'),
      ).toBe(true);
      expect(url).not.toContain('minio:9000');

      // …AND the signature matches what you'd get signing only against the
      // public endpoint. This is the property that protects against MinIO's
      // `SignatureDoesNotMatch`: byte-equality proves the canonical request
      // host was `localhost:9000`, not `minio:9000`.
      const publicOnly = presignS3Url({
        ...baseInputs,
        endpoint: 'http://localhost:9000',
      });
      expect(url).toBe(publicOnly);
    });

    it('falls back to endpoint when publicEndpoint is omitted (back-compat)', () => {
      const url = presignS3Url({
        ...baseInputs,
        endpoint: 'http://localhost:9000',
      });
      expect(url.startsWith('http://localhost:9000/')).toBe(true);
    });

    it('publicEndpoint with a different port is honoured for signing AND URL', () => {
      const url = presignS3Url({
        ...baseInputs,
        endpoint: 'http://minio:9000',
        publicEndpoint: 'http://localhost:9090',
      });
      expect(url.startsWith('http://localhost:9090/')).toBe(true);

      const publicOnly = presignS3Url({
        ...baseInputs,
        endpoint: 'http://localhost:9090',
      });
      expect(url).toBe(publicOnly);
    });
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

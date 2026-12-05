import { pickAllowedHeaders, scrubErrorReportRequest, scrubUrlData } from './scrubErrorReport';

describe('pickAllowedHeaders', () => {
  it('keeps only user-agent, content-type and accept-language', () => {
    expect(
      pickAllowedHeaders({
        'user-agent': 'curl/8.0',
        'content-type': 'application/json',
        'accept-language': 'he-IL',
        authorization: 'Bearer secret',
        cookie: 'refresh_token=secret',
        referer: 'https://app.example.com/patients?q=Dana',
        'x-forwarded-for': '203.0.113.7',
      }),
    ).toEqual({
      'user-agent': 'curl/8.0',
      'content-type': 'application/json',
      'accept-language': 'he-IL',
    });
  });

  it('matches header names case-insensitively and keeps their original case', () => {
    expect(
      pickAllowedHeaders({ 'User-Agent': 'curl/8.0', Authorization: 'Bearer secret' }),
    ).toEqual({ 'User-Agent': 'curl/8.0' });
  });

  it('returns an empty object when no header is allowed', () => {
    expect(pickAllowedHeaders({ cookie: 'a=b' })).toEqual({});
  });

  it('does not change its input', () => {
    const headers = { 'user-agent': 'curl/8.0', cookie: 'a=b' };
    pickAllowedHeaders(headers);
    expect(headers).toEqual({ 'user-agent': 'curl/8.0', cookie: 'a=b' });
  });
});

describe('scrubErrorReportRequest', () => {
  it('strips the query string from the URL and keeps the method', () => {
    expect(
      scrubErrorReportRequest({
        url: 'https://api.example.com/patients?q=Dana%20Cohen&token=abc',
        method: 'GET',
      }),
    ).toEqual({ url: 'https://api.example.com/patients', method: 'GET' });
  });

  it('keeps only allow-listed headers', () => {
    expect(
      scrubErrorReportRequest({
        headers: { 'user-agent': 'curl/8.0', authorization: 'Bearer secret' },
      }),
    ).toEqual({ headers: { 'user-agent': 'curl/8.0' } });
  });

  it('drops fields that are not allow-listed, such as body, cookies and query string', () => {
    const request = {
      url: '/patients',
      data: { firstName: 'Dana' },
      cookies: { refresh_token: 'secret' },
      query_string: 'q=Dana',
      env: { REMOTE_ADDR: '203.0.113.7' },
    };
    expect(scrubErrorReportRequest(request)).toEqual({ url: '/patients' });
  });

  it('leaves out fields the request does not have', () => {
    expect(scrubErrorReportRequest({})).toEqual({});
  });

  it('does not change its input', () => {
    const request = { url: '/patients?q=Dana', headers: { cookie: 'a=b' } };
    scrubErrorReportRequest(request);
    expect(request).toEqual({ url: '/patients?q=Dana', headers: { cookie: 'a=b' } });
  });
});

describe('scrubUrlData', () => {
  it('strips query strings from breadcrumb URL keys', () => {
    expect(
      scrubUrlData({
        url: 'https://bucket.s3.amazonaws.com/file.pdf?X-Amz-Signature=abc',
        from: '/patients?q=Dana',
        to: '/reset-password?token=abc#top',
        method: 'GET',
        status_code: 200,
      }),
    ).toEqual({
      url: 'https://bucket.s3.amazonaws.com/file.pdf',
      from: '/patients',
      to: '/reset-password',
      method: 'GET',
      status_code: 200,
    });
  });

  it('strips query strings from OpenTelemetry URL attributes', () => {
    expect(
      scrubUrlData({
        'url.full': 'http://localhost:4000/patients?q=Dana',
        'http.url': 'http://localhost:4000/patients?q=Dana',
        'http.target': '/patients?q=Dana',
        'http.route': '/patients',
      }),
    ).toEqual({
      'url.full': 'http://localhost:4000/patients',
      'http.url': 'http://localhost:4000/patients',
      'http.target': '/patients',
      'http.route': '/patients',
    });
  });

  it('drops keys that hold only a query string or fragment', () => {
    expect(
      scrubUrlData({
        url: '/patients',
        'http.query': '?q=Dana',
        'http.fragment': '#top',
        'url.query': 'q=Dana',
        'url.fragment': 'top',
      }),
    ).toEqual({ url: '/patients' });
  });

  it('leaves non-string values under URL keys unchanged', () => {
    expect(scrubUrlData({ url: 42 })).toEqual({ url: 42 });
  });

  it('does not change its input', () => {
    const data = { url: '/patients?q=Dana', 'http.query': '?q=Dana' };
    scrubUrlData(data);
    expect(data).toEqual({ url: '/patients?q=Dana', 'http.query': '?q=Dana' });
  });
});

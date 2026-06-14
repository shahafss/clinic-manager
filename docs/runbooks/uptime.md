# Runbook: Uptime Monitoring

## Overview

ClinicManager uses external uptime monitoring to alert on service degradation before users report it. Two endpoints are monitored:

1. **API health check** — `GET https://api.yourclinic.app/health` (Railway)
2. **Marketing homepage** — `GET https://yourclinic.app/` (Vercel)

## Health endpoint

The API exposes `GET /health` returning `{ status: "ok" }` (HTTP 200). This endpoint is `@Public()` (no authentication required) and is located at [`apps/api/src/health/health.controller.ts`](../../apps/api/src/health/health.controller.ts). It confirms the NestJS process is alive and the database connection is reachable.

## Setting up UptimeRobot (free tier)

1. Sign up at [uptimerobot.com](https://uptimerobot.com)
2. Add two monitors:
   - **Type**: HTTP(s)
   - **URL**: `https://api.yourclinic.app/health`
   - **Interval**: every 5 minutes
   - **Alert contacts**: engineering email + Slack webhook
3. Repeat for `https://yourclinic.app/`

## Setting up Better Stack (alternative, free tier)

1. Sign up at [betterstack.com/better-uptime](https://betterstack.com/better-uptime)
2. Create a monitor for each URL above
3. Configure a Slack or email escalation policy

## Alert routing

- **P1 (API down > 2 min)** → email + Slack `#alerts`
- **P2 (Marketing down > 5 min)** → email only

## Expected response for `/health`

```json
{ "status": "ok" }
```

Status `200`. Any other status code or a timeout > 10 s is treated as an outage.

## Incident playbook

1. Check Railway deploy logs for the latest API deploy
2. Check `pnpm --filter api logs` (or Railway dashboard) for `bootstrap` error
3. Check Sentry for any unhandled exceptions at deploy time
4. If DB unreachable: check Neon dashboard for connection limits and scale if needed
5. Roll back by redeploying the previous Railway release from the dashboard

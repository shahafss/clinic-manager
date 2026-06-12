# Runbook: Security Hardening & Supply-Chain Monitoring

## GitHub Secret Scanning & Push Protection

Enable via **repository Settings → Security → Code security and analysis**:

1. **Secret scanning** — automatically scans all pushed commits for known secret patterns (API keys, tokens, connection strings). GitHub notifies the repository owner on detection.
2. **Push protection** — blocks pushes that contain detected secrets before they land on any branch. Enable both the organization and repository toggle.

These are toggle-only — no code changes required.

## Dependabot

Dependabot is configured via [`.github/dependabot.yml`](../../.github/dependabot.yml):
- **npm** packages: weekly grouped updates (Monday), separated into `dependencies` and `dev-dependencies` groups to keep PRs reviewable.
- **GitHub Actions**: weekly updates for workflow action pinning.

PRs land on `main` and must pass CI before merging.

## Supply-chain audit in CI

The `security-audit` CI job runs `pnpm audit --prod --audit-level=high` on every push. The step is currently `continue-on-error: true` (non-blocking) to avoid blocking deploys on pre-existing findings.

**Action required (009-D exit criterion):** resolve any high-severity findings reported by `pnpm audit --prod --audit-level=high`, then remove `continue-on-error: true` from `.github/workflows/ci.yml` to make the gate blocking.

## Reviewing audit findings

```bash
# Full report
pnpm audit --prod

# High/critical only
pnpm audit --prod --audit-level=high

# JSON for tooling
pnpm audit --prod --json
```

Investigate each finding:
- If a fix exists (`pnpm audit fix`): apply it, run tests, open a PR.
- If no fix and it's in a transitive dep: open an issue and pin the dep to the last safe version.
- If it's a false positive (CVE not exploitable in our usage): document why in `docs/security-exceptions.md`.

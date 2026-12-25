# ZuriFlix MAX 7.0 — production-oriented platform upgrade

MAX 7.0 uses the supplied **MAX 6.0.1 Background Player Upgrade** as its baseline. Existing Flask catalogue, accounts, profiles and Kids mode, watchlist, continue-watching, comments, Creator Studio, watch parties, TV web app, YouTube embeds, Cloudflare Stream upload/HLS, M-PESA Daraja, Stripe subscriptions, email flows, persistent in-tab music dock and full-page players are retained.

This is a deployable application foundation, not a claim that ZuriFlix now owns a film/music catalogue, runs a DRM license service, has signed multi-CDN contracts, has an ad-network account, automatically pays royalties, or has native app-store certification.

## MAX 7.0 additions

- **DRM client integration seam:** per-title Widevine, FairPlay or PlayReady marking, license-server URL configuration and a Shaka Player startup path for compatible externally packaged encrypted streams. ZuriFlix does not encrypt media, generate content keys, issue licenses, provision devices or run a license server. FairPlay also requires provider-specific certificates and Safari/iOS validation. An administrator must explicitly mark each already-encrypted title in Admin. The external DRM provider, packaging/key-management workflow and content-rights contracts are mandatory.
- **Multi-CDN source registry and player failover:** admin can register alternate HTTPS origins for a rights-confirmed media asset; the player cycles to another configured origin after a fatal playback error. `flask --app app probe-cdns` checks origins and records health. Run this command from a scheduled worker. CDN CORS, signed URLs, cache policy, origin replication, provider contracts and real-world failover tests remain operator tasks. A second CDN account is not provisioned by this app.
- **Music library:** authenticated users can create persistent playlists, add catalogue music, and retrieve a queue of playable rights-confirmed first-party audio streams. Existing persistent in-tab player and Media Session controls remain. Browser/OS background restrictions still apply; cross-device sync, gapless playback and native background service are not claimed.
- **Android / Android TV project foundation:** Kotlin WebView wrapper, HTTPS host restriction, launcher and Leanback entry points, Gradle project. It is a starter wrapper, not a full native player, DRM client, store-ready signed APK or certified Android TV application. It needs Android Studio, SDK 35, JDK 17, a real service URL, signing key, device testing and store review.
- **Creator payout ledger:** admin can queue payouts and reconcile them using an external transfer receipt. It does not calculate royalties from rights contracts, subscription/ad attribution or play counts and does not send money automatically. Use signed creator agreements, audited statements and a contracted payout provider.
- **Advertising manager:** admin can create disclosed sponsorship cards and activate/pause them. This is not Google Ad Manager/AdMob/other ad-network integration; there is no targeting, ad auction, impression/click billing, consent framework or advertiser settlement.
- **Global subscription price map:** country/currency/plan/provider price registry. Stripe checkout uses a matching configured Stripe Price ID when available, with the existing environment price fallback. Kenya M-PESA remains Kenya-only and can use the configured KES price map. Local tax, consumer-law, supported-country checks, currency settlement and provider products/webhooks must be configured and tested separately.
- **Operations/security:** live and database readiness endpoints, bearer-token protected basic Prometheus text metrics, security audit event table, additional response headers/HSTS when secure cookies are enabled, CDN probe CLI, SQLite/PostgreSQL backup CLI, optional encrypted-at-rest S3 backup upload, integration configuration report, pytest starter tests and GitHub Actions CI workflow.

## Important integration status

| Capability | Included in this ZIP | External dependency still required |
|---|---|---|
| Widevine / FairPlay / PlayReady | License URL configuration, DRM-aware player startup path | DRM vendor contract, license server, encryption/key management, certificates, packaging, device tests |
| Multi-CDN | Origin registry, player failover logic, probe command | At least two CDN accounts/origins, replicated media, CORS/signed URL configuration, scheduled probes |
| Licensed content | Rights confirmation fields and delivery gates | Actual distribution rights, territory/window/music publishing/master rights, contracts and licensed assets |
| Music | Persistent in-tab player and database playlists | Licensed audio streams, artwork/metadata rights; native background playback requires native app work |
| Android / Android TV | Kotlin WebView app starter | Android Studio/JDK/SDK, production domain, signing key, app store review and full device QA |
| Creator royalties | Payout queue and receipt reconciliation | Royalty agreements, revenue attribution/audit, payment provider/bank integration and funding |
| Advertising | Sponsored placement management | Ad network or advertiser contracts, privacy/consent compliance, tracking/billing integration |
| Global subscriptions | Price registry and Stripe price lookup | Stripe products/prices/webhooks in each currency, tax handling, payment method availability; Daraja for Kenya |
| Backups | Local DB backup and optional S3 upload | Persistent storage, AWS/S3 credentials and bucket policy; scheduled backup and restore drills |
| Monitoring | Health endpoints and process-local metrics | External uptime/metrics/logging service; shared metrics backend for multi-worker deployments |

## Render deployment

1. **Back up the current production database before replacing files.** Keep the backup outside the Render web service filesystem.
2. Extract the ZIP. Open `zuri_next/` and upload its *contents* to the root of your existing GitHub repository. Do not nest the `zuri_next` folder inside the repository.
3. Confirm `requirements.txt` contains only Python package requirements. YAML belongs in `render.yaml`, not in `requirements.txt`.
4. Keep Render Build Command: `pip install -r requirements.txt`.
5. Keep Render Start Command: `gunicorn app:app`.
6. The `.python-version` file requests Python 3.12.10. Deploy to a staging service first if possible.
7. Preserve existing environment variables. Set `COOKIE_SECURE=1` on the HTTPS production domain. Keep a strong persistent `SECRET_KEY`; never paste secrets into GitHub or this chat.
8. New database tables are created by the existing startup initializer. This upgrade avoids changing columns in existing tables. Still take a backup and test the existing database before production rollout.
9. After deployment, check `/health/live` and `/health/ready`, then inspect Render logs.

## Required / optional environment variables

Keep existing MAX 6.0.1 variables for `SECRET_KEY`, `DATABASE_URL`, Cloudflare Stream, Stripe, Daraja, SMTP and rate-limit storage. MAX 7.0 adds:

- `DRM_WIDEVINE_LICENSE_URL`, `DRM_FAIRPLAY_LICENSE_URL`, `DRM_PLAYREADY_LICENSE_URL`, `DRM_FAIRPLAY_CERTIFICATE_URL`: HTTPS endpoints from your contracted DRM vendor. Leave blank until the vendor gives you production endpoints.
- `METRICS_TOKEN`: bearer token to protect `/internal/metrics` (Render Blueprint can generate one). `CDN_ALLOWED_HOSTS` is an optional comma-separated hostname allowlist for admin-registered CDN domains and server-side health probes.
- `BACKUP_DIR`: local staging folder for backup output (default `backups`).
- `BACKUP_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`: optional off-site S3 backup destination and credentials. Use a least-privilege bucket policy and preferably a dedicated IAM role where your hosting environment supports it.

Never commit real credentials. Run `flask --app app check-integrations` to see which optional integrations are configured.

## Operations commands

Run from the application root with dependencies installed. The PostgreSQL backup command also requires the `pg_dump` executable in the backup worker image; for a hosted database, use the provider's managed backups or a dedicated backup worker if the Render web image does not include PostgreSQL client tools:

```bash
# Initialize / verify database tables
flask --app app init-db

# Print integration configuration status
flask --app app check-integrations

# Probe registered CDN origins; schedule from a separate worker/cron service
flask --app app probe-cdns

# Create a local SQLite copy or PostgreSQL custom-format dump;
# if BACKUP_S3_BUCKET and AWS credentials are configured, upload it to S3.
flask --app app backup-db

# Existing command for expiring prepaid M-PESA subscriptions
flask --app app expire-subscriptions
```

Schedule backups at a frequency appropriate to your recovery-point objective. Keep multiple generations, restrict bucket access, enable bucket versioning/lifecycle retention, and test restores regularly. A backup that has never been restored is not a verified recovery plan. Render's local filesystem is not a durable backup destination.

## Monitoring

- `GET /health/live`: process liveness.
- `GET /health/ready`: database readiness.
- `GET /internal/metrics`: basic process-local counters; send `Authorization: Bearer $METRICS_TOKEN`.

The metrics are in-memory per worker and reset on restart; use a shared metrics backend/agent for reliable multi-instance production monitoring. Forward application logs to an external log service and configure uptime alerts outside this app.

## Automated tests

Install `requirements-dev.txt` and run:

```bash
python -m py_compile app.py
pytest -q
```

GitHub Actions runs the same syntax and starter tests on pushes and pull requests. These are smoke/security-boundary tests, not full integration, concurrency, browser, payment, DRM, Android or load tests. The current build environment did not have Flask dependencies installed and could not execute the runtime test suite locally; CI should run after dependencies are installed.

## Known limitations and launch checklist

- No commercial movie/music catalogue is included. Only stream content for which you have the necessary rights, including territory, term, format, music composition and sound-recording rights where relevant.
- DRM endpoints are external. The app does not perform encryption/packaging or issue decryption licenses. Do not promise protected playback until vendor integration and device testing pass.
- CDN failover requires alternate copies/origins, correct CORS and signed URL policies, and a scheduled probe. The source registry alone cannot create CDN capacity.
- The advertising manager is for manually configured sponsored placements. Add privacy notices/consent and an ad provider before any tracking or behavioural targeting.
- Creator payout records are accounting workflow only; payout state is only marked paid after an administrator enters an external receipt.
- The Android project is a WebView foundation. No APK is included because it must be built and signed using your own Android SDK and signing key.
- Global pricing is not a tax engine. Confirm local tax, consumer protection, recurring payment support and billing disclosures with the payment providers in every launch country.
- Security still needs independent penetration testing, secrets rotation, database least privilege, backup restore drills, dependency scanning and load testing before public scale.

## Existing account management

Create the first administrator using the existing interactive command in an environment where you can securely enter credentials:

```bash
flask --app app create-admin
```

Do not use a default admin password or share credentials.


## MAX 8.0 — Full-display player upgrade

This release builds on the MAX 7.0 project and adds a dedicated playback presentation layer:
- Fullscreen video and music player using the browser Fullscreen API, with an explicit on-screen control.
- Theatre mode for a wider, distraction-reduced video view.
- Keyboard shortcut **F** to enter/exit fullscreen; **Esc** exits using the browser's native behavior.
- Responsive player sizing for desktop and mobile; native media controls continue to provide seek, volume, and playback speed where supported by the browser.
- The video stage can enter fullscreen for direct HTML5, HLS and official YouTube embeds. DRM capability is not implied by this UI.

Fullscreen is subject to browser/device policy and may require a user tap. On iOS and some embedded browsers, fullscreen behavior can differ.

### MAX 8.0 verification
The release ZIP should be checked for Python syntax, Jinja template parsing (when dependencies are available), JavaScript syntax, route/template consistency and ZIP integrity. A successful static check does not replace a live Render deployment, device/browser playback tests, or provider-side DRM/CDN/payment tests.

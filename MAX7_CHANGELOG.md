# ZuriFlix MAX 7.0 change log

Baseline: supplied ZuriFlix MAX 6.0.1 Background Player Upgrade.

## Added
- DRM per-title protection metadata, external license URL configuration and optional Shaka Player startup for supported packaged content.
- CDN origin registry, health status, public-host safety checks, player failover and `probe-cdns` CLI.
- Persistent database playlists, queue API, playlist playback, shuffle and repeat modes in the persistent audio dock.
- Android / Android TV Kotlin WebView starter project.
- Creator payout queue and manual payment receipt reconciliation.
- Admin-managed disclosed sponsorship cards and ad placement API.
- Country/currency subscription price map and Stripe regional Price ID lookup; Kenya M-PESA price override.
- Liveness/readiness endpoints, protected basic metrics, security audit table, additional headers, DB backup CLI with optional S3 upload, integration report, tests and GitHub Actions workflow.

## Existing features preserved
Accounts and email flows, roles, catalogue and YouTube embeds, Kids profiles, watchlist, continue watching, comments, creator submissions/analytics, watch parties, TV web app, Cloudflare Stream upload/HLS, Stripe checkout/webhooks, M-PESA Daraja, and MAX 6.0.1 persistent in-tab audio player and full-page media players.

## Explicitly not complete
No media rights are granted by the software. No DRM encryption/packaging/license service, CDN contracts or replicated origins, automated royalty calculations or transfers, third-party ad network, tax engine, certified native Android TV client, native OS background audio, store-signed APK, independent security audit or production load certification is included.

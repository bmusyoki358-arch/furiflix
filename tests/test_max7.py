import os
import tempfile

os.environ.setdefault("SECRET_KEY", "test-only-secret-key-not-for-production")
os.environ.setdefault("DATABASE_URL", "sqlite:////tmp/zuriflix_max7_test.db")
os.environ.setdefault("COOKIE_SECURE", "0")

from app import app, db


def setup_module():
    app.config.update(TESTING=True, WTF_CSRF_ENABLED=False, SECRET_KEY="test-only-secret-key")
    with app.app_context():
        db.drop_all()
        db.create_all()


def test_liveness_and_readiness():
    client = app.test_client()
    assert client.get("/health/live").status_code == 200
    assert client.get("/health/ready").status_code == 200


def test_global_price_api_is_safe_when_empty():
    response = app.test_client().get("/plans/global?country=KE")
    assert response.status_code == 200
    assert response.get_json()["prices"] == []


def test_private_playlist_requires_login():
    response = app.test_client().get("/music/playlists")
    assert response.status_code in (302, 401)


def test_metrics_hidden_without_token():
    response = app.test_client().get("/internal/metrics")
    assert response.status_code == 404


def test_external_drm_not_claimed_when_unconfigured():
    client = app.test_client()
    response = client.get("/api/drm/config/1")
    assert response.status_code in (302, 401)


def test_cdn_probe_rejects_private_and_non_https_urls():
    from app import _safe_cdn_origin_url
    assert not _safe_cdn_origin_url("http://cdn.example.test/video.m3u8")
    assert not _safe_cdn_origin_url("https://127.0.0.1/private.m3u8")

#!/usr/bin/env bash
# ============================================================
# sync-media-to-docker.sh — کپی فایل‌های media به volume داکر
# استفاده: bash sync-media-to-docker.sh
# بعد از هر تغییر در backend - Copy/media، این را اجرا کن
# ============================================================
set -e

cd "$(dirname "$0")/.."

echo "📦 کپی فایل‌های media به volume داکر (myportfolio_media_data)..."
docker run --rm \
  -v myportfolio_media_data:/media \
  -v "$(pwd)/backend - Copy/media:/src" \
  alpine sh -c "
    mkdir -p /media
    cp -r /src/* /media/ 2>/dev/null || true
    echo '✅ محتویات volume:'
    find /media -type f | sort
  "

echo "🔄 ریاستارت بک‌اند..."
docker compose restart backend

echo "✅ تمام شد! تصاویر از طریق http://localhost:8000/media/ در دسترس هستند"

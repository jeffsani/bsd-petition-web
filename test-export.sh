#!/usr/bin/env bash
cd "$(dirname "$0")"
ADMIN=$(grep '^ADMIN_KEY=' .dev.vars | head -1 | cut -d= -f2 | tr -d '" ')
echo "== CSV export"
curl -s "http://localhost:8787/admin/export?key=${ADMIN}&format=csv" | head -3

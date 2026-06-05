#!/bin/bash
# BTEC assignment dalillarini yig'ish
set -e
export PATH="/Applications/Docker.app/Contents/Resources/bin:/usr/local/bin:/opt/homebrew/bin:$PATH"

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
EVIDENCE_DIR="$PROJECT_DIR/docs/evidence"
mkdir -p "$EVIDENCE_DIR"

echo "Dalillar yig'ilmoqda → docs/evidence/"

{
  echo "# CloudWear — Docker Evidence"
  echo "Generated: $(date)"
  echo ""
  echo "## docker compose ps"
  echo '```'
  docker compose -f "$PROJECT_DIR/docker-compose.yml" ps 2>&1
  echo '```'
  echo ""
  echo "## docker images"
  echo '```'
  docker images 2>&1 | grep -E "networking|postgres|REPOSITORY"
  echo '```'
  echo ""
  echo "## docker network inspect"
  echo '```'
  docker network inspect cloudwear-network 2>&1 | head -40
  echo '```'
  echo ""
  echo "## API Health"
  echo '```json'
  curl -s http://localhost:3001/api/health 2>&1
  echo ""
  echo '```'
  echo ""
  echo "## Frontend Status"
  echo "HTTP Status: $(curl -s -o /dev/null -w '%{http_code}' http://localhost/)"
} > "$EVIDENCE_DIR/docker-evidence.md"

if [ -f "$PROJECT_DIR/scripts/load-test-results.json" ]; then
  cp "$PROJECT_DIR/scripts/load-test-results.json" "$EVIDENCE_DIR/"
fi

echo "✅ Tayyor: docs/evidence/docker-evidence.md"
echo ""
echo "Screenshotlar uchun brauzerda oching:"
echo "  http://localhost          — Dashboard"
echo "  http://localhost/erp      — ERP"
echo "  http://localhost/crm      — CRM"
echo "  http://localhost/wms      — WMS"
echo "  http://localhost:3001/api/docs — API"

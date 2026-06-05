#!/bin/bash
# CloudWear — Docker orqali ishga tushirish (BTEC assignment)

set -e
cd "$(dirname "$0")/.."

echo "╔══════════════════════════════════════════════╗"
echo "║   CloudWear Docker Deployment                ║"
echo "╚══════════════════════════════════════════════╝"

export PATH="/Applications/Docker.app/Contents/Resources/bin:/usr/local/bin:/opt/homebrew/bin:$PATH"

if ! command -v docker &> /dev/null; then
  echo "❌ Docker topilmadi!"
  echo ""
  echo "Docker Desktop o'rnating:"
  echo "  https://www.docker.com/products/docker-desktop/"
  echo ""
  echo "O'rnatgandan keyin Docker Desktop ni oching va qayta urinib ko'ring."
  exit 1
fi

if ! docker info &> /dev/null; then
  echo "❌ Docker ishlamayapti. Docker Desktop ni oching."
  exit 1
fi

echo "✓ Docker tayyor"
echo ""
echo "→ Konteynerlarni build qilish va ishga tushirish..."
docker compose down 2>/dev/null || true
docker compose up --build -d

echo ""
echo "→ Servislar tayyor bo'lishini kutish..."
sleep 5

for i in $(seq 1 30); do
  if curl -sf http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✓ Backend tayyor"
    break
  fi
  echo "  Kutish... ($i/30)"
  sleep 3
done

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║   ✅ CloudWear ishga tushdi!                 ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  🌐 Sayt:    http://localhost               ║"
echo "║  🔌 API:     http://localhost:3001/api/health║"
echo "║  📧 Login:   admin@cloudwear.com            ║"
echo "║  🔑 Parol:   Admin@2026                     ║"
echo "╠══════════════════════════════════════════════╣"
echo "║  Docker holati: docker compose ps           ║"
echo "║  Loglar:        docker compose logs -f      ║"
echo "║  To'xtatish:    docker compose down         ║"
echo "╚══════════════════════════════════════════════╝"

docker compose ps

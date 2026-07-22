#!/usr/bin/env bash
set -euo pipefail

BASE='https://zkaedi-prime-worker.zkaedi.workers.dev'

echo '===== ROOT ====='
curl -fsS "$BASE/" | jq .

echo
echo '===== CACHE PASS ====='
curl -fsS "$BASE/bounty/cache-test" | jq .

echo
echo '===== CACHE REVIEW ====='
curl -fsS \
  -H 'X-Forwarded-Host: controlled.zkaedi.ai' \
  "$BASE/bounty/cache-test" | jq .

echo
echo '===== WAF LOGGER ====='
curl -fsS "$BASE/bounty/waf-test?p=benign" | jq .

echo
echo '===== HEADER NORMALIZATION ====='
curl -fsS "$BASE/bounty/smuggle-test" | jq .

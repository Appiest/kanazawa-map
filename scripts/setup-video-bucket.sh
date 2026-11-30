#!/usr/bin/env bash
# Makes the private R2 bucket that holds Immigrant Influencer videos.
#
#   CLOUDFLARE_ACCOUNT_ID=... scripts/setup-video-bucket.sh <bucket> <site origin> [<site origin> ...]
#   e.g. scripts/setup-video-bucket.sh nikkei-videos https://www.nikkeinexus.org https://nikkeinexus.org
#
# Browsers upload straight into the bucket, so it needs CORS for the site's
# origins with ETag exposed: the upload reads each part's ETag to finish it.
# An upload somebody abandons halfway is cleared after a day.
#
# Then make an R2 API token with Object Read & Write on this bucket only, and
# set VIDEO_R2_ACCOUNT_ID, VIDEO_R2_ACCESS_KEY_ID, VIDEO_R2_SECRET_ACCESS_KEY
# and VIDEO_R2_BUCKET in Vercel. The upload form appears on the next deploy.
set -euo pipefail

bucket="${1:?bucket name}"
shift
[ "$#" -gt 0 ] || { echo "Give at least one site origin, such as https://www.nikkeinexus.org" >&2; exit 1; }

origins=$(printf '"%s",' "$@")
rules=$(mktemp)
trap 'rm -f "$rules"' EXIT
cat > "$rules" <<JSON
{"rules":[{"allowed":{"origins":[${origins%,}],"methods":["PUT"],"headers":["content-type"]},"exposeHeaders":["ETag"],"maxAgeSeconds":3600}]}
JSON

npx --yes wrangler@4 r2 bucket create "$bucket"
npx --yes wrangler@4 r2 bucket cors set "$bucket" --file "$rules" --force
npx --yes wrangler@4 r2 bucket lifecycle add "$bucket" abandoned-uploads --abort-multipart-days 1 --force

#!/usr/bin/env bash
# deploy.sh – Build the static site and push it to S3 + CloudFront.
#
# Usage:
#   bash scripts/deploy.sh
#   or:
#   npm run deploy
#
# Prerequisites:
#   - AWS CLI installed and configured (aws configure)
#   - npm dependencies installed (npm install)
#   - Infrastructure provisioned (npm run infra:apply)
#
# The script resolves the CloudFront distribution ID in order:
#   1. CLOUDFRONT_DISTRIBUTION_ID env var (set it manually if preferred)
#   2. `terraform output` from infra/ (requires Terraform to be installed)

set -euo pipefail

# ─── Colour helpers ──────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # no colour

info()    { echo -e "${GREEN}▶${NC}  $*"; }
warn()    { echo -e "${YELLOW}⚠${NC}  $*"; }
error()   { echo -e "${RED}✗${NC}  $*" >&2; exit 1; }

# ─── Configuration ───────────────────────────────────────────────────────────
BUCKET="${S3_BUCKET_NAME:-unihealth-static-site}"
DIST="dist"
INFRA_DIR="$(cd "$(dirname "$0")/../infra" && pwd)"

# ─── Resolve CloudFront distribution ID ──────────────────────────────────────
if [[ -n "${CLOUDFRONT_DISTRIBUTION_ID:-}" ]]; then
  DISTRIBUTION_ID="$CLOUDFRONT_DISTRIBUTION_ID"
  info "Using CLOUDFRONT_DISTRIBUTION_ID from environment: $DISTRIBUTION_ID"
elif command -v terraform &>/dev/null && [[ -f "$INFRA_DIR/terraform.tfstate" || -d "$INFRA_DIR/.terraform" ]]; then
  info "Reading distribution ID from Terraform output..."
  DISTRIBUTION_ID=$(cd "$INFRA_DIR" && terraform output -raw cloudfront_distribution_id 2>/dev/null) || true
  if [[ -z "$DISTRIBUTION_ID" ]]; then
    error "Could not read cloudfront_distribution_id from Terraform. Set CLOUDFRONT_DISTRIBUTION_ID env var."
  fi
  info "Distribution ID: $DISTRIBUTION_ID"
else
  error "CloudFront distribution ID not found.
  Set the CLOUDFRONT_DISTRIBUTION_ID environment variable:
    export CLOUDFRONT_DISTRIBUTION_ID=EXXXXXXXXXX
    npm run deploy"
fi

# ─── 1. Build static site ────────────────────────────────────────────────────
echo ""
info "Building static site..."
npm run build

# ─── 2. Sync to S3 ───────────────────────────────────────────────────────────
echo ""
info "Syncing to s3://${BUCKET} ..."
aws s3 sync "$DIST/" "s3://${BUCKET}" \
  --delete \
  --cache-control "public,max-age=31536000,immutable" \
  --exclude "*.html"

# HTML files get a shorter cache so CloudFront invalidation takes full effect.
# Note: --exclude must come before --include for AWS CLI filter ordering to work.
aws s3 sync "$DIST/" "s3://${BUCKET}" \
  --delete \
  --cache-control "public,max-age=0,must-revalidate" \
  --exclude "*" \
  --include "*.html"

info "S3 sync complete."

# ─── 3. Invalidate CloudFront cache ──────────────────────────────────────────
echo ""
info "Invalidating CloudFront cache (distribution: $DISTRIBUTION_ID)..."
INVALIDATION_ID=$(aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION_ID" \
  --paths "/*" \
  --query "Invalidation.Id" \
  --output text)

info "Invalidation created: $INVALIDATION_ID"
info "Cache invalidation is asynchronous — changes may take 1–2 minutes to propagate."

# ─── Done ────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
info "To get the site URL, run:"
echo "   cd infra && terraform output cloudfront_domain_name"

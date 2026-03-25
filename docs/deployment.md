# UniHealth – Static Deployment Guide

This document describes how to deploy the UniHealth website as a static site on AWS using **S3 + CloudFront**.

---

## Architecture

```
Browser
  │
  ▼  HTTPS
CloudFront CDN   (edge caching, HTTPS termination, URL rewriting)
  │
  ▼  SigV4 (OAC)
S3 Bucket        (private, static files only — no direct public access)
```

CloudFront is the sole public entry point. The S3 bucket blocks all public access and only accepts signed requests from the CloudFront distribution via **Origin Access Control (OAC)**.

---

## Prerequisites

| Tool | Minimum version | Install |
|------|----------------|---------|
| Node.js | 18 | https://nodejs.org |
| AWS CLI | 2.x | https://aws.amazon.com/cli/ |
| Terraform | 1.6 | https://www.terraform.io/downloads |

### Configure AWS credentials

```bash
aws configure
# AWS Access Key ID:     <your key>
# AWS Secret Access Key: <your secret>
# Default region:        us-east-1
# Default output format: json
```

The IAM user or role needs at minimum:
- `s3:*` on the bucket
- `cloudfront:CreateInvalidation`, `cloudfront:GetDistribution`
- `ec2:DescribeRegions` (used by Terraform provider)
- Full permissions for: `cloudfront:*`, `s3:*`, `iam:*` during the initial `terraform apply`

---

## One-time infrastructure setup

> Run once. After this, only `npm run deploy` is needed for subsequent releases.

### 1. Initialise Terraform

```bash
cd infra
terraform init
```

### 2. Review the plan (optional but recommended)

```bash
npm run infra:plan
# or:
cd infra && terraform plan
```

### 3. Provision S3 + CloudFront

```bash
npm run infra:apply
# or:
cd infra && terraform apply
```

Type `yes` when prompted. Terraform will output:

```
cloudfront_domain_name     = "dxxxxxxxxx.cloudfront.net"
cloudfront_distribution_id = "EXXXXXXXXXXXXXXXXX"
s3_bucket_name             = "unihealth-static-site"
```

Save the **`cloudfront_distribution_id`** — `deploy.sh` reads it automatically from
Terraform state, but you can also export it as an environment variable:

```bash
export CLOUDFRONT_DISTRIBUTION_ID=EXXXXXXXXXXXXXXXXX
```

---

## Deploy the site

```bash
npm run deploy
```

This single command:

1. **Builds** the static site (`npm run build`) — starts the Express app
   temporarily, pre-renders each route to HTML, copies CSS/assets to `dist/`.
2. **Syncs** `dist/` to S3 (`aws s3 sync --delete`).
   - Assets (CSS, fonts, images): `Cache-Control: max-age=31536000,immutable`
   - HTML files: `Cache-Control: max-age=0,must-revalidate`
3. **Invalidates** the CloudFront cache (`/*`) so visitors see the new content
   within 1–2 minutes.

### What gets deployed

| Route | S3 key |
|-------|--------|
| `/` | `index.html` |
| `/about` | `about/index.html` |
| `/contact` | `contact/index.html` |
| `/shop` | `shop/index.html` |
| `/telehealth` | `telehealth/index.html` |
| CSS/assets | `css/styles.css`, etc. |

---

## Connect a custom domain

### Step 1 – Issue an ACM certificate

ACM certificates used with CloudFront **must be issued in `us-east-1`**.

```bash
aws acm request-certificate \
  --domain-name unihealth.com \
  --subject-alternative-names www.unihealth.com \
  --validation-method DNS \
  --region us-east-1
```

Follow the DNS validation steps shown in the AWS Console or CLI output.

### Step 2 – Update the Terraform distribution

In [infra/main.tf](../infra/main.tf), replace the `viewer_certificate` block:

```hcl
viewer_certificate {
  acm_certificate_arn      = "arn:aws:acm:us-east-1:123456789012:certificate/..."
  ssl_support_method       = "sni-only"
  minimum_protocol_version = "TLSv1.2_2021"
}
```

And add your domain to the distribution:

```hcl
aliases = ["unihealth.com", "www.unihealth.com"]
```

Then re-apply:

```bash
npm run infra:apply
```

### Step 3 – Add a CNAME record

At your DNS provider (e.g. Cloudflare, GoDaddy, Route 53), create a **CNAME** record:

| Name | Type | Value |
|------|------|-------|
| `www` | `CNAME` | `dxxxxxxxxx.cloudfront.net` |
| `@` (apex) | `ALIAS` / `ANAME` | `dxxxxxxxxx.cloudfront.net` |

> **Note:** Bare/apex domains (`unihealth.com`) require an ALIAS or ANAME record
> (supported by Route 53, Cloudflare, and most modern registrars). Traditional
> CNAME records cannot be used at the apex.

DNS propagation typically takes 5–30 minutes.

---

## Tear down infrastructure

```bash
npm run infra:destroy
# or:
cd infra && terraform destroy
```

> ⚠️ This permanently deletes the S3 bucket and CloudFront distribution.
> Empty the bucket first if Terraform fails to delete a non-empty bucket:
> `aws s3 rm s3://unihealth-static-site --recursive`

---

## Local static preview

Preview the built output locally before deploying:

```bash
npm run build
npx serve dist/
```

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `403 Forbidden` from CloudFront | Bucket policy not applied yet | Wait 30 s after `terraform apply`, retry |
| Sub-pages return 403/404 | URL-rewriting function not published | Check `aws_cloudfront_function` in Terraform state |
| Old content after deploy | CloudFront cache not invalidated | Run `aws cloudfront create-invalidation --distribution-id $ID --paths "/*"` |
| `CLOUDFRONT_DISTRIBUTION_ID not found` | Terraform state missing or env var not set | Run `npm run infra:apply` or export the env var |
| Build fails: `route returned HTTP 404` | Route not registered in Express | Check `src/app.ts` route mounts |

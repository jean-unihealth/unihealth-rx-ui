terraform {
  required_version = ">= 1.6"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Uncomment and configure a backend when working in a team.
  # backend "s3" {
  #   bucket = "your-terraform-state-bucket"
  #   key    = "unihealth/terraform.tfstate"
  #   region = "us-east-1"
  # }
}

provider "aws" {
  region = var.aws_region
}

# ─── S3 Bucket ────────────────────────────────────────────────────────────────

resource "aws_s3_bucket" "site" {
  bucket = var.bucket_name

  tags = {
    Project     = "UniHealth"
    Environment = var.environment
  }
}

# Block all direct public access – CloudFront is the only allowed entry point.
resource "aws_s3_bucket_public_access_block" "site" {
  bucket = aws_s3_bucket.site.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ─── CloudFront Origin Access Control ─────────────────────────────────────────
# OAC (the modern replacement for OAI) lets CloudFront sign requests to S3
# with SigV4 so the bucket can stay private.

resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "${var.bucket_name}-oac"
  description                       = "OAC for ${var.bucket_name}"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# ─── S3 Bucket Policy ─────────────────────────────────────────────────────────
# Grants CloudFront (and only CloudFront) read access to the bucket objects.

data "aws_iam_policy_document" "cf_read" {
  statement {
    sid    = "AllowCloudFrontServicePrincipal"
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.cf_read.json

  # Ensure public-access block is in place before attaching the policy.
  depends_on = [aws_s3_bucket_public_access_block.site]
}

# ─── CloudFront Function – redirect + URL rewriting ───────────────────────────
# Runs on every viewer request. Two responsibilities:
#   1. 301-redirect bare apex (unihealthrx.com) → www.unihealthrx.com
#   2. Rewrite directory-style paths to /index.html so S3 can serve them

resource "aws_cloudfront_function" "url_rewrite" {
  name    = "${replace(var.bucket_name, "-", "_")}_viewer_request"
  runtime = "cloudfront-js-2.0"
  comment = "Apex→www redirect + /index.html rewrite"
  publish = true

  # Create the new function before destroying the old one so the distribution
  # is never left without an attached function during replacement.
  lifecycle {
    create_before_destroy = true
  }

  code = <<-EOT
    function handler(event) {
      var request = event.request;
      var host    = request.headers.host ? request.headers.host.value : '';
      var uri     = request.uri;

      // ── 1. Apex → www redirect (301) ──────────────────────────────────
      if (host === 'unihealthrx.com') {
        var params = [];
        for (var key in request.querystring) {
          var entry = request.querystring[key];
          if (entry.multiValue) {
            for (var i = 0; i < entry.multiValue.length; i++) {
              params.push(key + '=' + entry.multiValue[i].value);
            }
          } else {
            params.push(key + '=' + entry.value);
          }
        }
        var qs = params.length > 0 ? '?' + params.join('&') : '';
        return {
          statusCode: 301,
          statusDescription: 'Moved Permanently',
          headers: { location: { value: 'https://www.unihealthrx.com' + uri + qs } }
        };
      }

      // ── 2. URL rewrite: directory paths → /index.html ─────────────────
      if (uri.endsWith('/')) {
        request.uri += 'index.html';
      } else if (!uri.includes('.')) {
        request.uri += '/index.html';
      }

      return request;
    }
  EOT
}

# ─── CloudFront Distribution ──────────────────────────────────────────────────

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  comment             = "UniHealth static site"
  default_root_object = "index.html"
  aliases             = ["unihealthrx.com", "www.unihealthrx.com"]

  origin {
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_id                = "S3-${var.bucket_name}"
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    target_origin_id       = "S3-${var.bucket_name}"
    viewer_protocol_policy = "redirect-to-https"
    compress               = true

    # Managed cache policy: CachingOptimized
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.url_rewrite.arn
    }
  }

  # Return 404 when S3 returns 403 (object not found in private bucket).
  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = "arn:aws:acm:us-east-1:418722324034:certificate/6fec6bdf-bedf-4666-a2d4-e4d1877914fd"
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  tags = {
    Project     = "UniHealth"
    Environment = var.environment
  }
}

# ─── Route 53 Hosted Zone ─────────────────────────────────────────────────────

resource "aws_route53_zone" "site" {
  name = "unihealthrx.com"

  tags = {
    Project     = "UniHealth"
    Environment = var.environment
  }
}

# ─── Route 53 DNS Records ─────────────────────────────────────────────────────
# Both apex and www use A-alias records pointing at the CloudFront distribution.
# Route 53 alias records are free (no per-query charge) and support apex domains
# without the CNAME-at-root limitation.

resource "aws_route53_record" "apex" {
  zone_id = aws_route53_zone.site.zone_id
  name    = "unihealthrx.com"
  type    = "A"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "www" {
  zone_id = aws_route53_zone.site.zone_id
  name    = "www.unihealthrx.com"
  type    = "A"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

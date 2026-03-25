output "cloudfront_domain_name" {
  description = "Public domain name of the CloudFront distribution. Use this as the CNAME target for your custom domain."
  value       = aws_cloudfront_distribution.site.domain_name
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID. Required by deploy.sh for cache invalidation."
  value       = aws_cloudfront_distribution.site.id
}

output "s3_bucket_name" {
  description = "Name of the S3 bucket where static files are stored."
  value       = aws_s3_bucket.site.bucket
}

output "s3_bucket_arn" {
  description = "ARN of the S3 bucket."
  value       = aws_s3_bucket.site.arn
}

output "route53_nameservers" {
  description = "Set these four nameservers in Squarespace to point unihealthrx.com at Route 53."
  value       = aws_route53_zone.site.name_servers
}

output "route53_zone_id" {
  description = "Route 53 hosted zone ID."
  value       = aws_route53_zone.site.zone_id
}

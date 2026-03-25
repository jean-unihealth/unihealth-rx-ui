variable "aws_region" {
  description = "AWS region for the S3 bucket. CloudFront is global."
  type        = string
  default     = "us-east-1"
}

variable "bucket_name" {
  description = "Name of the S3 bucket that hosts the static site. Must be globally unique."
  type        = string
  default     = "unihealth-static-site"
}

variable "environment" {
  description = "Deployment environment tag applied to all resources."
  type        = string
  default     = "production"
}

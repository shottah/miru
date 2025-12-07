terraform {
  required_version = ">= 1.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

variable "project_id" {
  description = "GCP Project ID"
  type        = string
}

variable "region" {
  description = "GCP Region"
  type        = string
  default     = "us-central1"
}

variable "support_email" {
  description = "Support email for OAuth consent screen"
  type        = string
}

variable "ios_bundle_id" {
  description = "iOS Bundle Identifier"
  type        = string
  default     = "com.miru.app"
}

variable "android_package_name" {
  description = "Android Package Name"
  type        = string
  default     = "com.miru.app"
}

variable "android_sha1_fingerprint" {
  description = "Android SHA-1 certificate fingerprint (optional)"
  type        = string
  default     = ""
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# Enable required APIs
resource "google_project_service" "iap" {
  service            = "iap.googleapis.com"
  disable_on_destroy = false
}

# OAuth Consent Screen (Brand)
resource "google_iap_brand" "miru" {
  support_email     = var.support_email
  application_title = "Miru"

  depends_on = [google_project_service.iap]
}

# Note: google_iap_client creates IAP-specific OAuth clients.
# For mobile OAuth clients (iOS/Android), you need to use gcloud CLI
# because Terraform doesn't have native support for these client types.

# iOS OAuth Client (via gcloud)
resource "null_resource" "ios_oauth_client" {
  provisioner "local-exec" {
    command = <<-EOT
      gcloud auth application-default print-access-token > /dev/null 2>&1 || gcloud auth application-default login

      # Check if client already exists
      EXISTING=$(gcloud alpha iap oauth-clients list \
        --project=${var.project_id} \
        --brand=projects/${var.project_id}/brands/${var.project_id} \
        --format="value(name)" 2>/dev/null | grep -c "ios" || true)

      if [ "$EXISTING" = "0" ]; then
        echo "Creating iOS OAuth client..."
        # Note: For iOS clients, use the Google Cloud Console as gcloud
        # doesn't support creating iOS-type OAuth clients directly
        echo "Please create iOS OAuth client manually in Google Cloud Console"
        echo "Bundle ID: ${var.ios_bundle_id}"
      fi
    EOT
  }

  depends_on = [google_iap_brand.miru]
}

output "oauth_brand" {
  value       = google_iap_brand.miru.name
  description = "OAuth brand resource name"
}

output "manual_steps" {
  value = <<-EOT

    ⚠️  Terraform cannot create iOS/Android OAuth clients directly.

    Complete these steps in Google Cloud Console:

    1. Go to: https://console.cloud.google.com/apis/credentials?project=${var.project_id}

    2. Create iOS OAuth Client:
       - Click "+ Create Credentials" → "OAuth client ID"
       - Application type: iOS
       - Name: Miru iOS
       - Bundle ID: ${var.ios_bundle_id}

    3. Create Android OAuth Client:
       - Click "+ Create Credentials" → "OAuth client ID"
       - Application type: Android
       - Name: Miru Android
       - Package name: ${var.android_package_name}
       - SHA-1: ${var.android_sha1_fingerprint != "" ? var.android_sha1_fingerprint : "(get from debug.keystore)"}

    4. Copy the Client IDs to apps/mobile/.env
  EOT
}

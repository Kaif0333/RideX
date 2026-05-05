# ADR 0003 - Secure Dependency Upgrades

## Context

The specification lists `multer` 1.x and `cloudinary` 1.x. During installation, npm reported Multer 1.x as deprecated and audit reported a high-severity vulnerability in Cloudinary versions below 2.7.0.

## Decision

- Use `multer` 2.x, preserving the same memory-storage upload behavior required by the backend architecture.
- Use `cloudinary` 2.x, the closest modern SDK line with the reported advisory fixed.

## Consequences

The backend remains aligned with the specified file-upload/cloudinary integration intent while avoiding known vulnerable package lines.

# Security Policy

## Supported versions
The latest version on the default branch is supported.

## Reporting a vulnerability
Please do not open a public issue for an undisclosed vulnerability. Use GitHub's private vulnerability reporting feature for this repository, or contact the maintainer privately through the GitHub profile.

## Data and privacy
TaskFlow stores tasks in the browser's local storage. It does not send task content to a TaskFlow server, does not include analytics, and does not request account credentials. Anyone with access to the same browser profile may be able to view its local tasks. Do not store passwords, financial account details, or other secrets in task descriptions.

## Security controls
- Input length limits and text-only React rendering (no HTML injection sink).
- Versioned storage key and runtime validation of loaded records.
- Graceful handling of corrupt or unavailable browser storage.
- Dependency update automation and CI verification.
- No API keys or secrets are required.
# Security

Sidiktaut scans links other people may have crafted, so treat scan input
as hostile. The backend checks every redirect hop against local and
private addresses before requesting it.

## Report a vulnerability

Do not open a public issue for a security problem. Contact the
maintainer privately through GitHub, for example with a private security
advisory on this repository, and include:

- What the issue is and where it lives, file and endpoint if known.
- Steps to reproduce with a harmless example.
- What an attacker could do with it.

Please do not test against the live backend with payloads that hit third
parties, and never include a real API key in a report. If a key was
exposed, say so without pasting it, and the key will be rotated.

## Scope notes

- The VirusTotal key belongs on the backend only. A key in frontend code,
  the extension, or a committed file is a bug.
- Screenshot previews go through Microlink. That is a known third party
  data flow, documented in the UI, not a vulnerability by itself.

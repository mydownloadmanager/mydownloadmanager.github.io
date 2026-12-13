# My Download Manager (source)

Private source for the licensed Windows app.

## Repository layout
- `my_download_manager_licensed.py`: the app (license gate, downloads, settings)
- `mydm.ico`: app icon
- `installer/MyDownloadManager.iss`: Windows installer (Inno Setup)
- `installer/bootstrap.ps1`: installs Python, its packages, FFmpeg and Deno with retries
- `.github/workflows/build-installer.yml`: builds the exe and the installer on GitHub

## Build the installer
Push a tag such as `v1.0.2`, or run the workflow from the Actions tab. The installer
is attached to the run (artifact `MyDownloadManagerSetup`) and, for tags, to a release.

## Key settings
| Setting | Where | Notes |
|---|---|---|
| Keygen account ID | `KEYGEN_ACCOUNT_ID` in the .py | Public ID, not a secret |
| Buy link | `BUY_URL` in the .py | Your sales page |
| Re-check interval | `LICENSE_RECHECK_DAYS` (30) and `LICENSE_GRACE_DAYS` (60) | Offline grace period |
| Version | `#define MyAppVersion` in the .iss | Bump for each release |

Never put Keygen admin tokens or Paddle API keys in these files.

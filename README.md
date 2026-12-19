<!-- Likgram branding image reused from the existing Likgrem project. -->
<p align="center">
  <img src="docs/banner.png" alt="Likgram" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Android-9%2B-3ddc84?style=for-the-badge&logo=android&logoColor=white" alt="Android 9+">
  <img src="https://img.shields.io/badge/Based%20on-Cherrygram-ef4444?style=for-the-badge" alt="Based on Cherrygram">
  <img src="https://img.shields.io/badge/License-GPL-7c3aed?style=for-the-badge" alt="GPL">
</p>

# Likgram

Likgram is an unofficial Android Telegram client project based on Cherrygram, with its own app name and visual identity.

## Source code

The repository keeps the official upstream source pinned as a Git submodule at `upstream/Cherrygram`. Clone with `--recurse-submodules` before building. The branding helper in this repository applies the Likgram app ID and visible app labels to the checked-out upstream source.

The official Cherrygram source is connected as a Git submodule in `upstream/Cherrygram`. The submodule is pinned to upstream commit `1e1d113` (latest public source commit found on 19 December 2026; Cherrygram 11.7.0 / Telegram 13.4.6).

Clone this repository with its submodule, then apply the local branding overlay:

```bash
git clone --recurse-submodules https://github.com/cicifalaen-code/Likgram-Next.git
cd Likgram-Next
python3 scripts/apply-likgram-branding.py upstream/Cherrygram
```

The overlay currently sets the Android application ID to `com.likgram.android` and changes the launcher labels to `Likgram` / `Likgram Beta`. This package ID is a project default and can be changed before the first release. The helper deliberately leaves upstream Kotlin namespaces and legal notices unchanged.

The Cherrygram compilation guide asks developers to use the `main_Reproducible_Builds` branch, Android Studio 2025.1.4, Android NDK 27.2.12479018, and Android SDK 36. Follow the upstream README for the remaining build configuration, Firebase setup, and signing requirements.

## Branding

The banner above is reused from the existing Likgram artwork in [Likgrem](https://github.com/cicifalaen-code/Likgrem/blob/dev/README.md). Likgram will use its own app name, package identity, and visual branding.

## Upstream and attribution

- Cherrygram: https://github.com/arsLan4k1390/Cherrygram
- Telegram for Android: https://github.com/DrKLO/Telegram

Likgram is an unofficial project and is not affiliated with Telegram or Cherrygram. Cherrygram is licensed under GPL-3.0-or-later and includes additional terms. Preserve upstream copyright notices, license files, and required attribution when modifying or distributing the source. See the upstream repository for the complete terms.

## Project status

- [x] New repository initialized
- [x] Copy existing Likgram banner into this repository
- [x] Cherrygram source connected as a pinned Git submodule
- [x] Add local Likgram banner asset
- [x] Add a repeatable app-name and package-ID branding helper
- [ ] Apply launcher icons and remaining branding assets
- [ ] Configure project-specific Firebase and signing values
- [ ] Build and test the Likgram APK

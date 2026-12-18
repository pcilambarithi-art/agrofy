import os
import shutil
import stat
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS_DIR = ROOT / 'downloads'
WEB_FILES = ['index.html', 'style.css', 'script.js', 'manifest.json', 'sw.js']
ASSET_FILES = ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'agrofy.ico']


def sync_www(target_www: Path) -> None:
    """Copy finalized frontend and PWA assets into a platform www directory."""
    if target_www.exists():
        shutil.rmtree(target_www)
    assets_dst = target_www / 'assets'
    assets_dst.mkdir(parents=True, exist_ok=True)

    for fname in WEB_FILES:
        src = ROOT / fname
        if src.exists():
            shutil.copy2(src, target_www / fname)

    for aname in ASSET_FILES:
        src = ROOT / 'assets' / aname
        if src.exists():
            shutil.copy2(src, assets_dst / aname)


def add_dir_to_zip(zf: zipfile.ZipFile, src_dir: Path, arc_prefix: str = '') -> None:
    """Recursively add files from src_dir into ZipFile under arc_prefix."""
    for path in sorted(src_dir.rglob('*')):
        if path.is_file():
            rel = path.relative_to(src_dir).as_posix()
            arcname = f'{arc_prefix}/{rel}' if arc_prefix else rel
            zf.write(path, arcname)


def add_executable_bytes(zf: zipfile.ZipFile, arcname: str, data: bytes) -> None:
    """Write an executable Unix script entry (0o755) directly into a ZipFile."""
    zi = zipfile.ZipInfo(arcname)
    zi.create_system = 3  # Unix permissions preserved on macOS/Linux extraction
    zi.external_attr = (stat.S_IFREG | 0o755) << 16
    zi.compress_type = zipfile.ZIP_DEFLATED
    zf.writestr(zi, data)


def build_windows_zip() -> Path:
    out_zip = DOWNLOADS_DIR / 'Agrofy-Windows-x64.zip'
    dist_dir = ROOT / 'apps' / 'windows' / 'dist'
    runtime_files = ['Agrofy.exe', 'Agrofy.dll', 'Agrofy.deps.json', 'Agrofy.runtimeconfig.json']
    readme = (
        'Agrofy Windows Desktop App (x64)\n'
        '=================================\n\n'
        '1. Extract all files from this archive into a folder.\n'
        '2. Run Agrofy.exe (requires .NET 9 Runtime on Windows 10/11).\n'
        '3. Agrofy.exe automatically connects to http://localhost:8080 (starting server.js\n'
        '   if run alongside the project) and launches Microsoft Edge / Chrome in app window mode.\n'
        '4. Optional: Set AGROFY_APP_URL environment variable to point to a deployed server.\n'
        '5. Alternative: Open http://localhost:8080 in Edge/Chrome and click the address-bar Install icon.\n'
    )
    with zipfile.ZipFile(out_zip, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        for fname in runtime_files:
            fpath = dist_dir / fname
            if not fpath.exists():
                raise FileNotFoundError(f'Missing compiled Windows binary asset: {fpath}')
            zf.write(fpath, fname)
        zf.writestr('README-Windows.txt', readme)
    return out_zip


def build_macos_zip() -> Path:
    out_zip = DOWNLOADS_DIR / 'Agrofy-macOS-App.zip'
    info_plist = """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleExecutable</key>
  <string>Agrofy</string>
  <key>CFBundleIdentifier</key>
  <string>in.agrofy.app</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>Agrofy</string>
  <key>CFBundleDisplayName</key>
  <string>Agrofy</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>2.1.0</string>
  <key>CFBundleVersion</key>
  <string>210</string>
  <key>LSMinimumSystemVersion</key>
  <string>12.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
</dict>
</plist>
"""
    launcher_sh = (
        '#!/usr/bin/env bash\n'
        'set -euo pipefail\n'
        'APP_URL="${AGROFY_APP_URL:-http://localhost:8080}"\n'
        'if ! curl -fsS "${APP_URL%/}/api/health" >/dev/null 2>&1; then\n'
        '  SCRIPT_DIR="$(cd "$(dirname "$0")/../../.." && pwd)"\n'
        '  if [ -f "$SCRIPT_DIR/server.js" ] && command -v node >/dev/null 2>&1; then\n'
        '    (cd "$SCRIPT_DIR" && nohup node server.js >/tmp/agrofy-server.log 2>&1 &)\n'
        '    sleep 1\n'
        '  fi\n'
        'fi\n'
        'if [ -d "/Applications/Google Chrome.app" ]; then\n'
        '  open -a "Google Chrome" --args --app="$APP_URL"\n'
        'elif [ -d "/Applications/Microsoft Edge.app" ]; then\n'
        '  open -a "Microsoft Edge" --args --app="$APP_URL"\n'
        'else\n'
        '  open "$APP_URL"\n'
        'fi\n'
    ).encode('utf-8')

    readme = (
        'Agrofy macOS App Bundle & Electron DMG Source\n'
        '=============================================\n\n'
        'Option A (Immediate macOS Dock App via Safari):\n'
        '1. Open the live Agrofy URL in Safari on macOS.\n'
        '2. Click File -> Add to Dock... (or Share -> Add to Dock) to install Agrofy directly.\n\n'
        'Option B (macOS .app Launcher Included):\n'
        '1. Extract Agrofy.app from this archive (clear quarantine if needed: xattr -dr com.apple.quarantine Agrofy.app).\n'
        '2. Double-click Agrofy.app (point AGROFY_APP_URL to your server or place beside server.js).\n\n'
        'Option C (Build a Signed Native .dmg on macOS):\n'
        '1. cd electron-mac-project\n'
        '2. npm install && npm run dist:mac\n'
    )

    desktop_dir = ROOT / 'apps' / 'desktop'
    with zipfile.ZipFile(out_zip, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr('Agrofy.app/Contents/Info.plist', info_plist)
        add_executable_bytes(zf, 'Agrofy.app/Contents/MacOS/Agrofy', launcher_sh)
        for asset_name in ['icon.svg', 'icon-512.png']:
            asset_path = ROOT / 'assets' / asset_name
            if asset_path.exists():
                zf.write(asset_path, f'Agrofy.app/Contents/Resources/{asset_name}')

        zf.write(desktop_dir / 'package.json', 'electron-mac-project/package.json')
        zf.write(desktop_dir / 'main.js', 'electron-mac-project/main.js')
        add_dir_to_zip(zf, desktop_dir / 'www', 'electron-mac-project/www')
        zf.writestr('README-macOS.txt', readme)
    return out_zip


def build_mobile_zip(platform_key: str, zip_name: str, readme_name: str, readme_text: str) -> Path:
    out_zip = DOWNLOADS_DIR / zip_name
    mobile_dir = ROOT / 'apps' / 'mobile'
    with zipfile.ZipFile(out_zip, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        zf.write(mobile_dir / 'package.json', f'agrofy-{platform_key}/package.json')
        zf.write(mobile_dir / 'capacitor.config.json', f'agrofy-{platform_key}/capacitor.config.json')
        add_dir_to_zip(zf, mobile_dir / 'www', f'agrofy-{platform_key}/www')
        zf.writestr(readme_name, readme_text)
    return out_zip


def main() -> None:
    DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)
    sync_www(ROOT / 'apps' / 'desktop' / 'www')
    sync_www(ROOT / 'apps' / 'mobile' / 'www')

    android_readme = (
        'Agrofy Android App (PWA + Capacitor Project)\n'
        '============================================\n\n'
        'Instant Install on Android (No SDK Needed):\n'
        '1. Open the Agrofy site in Google Chrome or Microsoft Edge on Android.\n'
        '2. Tap "Get App" -> "Install App Now" (or Chrome Menu -> Install app).\n\n'
        'Build a Native .apk with Capacitor & Android Studio:\n'
        '1. Install Node.js 20+, JDK 17, and Android Studio / Android SDK.\n'
        '2. cd agrofy-android\n'
        '3. npm install\n'
        '4. npx cap add android && npx cap sync android\n'
        '5. npx cap open android (or cd android && ./gradlew assembleDebug)\n'
    )

    ios_readme = (
        'Agrofy iOS App (Safari PWA + Capacitor Xcode Project)\n'
        '=====================================================\n\n'
        'Instant Install on iPhone / iPad (No Mac Needed):\n'
        '1. Open the Agrofy site in Safari on iOS.\n'
        '2. Tap the Share button -> "Add to Home Screen" -> Tap "Add".\n\n'
        'Build a Native .ipa with Capacitor & Xcode (Requires macOS):\n'
        '1. cd agrofy-ios\n'
        '2. npm install\n'
        '3. npx cap add ios && npx cap sync ios\n'
        '4. npx cap open ios (archive & sign in Xcode)\n'
    )

    built = [
        build_windows_zip(),
        build_macos_zip(),
        build_mobile_zip('android', 'Agrofy-Android-Project.zip', 'README-Android.txt', android_readme),
        build_mobile_zip('ios', 'Agrofy-iOS-Project.zip', 'README-iOS.txt', ios_readme),
    ]

    for zp in built:
        with zipfile.ZipFile(zp, 'r') as zf:
            names = zf.namelist()
        print(f'{zp.name}: {zp.stat().st_size} bytes ({len(names)} entries)')


if __name__ == '__main__':
    main()

"""
Comic Radar OS - Master Release Builder (build_release.py)
Automates end-to-end compilation, source code protection, and single-file DMG packaging.
Usage:
    python3 tools/build_release.py
"""
import os
import sys
import shutil
import hashlib
import subprocess
import time

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST_DIR = os.path.join(PROJECT_ROOT, "dist")
BUILD_DIR = os.path.join(PROJECT_ROOT, "build")
SPEC_PATH = os.path.join(PROJECT_ROOT, "tools", "ComicRadarOS.spec")
DMG_SCRIPT = os.path.join(PROJECT_ROOT, "tools", "package_dmg.sh")


def compute_sha256(filepath: str) -> str:
    h = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(8192):
            h.update(chunk)
    return h.hexdigest()


def run_command(cmd, desc: str):
    print(f"\n[Builder] {desc}...")
    start = time.time()
    res = subprocess.run(cmd, cwd=PROJECT_ROOT, shell=isinstance(cmd, str))
    duration = time.time() - start
    if res.returncode != 0:
        print(f"[Builder] ERROR: {desc} failed with exit code {res.returncode}")
        sys.exit(res.returncode)
    print(f"[Builder] ✓ {desc} completed in {duration:.1f}s")


def main():
    print("=" * 65)
    print(" 🚀 COMIC RADAR OS - PRODUCTION STANDALONE RELEASE BUILDER")
    print("=" * 65)

    # 1. Clean previous builds
    print("\n[Builder] Cleaning previous build artifacts...")
    for d in [BUILD_DIR, DIST_DIR]:
        if os.path.exists(d):
            shutil.rmtree(d)
            print(f"[Builder] Removed: {os.path.basename(d)}/")

    # 2. Run PyInstaller Compilation
    cache_dir = os.path.join(BUILD_DIR, "cache")
    os.makedirs(cache_dir, exist_ok=True)
    os.environ["PYINSTALLER_CONFIG_DIR"] = cache_dir

    cmd = [
        sys.executable, "-m", "PyInstaller",
        "--clean",
        "--noconfirm",
        SPEC_PATH
    ]
    run_command(cmd, "Compiling Python source into standalone native macOS .app")

    app_path = os.path.join(DIST_DIR, "Comic Radar OS.app")
    if not os.path.isdir(app_path):
        print(f"[Builder] ERROR: Expected {app_path} not found.")
        sys.exit(1)

    # 3. Verify No Plaintext Python Code Remains Exposed
    py_files = []
    for root, _, files in os.walk(app_path):
        for file in files:
            if file.endswith(".py") and not file.endswith(".pyc"):
                py_files.append(os.path.join(root, file))

    if py_files:
        print(f"[Builder] Warning: Found {len(py_files)} uncompiled .py files in app bundle.")
    else:
        print("[Builder] ✓ Source code integrity verified: 0 plaintext .py files exposed.")

    # 4. Package into Single-File .dmg
    run_command(f"bash '{DMG_SCRIPT}'", "Packaging into drag-and-drop .dmg disk image")

    # 5. Output Summary
    dmg_files = [f for f in os.listdir(DIST_DIR) if f.endswith(".dmg")]
    if dmg_files:
        dmg_path = os.path.join(DIST_DIR, dmg_files[0])
        size_mb = os.path.getsize(dmg_path) / (1024 * 1024)
        checksum = compute_sha256(dmg_path)

        print("\n" + "=" * 65)
        print(" 🎉 STANDALONE RELEASE READY FOR DISTRIBUTION")
        print("=" * 65)
        print(f" File:     {dmg_path}")
        print(f" Size:     {size_mb:.1f} MB")
        print(f" SHA256:   {checksum}")
        print("=" * 65)
        print("\nCustomers can double-click this single .dmg file and drag")
        print("Comic Radar OS directly into their Applications folder.")


if __name__ == "__main__":
    main()

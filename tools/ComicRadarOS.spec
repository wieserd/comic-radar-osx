# -*- mode: python ; coding: utf-8 -*-
import os
import sys

block_cipher = None
project_root = os.path.abspath(SPECPATH + "/..")

added_files = [
    (os.path.join(project_root, "templates"), "templates"),
    (os.path.join(project_root, "static"), "static"),
    (os.path.join(project_root, "data"), "data"),
]

hidden_imports = [
    "uvicorn",
    "uvicorn.logging",
    "uvicorn.loops",
    "uvicorn.loops.auto",
    "uvicorn.protocols",
    "uvicorn.protocols.http",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.websockets",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.lifespan",
    "uvicorn.lifespan.on",
    "webview",
    "webview.platforms.cocoa",
    "sqlite3",
    "jinja2",
    "fastapi",
    "pydantic",
    "starlette",
    "server",
    "server.routes",
    "engines",
    "db",
    "scrapers"
]

a = Analysis(
    [os.path.join(project_root, "desktop_app.py")],
    pathex=[project_root],
    binaries=[],
    datas=added_files,
    hiddenimports=hidden_imports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=["tkinter", "matplotlib", "scipy", "pytest"],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="ComicRadarOS",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)

coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name="ComicRadarOS",
)

app = BUNDLE(
    coll,
    name="Comic Radar OS.app",
    icon=os.path.join(project_root, "tools", "Comic Radar OS.app", "Contents", "Resources", "AppIcon.icns"),
    bundle_identifier="com.comicradar.desktop",
    info_plist={
        "CFBundleName": "Comic Radar OS",
        "CFBundleDisplayName": "Comic Radar OS",
        "CFBundleVersion": "2.0.0",
        "CFBundleShortVersionString": "2.0.0",
        "NSHighResolutionCapable": "True",
        "LSMinimumSystemVersion": "10.15",
    },
)

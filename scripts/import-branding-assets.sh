#!/usr/bin/env bash
# Importiert und verifiziert vier vom Projekt bereitgestellte, unveränderte Logos.
# Aufruf: bash scripts/import-branding-assets.sh /pfad/zu/inklulearn-branding-git-assets.zip
set -euo pipefail
if [ "$#" -ne 1 ] || [ ! -f "$1" ]; then
  echo "Verwendung: bash scripts/import-branding-assets.sh /pfad/zu/inklulearn-branding-git-assets.zip" >&2
  exit 2
fi
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
archive="$(realpath "$1")"
cd "$root"
command -v unzip >/dev/null || { echo "unzip fehlt" >&2; exit 1; }
command -v sha256sum >/dev/null || { echo "sha256sum fehlt" >&2; exit 1; }
mkdir -p public/assets/branding
names=(
  "public/assets/branding/inklulearn-ai.png"
  "public/assets/branding/thm-logo.png"
  "public/assets/branding/eu-cofunded-de-horizontal.jpg"
  "public/assets/branding/eu-cofunded-de-vertical.jpg"
)
hashes=(
  "6d52bf51605bd3502b18081a26a69246dc36bc18dd682ed8e0838b75c16c0eb1"
  "73123af53f41c0eb3f1d2e599e6c41bf0181e8b440a90aab557b45c631aab7e1"
  "75b6b83f5cf79604e847df49169c5436b68fcd37f2755ed4b5b89c53fa017bff"
  "3d6ff212f2ecbd7d94a2cf3bcc5c75c99062c04163aad3c7be6a377be43495ac"
)
# Nur die vier erwarteten Einträge extrahieren; keine beliebigen ZIP-Pfade.
for i in "${!names[@]}"; do
  name="${names[$i]}"
  tmp="$(mktemp "$root/public/assets/branding/.import.XXXXXXXX")"
  trap 'rm -f "$tmp"' EXIT
  if ! unzip -p "$archive" "$name" > "$tmp"; then
    echo "ZIP-Eintrag fehlt oder konnte nicht gelesen werden: $name" >&2
    exit 1
  fi
  got="$(sha256sum "$tmp" | cut -d ' ' -f 1)"
  if [ "$got" != "${hashes[$i]}" ]; then
    echo "SHA-256-Prüfung fehlgeschlagen: $name" >&2
    exit 1
  fi
  mv -f "$tmp" "$name"
  trap - EXIT
  echo "OK: $name"
done
echo "Alle vier Original-Assets unverändert importiert und geprüft."
echo "Nächster Schritt: git add public/assets/branding && git commit ..."

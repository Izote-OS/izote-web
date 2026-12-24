#!/usr/bin/env python3
"""Auditoría automatizada de seguridad, CSP e integridad para izote-web."""

from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_HEADERS = (
    "Content-Security-Policy:",
    "Strict-Transport-Security:",
    "X-Content-Type-Options: nosniff",
    "X-Frame-Options: DENY",
    "Referrer-Policy:",
    "Permissions-Policy:",
    "Cross-Origin-Opener-Policy: same-origin",
    "Cross-Origin-Resource-Policy: same-origin",
)

DANGEROUS_JS_PATTERNS = (
    (re.compile(r"\.innerHTML\b"), "Uso de innerHTML (prefiere textContent / createElement)"),
    (re.compile(r"\.outerHTML\b"), "Uso de outerHTML"),
    (re.compile(r"\bdocument\.write\s*\("), "Uso de document.write"),
    (re.compile(r"\beval\s*\("), "Uso de eval()"),
    (re.compile(r"\bnew\s+Function\s*\("), "Uso de new Function()"),
)

SECRET_PATTERNS = (
    (re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"), "Posible llave privada expuesta"),
    (re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,}\b"), "Posible token de GitHub expuesto"),
    (re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b"), "Posible fine-grained PAT de GitHub expuesto"),
    (re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "Posible AWS Access Key expuesta"),
)


class HTMLSecurityAuditor(HTMLParser):
    def __init__(self, rel_path: str) -> None:
        super().__init__(convert_charrefs=True)
        self.rel_path = rel_path
        self.errors: list[str] = []
        self.in_script = False
        self.in_style = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        line = self.getpos()[0]

        for name in attr_map:
            if name.startswith("on"):
                self.errors.append(
                    f"{self.rel_path}:{line}: atributo inline prohibido '{name}' en <{tag}>"
                )
            if name == "style":
                self.errors.append(
                    f"{self.rel_path}:{line}: atributo inline 'style' prohibido en <{tag}> (incompatibilidad CSP)"
                )

        if tag == "script":
            src = attr_map.get("src", "").strip()
            if not src:
                self.errors.append(f"{self.rel_path}:{line}: <script> inline prohibido")
                self.in_script = True
            elif src.startswith(("http://", "https://", "//")):
                self.errors.append(
                    f"{self.rel_path}:{line}: script externo prohibido '{src}' (solo scripts locales)"
                )
            elif src.startswith("/"):
                target = ROOT / src.lstrip("/")
                if not target.is_file():
                    self.errors.append(f"{self.rel_path}:{line}: script local inexistente '{src}'")

        if tag == "style":
            self.errors.append(f"{self.rel_path}:{line}: etiqueta <style> inline prohibida")
            self.in_style = True

        if tag == "a" and attr_map.get("target") == "_blank":
            rel_tokens = set(attr_map.get("rel", "").lower().split())
            if not {"noopener", "noreferrer"}.issubset(rel_tokens):
                self.errors.append(
                    f"{self.rel_path}:{line}: enlace target='_blank' sin rel='noopener noreferrer'"
                )

        for ref_attr in ("href", "src"):
            val = attr_map.get(ref_attr, "").strip()
            if val.startswith("/") and not val.startswith("//"):
                clean = val.split("#", 1)[0].split("?", 1)[0]
                if clean and clean != "/":
                    target = ROOT / clean.lstrip("/")
                    if not target.exists():
                        self.errors.append(
                            f"{self.rel_path}:{line}: recurso local inexistente '{clean}'"
                        )

    def handle_data(self, data: str) -> None:
        if self.in_script and data.strip():
            line = self.getpos()[0]
            self.errors.append(f"{self.rel_path}:{line}: contenido dentro de <script> inline")

    def handle_endtag(self, tag: str) -> None:
        if tag == "script":
            self.in_script = False
        if tag == "style":
            self.in_style = False


def check_html_files(errors: list[str]) -> None:
    html_files = sorted(ROOT.glob("*.html"))
    if not html_files:
        errors.append("No se encontraron archivos HTML en la raíz del proyecto.")
        return

    for html_file in html_files:
        rel = html_file.relative_to(ROOT).as_posix()
        content = html_file.read_text(encoding="utf-8")
        auditor = HTMLSecurityAuditor(rel)
        auditor.feed(content)
        auditor.close()
        errors.extend(auditor.errors)


def check_js_files(errors: list[str]) -> None:
    for js_file in sorted((ROOT / "assets" / "js").glob("*.js")):
        rel = js_file.relative_to(ROOT).as_posix()
        content = js_file.read_text(encoding="utf-8")
        for pattern, message in DANGEROUS_JS_PATTERNS:
            if pattern.search(content):
                errors.append(f"{rel}: {message}")


def check_headers_file(errors: list[str]) -> None:
    headers_file = ROOT / "_headers"
    if not headers_file.is_file():
        errors.append("Falta el archivo '_headers' para Cloudflare Workers.")
        return

    content = headers_file.read_text(encoding="utf-8")
    for required in REQUIRED_HEADERS:
        if required not in content:
            errors.append(f"_headers: falta cabecera obligatoria '{required}'")

    if "'unsafe-inline'" in content or "'unsafe-eval'" in content:
        errors.append("_headers: CSP no debe incluir 'unsafe-inline' ni 'unsafe-eval'")


def check_security_txt(errors: list[str]) -> None:
    sec_file = ROOT / ".well-known" / "security.txt"
    if not sec_file.is_file():
        errors.append("Falta '.well-known/security.txt'.")
        return

    content = sec_file.read_text(encoding="utf-8")
    if "Contact:" not in content:
        errors.append(".well-known/security.txt: falta campo 'Contact:'")

    match = re.search(r"^Expires:\s*(.+)$", content, re.MULTILINE)
    if not match:
        errors.append(".well-known/security.txt: falta campo 'Expires:'")
    else:
        raw_date = match.group(1).strip()
        try:
            expires = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
            if expires <= datetime.now(timezone.utc):
                errors.append(f".well-known/security.txt: fecha Expires vencida ({raw_date})")
        except ValueError:
            errors.append(f".well-known/security.txt: formato de fecha Expires inválido ({raw_date})")


def check_metadata_files(errors: list[str]) -> None:
    manifest = ROOT / "site.webmanifest"
    if not manifest.is_file():
        errors.append("Falta 'site.webmanifest'.")
    else:
        try:
            json.loads(manifest.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"site.webmanifest: JSON inválido ({exc})")

    sitemap = ROOT / "sitemap.xml"
    if not sitemap.is_file():
        errors.append("Falta 'sitemap.xml'.")
    else:
        try:
            ET.fromstring(sitemap.read_text(encoding="utf-8"))
        except ET.ParseError as exc:
            errors.append(f"sitemap.xml: XML inválido ({exc})")

    for doc in ("README.md", "LICENSE", "SECURITY.md", "CONTRIBUTING.md", "CODE_OF_CONDUCT.md"):
        if not (ROOT / doc).is_file():
            errors.append(f"Falta archivo formal obligatorio '{doc}'.")


def check_secrets(errors: list[str]) -> None:
    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue
        if ".git" in path.parts or path == Path(__file__).resolve():
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        rel = path.relative_to(ROOT).as_posix()
        for pattern, message in SECRET_PATTERNS:
            if pattern.search(text):
                errors.append(f"{rel}: {message}")


def main() -> int:
    errors: list[str] = []
    check_html_files(errors)
    check_js_files(errors)
    check_headers_file(errors)
    check_security_txt(errors)
    check_metadata_files(errors)
    check_secrets(errors)

    if errors:
        print("Auditoría de seguridad FALLIDA:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print("Auditoría de seguridad e integridad aprobada sin errores.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

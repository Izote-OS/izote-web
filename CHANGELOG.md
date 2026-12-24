# Changelog

Todos los cambios relevantes en **izote-web** se documentarán en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y este proyecto sigue [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

### Added
- Landing page oficial de Izote OS 26.04 LTS (`index.html`) con vista previa interactiva de escritorio GNOME, selector de perfiles y cambio de tema claro/oscuro persistente.
- Hoja de estilos propia (`assets/css/styles.css`), script modular (`assets/js/main.js`) y favicon vectorial (`assets/img/favicon.svg`) sin dependencias de scripts externos.
- Página personalizada de error `404.html`.
- Cabeceras de seguridad HTTP para Cloudflare Workers (`_headers`) con CSP estricta, HSTS, `X-Frame-Options`, `Permissions-Policy`, `COOP` y `CORP`.
- Archivo de divulgación responsable `/.well-known/security.txt` (RFC 9116), `robots.txt`, `sitemap.xml` y `site.webmanifest`.
- Documentación formal del proyecto (`README.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `LICENSE`).
- Plantillas de GitHub (Issues, Pull Request, `CODEOWNERS`), `dependabot.yml`, auditoría automatizada (`scripts/security-check.py`) y workflows de CI/CD y CodeQL.

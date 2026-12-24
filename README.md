# Izote OS — Sitio Web Oficial (`izote-web`)

[![CI & Security Audit](https://github.com/Izote-OS/izote-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Izote-OS/izote-web/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Izote-OS/izote-web/actions/workflows/codeql.yml/badge.svg)](https://github.com/Izote-OS/izote-web/actions/workflows/codeql.yml)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-2D6A4F.svg)](./LICENSE)
[![Despliegue: Cloudflare Workers](https://img.shields.io/badge/Despliegue-Cloudflare%20Workers-F38020.svg)](https://izoteos.org)

Código fuente del sitio web oficial de **Izote OS** — [izoteos.org](https://izoteos.org).

> **Izote OS** es una distribución Linux moderna basada en Ubuntu 26.04 LTS, con escritorio GNOME pulido, sin Snaps por defecto, Flatpak (Flathub) integrado y diseñada en México para toda Latinoamérica.

---

## Arquitectura y principios técnicos

Este repositorio está diseñado como un **sitio estático sin dependencias de ejecución en JavaScript de terceros** (*zero-runtime-dependency*):

- **Sin scripts externos no fijados**: los estilos y el JavaScript viven localmente en `assets/`, evitando riesgos de cadena de suministro (*supply chain*) y eliminando el uso de CDNs de compilación en tiempo de ejecución.
- **Content Security Policy (CSP) estricta**: no existe código `<script>` inline ni manejadores `on*=` en HTML. Toda interacción se vincula mediante `addEventListener` y manipulación segura del DOM (`textContent`, sin `innerHTML`).
- **Cabeceras de seguridad listas para producción**: configuradas de forma nativa para Cloudflare Workers mediante [`_headers`](./_headers).
- **Accesibilidad y SEO**: navegación por teclado, enlace *skip-to-content*, soporte para `prefers-reduced-motion`, metadatos Open Graph, `robots.txt`, `sitemap.xml`, `site.webmanifest` y página personalizada [`404.html`](./404.html).

## Estructura del repositorio

```text
izote-web/
├── .github/
│   ├── ISSUE_TEMPLATE/         # Plantillas estructuradas de issues (bugs, mejoras)
│   ├── workflows/              # Pipelines de CI, auditoría de seguridad y CodeQL
│   ├── CODEOWNERS              # Propietarios obligatorios para revisión de cambios críticos
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml          # Actualizaciones automáticas de GitHub Actions
├── .well-known/
│   └── security.txt            # Contacto de divulgación responsable (RFC 9116)
├── assets/
│   ├── css/styles.css          # Hoja de estilos principal (tema claro/oscuro)
│   ├── img/favicon.svg         # Identidad vectorial Izote OS
│   └── js/main.js              # Interactividad desacoplada y segura
├── scripts/
│   └── security-check.py       # Verificador automatizado de higiene HTML/JS/CSP
├── _headers                    # Cabeceras HTTP de seguridad para Cloudflare Workers
├── 404.html                    # Página personalizada de error 404
├── index.html                  # Landing page principal
├── robots.txt                  # Directivas para rastreadores web
├── sitemap.xml                 # Mapa del sitio para motores de búsqueda
├── site.webmanifest            # Metadatos Web App Manifest
├── CHANGELOG.md                # Historial de cambios
├── CODE_OF_CONDUCT.md          # Código de conducta de la comunidad
├── CONTRIBUTING.md             # Guía para colaboradores
├── LICENSE                     # Licencia MIT
├── README.md                   # Este documento
└── SECURITY.md                 # Política de seguridad y divulgación
```

## Desarrollo y vista previa local

No se requiere instalar dependencias ni procesos de compilación. Puedes servir el sitio localmente con Python 3:

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080` en tu navegador.

### Ejecutar auditoría local de seguridad y calidad

```bash
python3 scripts/security-check.py
```

Este script valida que no existan scripts externos, código inline, usos inseguros de `innerHTML`, enlaces `target="_blank"` sin `noopener noreferrer`, ni omisiones en `_headers` o `.well-known/security.txt`.

## Despliegue en Cloudflare Workers

Configuración en el panel de **Cloudflare Workers (Static Assets / Workers Builds)**:

| Parámetro | Valor |
| --- | --- |
| Repositorio | `Izote-OS/izote-web` |
| Rama de producción | `main` |
| Comando de compilación (*Build command*) | *(vacío)* |
| Comando de despliegue (*Deploy command*) | `npx wrangler deploy` |
| Directorio raíz (*Root directory*) | `/` |
| Dominio personalizado | `izoteos.org` |

Cloudflare Workers aplica automáticamente las reglas definidas en [`_headers`](./_headers) y sirve [`404.html`](./404.html) ante rutas inexistentes.

## Seguridad

- Consulta nuestra política completa en [`SECURITY.md`](./SECURITY.md) y en [`/.well-known/security.txt`](./.well-known/security.txt).
- **No publiques vulnerabilidades en issues públicos.** Usa [GitHub Private Vulnerability Reporting](https://github.com/Izote-OS/izote-web/security/advisories/new).
- Recomendaciones adicionales para administradores del repositorio en GitHub:
  - Activar **Branch Protection / Rulesets** en `main` (requerir Pull Request, revisión de `CODEOWNERS` y checks de CI aprobados).
  - Activar **Secret Scanning**, **Push Protection** y **Private Vulnerability Reporting** en *Settings → Code security*.
  - Activar **DNSSEC**, **Always Use HTTPS** y **TLS 1.3** en Cloudflare para `izoteos.org`.

## Ecosistema Izote OS

| Repositorio | Descripción |
| --- | --- |
| [`izote-iso`](https://github.com/Izote-OS/izote-iso) | Scripts reproducibles de `live-build` y pipelines CI/CD para construir la imagen ISO. |
| [`izote-desktop`](https://github.com/Izote-OS/izote-desktop) | Metapaquete `.deb` con ajustes de GNOME, identidad visual e *Izote Welcome*. |
| [`izote-web`](https://github.com/Izote-OS/izote-web) | Sitio web oficial desplegado en Cloudflare Workers (`izoteos.org`). |
| [`izote-ops`](https://github.com/Izote-OS/izote-ops) | Automatización diaria de boletines de seguridad Ubuntu (USN) y changelogs. |

## Contribuir

¡Las contribuciones son bienvenidas! Lee [`CONTRIBUTING.md`](./CONTRIBUTING.md) y [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) antes de abrir un Pull Request.

## Licencia

Distribuido bajo la licencia **MIT**. Consulta el archivo [`LICENSE`](./LICENSE) para más detalles.

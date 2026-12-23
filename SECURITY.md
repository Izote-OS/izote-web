# Política de Seguridad — Izote OS (`izote-web`)

La seguridad de las personas que visitan **izoteos.org** y descargan imágenes de **Izote OS** es prioritaria. Agradecemos a investigadores y miembros de la comunidad que reportan vulnerabilidades de manera responsable.

## Versiones soportadas

Este repositorio publica de forma continua el sitio estático desde la rama principal (`main`):

| Rama / Versión | Estado de soporte |
| --- | --- |
| `main` (producción en `izoteos.org`) | Soportada activamente |
| Ramas anteriores / forks | Sin soporte oficial |

## Cómo reportar una vulnerabilidad

**Por favor, no abras un issue público** para reportar problemas de seguridad.

Utiliza cualquiera de los siguientes canales privados:

1. **GitHub Private Vulnerability Reporting (preferido):**
   [Crear un aviso de seguridad privado](https://github.com/Izote-OS/izote-web/security/advisories/new)
2. **Correo electrónico de seguridad:**
   `security@izoteos.org` (ver [`/.well-known/security.txt`](./.well-known/security.txt))

### Qué incluir en tu reporte

- Descripción clara de la vulnerabilidad y su impacto potencial.
- URL, archivo o línea afectada.
- Pasos reproducibles o prueba de concepto (PoC).
- Cualquier mitigación sugerida (opcional).

## Tiempos de respuesta estimados

- **Acuse de recibo:** dentro de las primeras **48 horas**.
- **Evaluación inicial y clasificación:** dentro de **5 días hábiles**.
- **Corrección y divulgación coordinada:** según severidad (crítica/alta en el menor plazo posible; divulgación pública solo tras desplegar la corrección).

## Alcance de seguridad de este repositorio

Este repositorio implementa controles preventivos por diseño:

- **Sin ejecución de scripts de terceros**: ningún CDN externo de JavaScript.
- **Content Security Policy (CSP) estricta** definida en [`_headers`](./_headers) sin `'unsafe-inline'` ni `'unsafe-eval'`.
- **Cabeceras de endurecimiento HTTP**: `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `COOP` y `CORP`.
- **Integridad en CI/CD**: flujos de GitHub Actions con permisos mínimos (`contents: read`), verificación automatizada de higiene web (`scripts/security-check.py`), análisis estático con CodeQL y actualizaciones vía Dependabot.

## Integridad de descargas (ISO)

Cuando se publiquen las imágenes ISO oficiales de Izote OS:

- Toda descarga oficial se enlazará únicamente bajo HTTPS en dominios verificados del proyecto (`izoteos.org` o releases firmados en `github.com/izote-os`).
- Se publicarán sumas de verificación **SHA-256** (y firmas criptográficas en lanzamientos estables) para validar la integridad antes de escribir el medio USB.

# Guía de Contribución — `izote-web`

¡Gracias por tu interés en mejorar el sitio web oficial de **Izote OS**!

## Flujo de trabajo

1. Haz un **fork** del repositorio y clónalo en tu equipo.
2. Crea una rama descriptiva desde `main`:
   ```bash
   git checkout -b feat/mejora-seccion-descargas
   ```
3. Realiza tus cambios siguiendo las normas técnicas y de seguridad descritas abajo.
4. Verifica localmente el sitio y ejecuta la auditoría de seguridad:
   ```bash
   python3 scripts/security-check.py
   python3 -m http.server 8080
   ```
5. Usa commits claros siguiendo [Conventional Commits](https://www.conventionalcommits.org/es/):
   - `feat:` nueva característica o sección
   - `fix:` corrección de error visual, de enlace o funcional
   - `security:` mejora de cabeceras, CSP o endurecimiento
   - `docs:` cambios en documentación
   - `chore:` mantenimiento, CI/CD o configuración
6. Abre un **Pull Request** completando la plantilla correspondiente.

## Estándares técnicos y de seguridad (obligatorios)

Para mantener la postura de seguridad A+ de `izoteos.org`, todos los cambios deben respetar estas reglas:

- **Sin scripts externos ni CDNs de JS**: no agregues etiquetas `<script src="https://...">`.
- **Sin JavaScript ni estilos inline**: no uses `<script>...</script>`, atributos `onclick=""`, ni atributos `style=""` en HTML; todo va en `assets/js/main.js` y `assets/css/styles.css`.
- **DOM seguro**: evita `innerHTML`, `outerHTML`, `document.write` y `eval`. Usa `textContent` y `document.createElement`.
- **Enlaces externos seguros**: todo enlace con `target="_blank"` debe incluir `rel="noopener noreferrer"`.
- **Accesibilidad**: mantén contraste adecuado en modo claro y oscuro, etiquetas `aria-*` correctas y navegación por teclado.
- **Formato**: respeta las reglas de `.editorconfig` (UTF-8, LF, 2 espacios, salto de línea final).
- **Sin secretos**: nunca subas credenciales, tokens ni archivos `.env`.

## Código de conducta

Al participar en este proyecto aceptas respetar nuestro [Código de Conducta](./CODE_OF_CONDUCT.md).

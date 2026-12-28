# Muebles Cambalache

Sitio web de Muebles Cambalache: muebles y taller de tapicería en Chía, Cundinamarca.

**Web:** https://miguelkometa03-hue.github.io/Muebles-Cambalache/

## Contacto

- WhatsApp: +57 312 549 6364
- Dirección: Cr. 11 # 12-50, Chía, Cundinamarca
- Lunes a viernes: 8:00 a. m. a 6:00 p. m.
- Domingo (horario especial): 2:00 a 6:00 p. m.
- Sábado: cerrado

## Qué incluye

- Catálogo de 19 fotos con filtro por categoría
- Cotización por WhatsApp (botones y formulario)
- Servicios de tapicería y restauración

## Archivos

- `index.html`: la página completa (HTML, estilos y código)
- `catalogo.jpg`: hoja de catálogo (botón "Abrir catálogo")
- `img/`: fondo de portada, emblema y fotos del catálogo

## Cómo editar

- **Contacto y horario:** al final de `index.html`, en el bloque `NEGOCIO`. El horario también está en este README.
- **Productos:** cada uno es un bloque `<article>` en la sección `catalogo`. Sube la foto a `img/` y copia un bloque. Actualiza también la lista `servicio` del formulario y el contador de referencias.
- **Precios y descripciones:** aún no están publicados.

## Publicación

GitHub Pages, con GitHub Actions (`.github/workflows/pages.yml`). Cada cambio en `main` se publica solo.

## Administrador

Panel en `admin.html`: dashboard, clientes, catálogo y precios, videos y archivos.

Los datos viven en Supabase (proyecto Shield sheep, tablas `mc_*` y almacenamiento `mc-archivos`). Para dar acceso a alguien: crear el usuario en Supabase (Authentication → Users) y agregar su id a la tabla `mc_admins`.

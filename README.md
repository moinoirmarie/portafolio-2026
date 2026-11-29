# Andrea Blasco — Portafolio

Sitio estático en HTML, CSS y JavaScript, sin compilación. Red Hat Mono para títulos y Outfit para textos, cargadas desde Google Fonts con fuentes de respaldo.

## Edición local

Abre la carpeta del repositorio en VS Code y ejecuta Live Server desde `index.html`. Trabaja en `develop` y reserva `main` para producción.

## Dónde editar

- `index.html`: navegación, introducciones, biografía y contacto.
- `css/styles.css`: tokens visuales, componentes y responsive.
- `js/content.js`: perfil, proyectos, imágenes, demoreel, publicaciones y cronología.
- `js/main.js`: renderizado, filtros y navegación por hash.
- `assets/images/`: recursos por disciplina; `assets/documents/`: CV en PDF.

## Imágenes: especificaciones de exportación

| Recurso | Proporción | Tamaño recomendado (px) | Peso objetivo |
|---|---|---|---|
| Inicio | 4:3 | 1200 × 900 | 150–250 KB |
| Diseño y audiovisual, tarjetas | 16:10 | 1600 × 1000 | 200–350 KB |
| Diseño destacado | 16:7 | 2240 × 980 | 300–500 KB |
| Fotogramas | Original | Hasta 1920 de ancho | 150–350 KB |
| Interfaces y diagramas | Original | 1600–2400 de ancho | 200–500 KB |
| Retrato | 4:5 | 1200 × 1500 | 150–300 KB |
| Poster del demoreel | 16:9 | 1920 × 1080 | 200–350 KB |
| Instagram | Original | Gestionado por Instagram | No aplica |

Los tamaños y pesos son objetivos de exportación, no límites técnicos. No amplíes originales pequeños artificialmente. Usa WebP (preferente), JPEG para fotografía, PNG si necesitas transparencia o precisión sin pérdida, SVG para gráficos vectoriales propios. Exporta en sRGB y elimina metadatos privados. Para capturas con texto pequeño, prioriza legibilidad sobre peso.

Las tarjetas usan `object-fit: cover` con recorte centrado; deja margen alrededor de rostros, texto y elementos importantes. El proyecto destacado pasa de 16:7 a 16:10 cuando queda solo tras filtrar. Las imágenes de detalle conservan su proporción (`contain`), con altura máxima de 65vh; no fuerces el recorte de fotogramas. Una misma portada se reutiliza en tarjeta y detalle. El retrato se reutiliza en Inicio y Sobre mí. Usa nombres en minúsculas, sin espacios ni tildes, y rutas relativas sin `/` inicial. GitHub Pages distingue mayúsculas y minúsculas.

Ejemplo de sustitución en `content.js`:

```js
"image": "assets/images/design/rsistanc/portada.webp",
"alt": "Interfaces móviles y web de RSISTANC Studio",
"placeholder": false
```

Describe el contenido visual relevante en `alt`; usa texto vacío solo para imágenes decorativas. `ratio` modifica la variable CSS de proporción en el renderizador, pero no sustituye las proporciones fijas de las tarjetas actuales.

## Contenidos

### Diseño

Duplica un objeto de `designs` con un `id` único, título, subtítulo, descripción, portada, roles, `professionalContext` y `categories` (claves de `designContexts` y `designCategories`). `sections` admite `{title, text, images: [{image, alt}]}`; `gallery` admite objetos de imagen. `featured: true` ocupa la fila completa cuando hay más de un resultado. `url` enlaza al sitio público. `designDrafts` no se renderiza. No publiques información interna de clientes.

### Audiovisual

Duplica un objeto de `films`, conserva los arreglos `collaboration`, `roles`, `credits`, `sections` y `gallery`, aunque estén vacíos. Completa `id`, `title`, `year`, `genre`, `format`, `duration`, `description`, `image` y `alt`. Los filtros se generan desde `genre`. `requestAccess: false` oculta el CTA; en otro caso se muestra. `filmContactEmail` define el correo de solicitud. No guardes enlaces privados de películas en el código ni en el historial de Git; restringe los permisos de Drive.

El demoreel admite `embed` (URL de reproductor público) o `file` (MP4 local, preferentemente H.264/AAC), `poster` y `url` (enlace público opcional). `embed` tiene prioridad sobre `file`. El poster se utiliza en video local o en el estado provisional, no controla el poster de un iframe externo. Recomiendo 1080p y alojamiento externo para evitar archivos pesados. No hay reproducción automática.

### Ilustración

`drawings` contiene objetos `{url, title, visible}`. Usa enlaces públicos individuales de Instagram `/p/` o `/reel/`; solo `visible: true` se muestra. El orden del arreglo determina el orden de la galería. `illustrationInstagram` define el perfil. Instagram controla el tamaño interno y la disponibilidad de sus embeds; no hay sincronización automática. La galería tiene dos columnas y pasa a una a 900 px.

### Perfil y CV

En `profile`, configura `portrait`, `email` (sin mailto:), `linkedin`, `instagram`, `cvDesign` y `cvFilm`. Guarda los PDF en `assets/documents/` y usa rutas relativas. Los botones sin datos se deshabilitan. `timeline` admite múltiples categorías y orden automático por fecha de inicio. Consulta la estructura siguiente.

## Sistema de diseño

Tokens en `:root` de `css/styles.css`:

| Token | Valor | Uso |
|---|---|---|
| `--paper` | #f5f1e9 | Fondo |
| `--ink` | #292a28 | Texto principal |
| `--muted` | #64665d | Texto secundario |
| `--line` | #d8d3c9 | Bordes y divisores |
| `--green` | #d5ddce | CTA destacado |
| `--accent` | #65765d | Acento |
| `--accent-hover` | #53684e | Foco y acento oscuro |
| `--surface` | #ebe7de | Superficie secundaria |
| `--radius-media` | 4px | Imágenes y reproductores |
| `--radius-panel` | 12px | Paneles y diálogo |
| `--radius-pill` | 999px | CTA, etiquetas y scrollbar |
| `--radius-flat` | 0px | Filtros editoriales y scroll interior |
| `--control-height` | 44px | Altura mínima de CTA y filtros |
| `--control-padding` | 10px 22px | Padding CTA |
| `--focus-ring` | 2px solid accent-hover | Foco de teclado |

Usa `.cta` tanto en enlaces como en botones. La variante `.cta.film-access-cta` conserva el relleno verde y comparte forma, tipografía y dimensiones. Los filtros de Diseño y Audiovisual usan subrayado y `aria-pressed`; el timeline conserva su selección múltiple con checkbox y colores por categoría. No conviertas los filtros en CTA. Los marcadores circulares conservan radio 50%. Los embeds externos pueden imponer sus propios estilos.

Tipografía: cuerpo 16px/1.65, títulos Red Hat Mono con tamaño fluido, filtros 14px, etiquetas 12px. Layout máximo 1240px, padding lateral 5%; separación habitual de tarjetas 24px. Breakpoints existentes: 900px (tablet), 700px (columnas principales y scroll natural del timeline), 600px (eventos del timeline). Respeta foco visible, navegación por teclado y preferencias de movimiento reducido.

## Publicación con GitHub Desktop

1. Selecciona `develop`, revisa los cambios y prueba con Live Server.
2. Crea un commit descriptivo y pulsa Push origin.
3. Para publicar, crea un Pull Request hacia `main` o cambia a `main`, actualiza con Fetch/Pull origin y usa Branch > Merge into current branch para integrar `develop`. Pulsa Push origin.
4. Verifica Settings > Pages: Deploy from a branch, `main`, `/ (root)`. Comprueba Actions y el sitio público.
5. Conserva `develop` y sincronízala con `main` antes de continuar.

## Antes de publicar

- Revisa portadas, créditos, rutas, textos alternativos y peso de imágenes.
- Prueba a 360, 768 y 1440 px, navegación, filtros, scrollbar, foco, CV y enlaces.
- Comprueba demoreel, CTA de correo y disponibilidad de Instagram.
- Revisa permisos y autorización de imágenes y proyectos; no subas secretos, datos de clientes ni enlaces privados.
- Comprueba el despliegue en GitHub Pages y la consola del navegador.

## Timeline: agregar experiencias

Campos: `date` (texto visible), `startDate` y `endDate` (AAAA-MM o AAAA si se desconoce el mes), `types` (array con academic, work, creative, training), `title`, `organization`, `location`, `description`, `visible` (false oculta el registro). Opcionales: `certified` (booleano), `modules` (array de objetos title y teacher), `relatedProjects` (array de objetos label y url, con rutas internas como #diseno/tempus). Las fechas se alinean a la derecha. El orden es descendente por inicio; los registros sin mes se colocan al final de su año y los empates conservan el orden del archivo. Los filtros combinan categorías con lógica O; sin selección se muestran todas las experiencias visibles. El marcador usa la primera categoría. No se publican certificados automáticamente.

La ficha audiovisual admite opcionalmente `period`, `cycle`, `institution` y `curator`. Mantén `requestAccess` para solicitar visualización privada.

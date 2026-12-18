# Oficio — Guía del desarrollador de software

Sitio estático (HTML + CSS + JavaScript, sin dependencias ni build) con todo lo necesario para ser un excelente desarrollador en la era de la IA.

## Ejecutar

```bash
python -m http.server 5173
# abre http://localhost:5173
```

## Estructura

```
index.html                 Estructura, cabecera, buscador
css/styles.css             Diseño (tema claro/oscuro, responsive)
js/core.js                 Registro de módulos y helpers: code(), callout(), cards(), table(), quote()
js/content/*.js            Contenido de los 16 módulos (addModule({...}))
js/roadmap.js              Manifiesto, hábitos y ruta de aprendizaje
js/app.js                  Rutas (#/...), búsqueda (Ctrl+K), progreso (localStorage), resaltado de código
```

## Añadir o editar un módulo

Cada módulo es un objeto `addModule({ id, n, cat, title, tagline, level, time, intro, sections, ai, checklist, resources })`.
Las secciones son `{ id, title, html }` y pueden usar los helpers de `core.js`.
Si cambias CSS o JS, sube el número `?v=` en `index.html` para evitar la caché del navegador.

# Áurea · Frontend

Frontend de la librería Áurea, creado con React y Vite. El diseño sigue `docs/Canvas_Estilo_Visual_Aurea.pdf` y la estructura inicial sigue `docs/Documento_Arquitectura.pdf`.

## Abrir en VS Code

1. En GitHub Desktop, abre **Repository → Open in Visual Studio Code**.
2. En VS Code, abre **Terminal → New Terminal**.
3. Ejecuta `npm install` la primera vez y después `npm run dev`.
4. Abre la dirección local que muestra Vite, normalmente `http://localhost:5173`.

## Pantallas disponibles

- `/catalogo`: búsqueda, filtros y tarjetas de libros.
- `/catalogo/1`: detalle de un libro y cantidad hasta el stock disponible.
- `/carrito`: artículos, cantidades y resumen estimado.
- `/admin`: maqueta del resumen administrativo.
- `/mis-pedidos`, `/mi-cuenta` y `/checkout`: pantallas pendientes de integración.

Mientras `VITE_API_URL` esté vacío, el catálogo usa los ocho libros del canvas. Los datos del panel administrativo y los cálculos del carrito son únicamente de demostración. No se genera un pedido ni se cobra. Cuando exista el backend, crea un archivo `.env` con `VITE_API_URL=http://localhost:PUERTO/api` y conecta los módulos pendientes con sus endpoints. Nunca subas `.env` a GitHub.

## Imágenes de los libros

Guarda las portadas en `public/libros/`. Por ejemplo, agrega `public/libros/don-quijote.jpg` y en el objeto correspondiente de `src/data/librosDemo.js` escribe `imagenUrl: '/libros/don-quijote.jpg',`. La portada se verá tanto en el catálogo como en el detalle y el carrito. Si el libro no tiene `imagenUrl` o la imagen falla, se muestra la portada de color del canvas. Usa nombres de archivo en minúsculas y sin espacios.

## Verificación

```bash
npm run lint
npm run build
npm run format
```

## Capturas sugeridas para mostrar el avance

1. VS Code con el explorador abierto y las carpetas `components`, `pages`, `context` y `services` visibles.
2. La terminal mostrando `npm run dev` y la dirección local.
3. Catálogo completo en el navegador.
4. Búsqueda o filtro de categoría funcionando.
5. Detalle de un libro con cantidad y stock.
6. Carrito con un libro agregado y el resumen.
7. Panel administrativo como maqueta.
8. Vista móvil del catálogo desde las herramientas de desarrollo del navegador.

Para evidencias del curso, utiliza las instrucciones específicas de tu docente si pide otras capturas.

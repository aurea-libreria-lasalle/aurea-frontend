# Áurea · Frontend

Frontend de la librería Áurea, creado con React y Vite. El diseño sigue `docs/Canvas_Estilo_Visual_Aurea.pdf` y la estructura inicial sigue `docs/Documento_Arquitectura.pdf`.

## Abrir en VS Code

1. En GitHub Desktop, abre **Repository → Open in Visual Studio Code**.
2. En VS Code, abre **Terminal → New Terminal**.
3. Ejecuta `npm install` la primera vez y después `npm run dev`.
4. Abre la dirección local que muestra Vite, normalmente `http://localhost:5173`.

## Pantallas disponibles

- `/catalogo`: búsqueda, filtros y tarjetas de libros.
- `/catalogo/:id`: detalle de un libro y cantidad hasta el stock disponible.
- `/registro` y `/login`: formularios de cuenta.
- `/carrito` y `/checkout`: resumen del carrito y formulario de compra.
- `/mi-cuenta`, `/direcciones` y `/mis-pedidos`: datos y pedidos del cliente.
- `/admin`: resumen, productos, categorías y pedidos para administración.

## Estado de la integración

Mientras `VITE_API_URL` esté vacío, el catálogo y las listas de productos y categorías se muestran sin datos. El panel administrativo conserva cifras y pedidos de ejemplo en otras secciones. Las demás pantallas permiten revisar su diseño y el carrito funciona localmente, aunque no hay libros para agregar. Los formularios avisan que no pueden guardar datos. No se crea un usuario, un pedido ni un cobro real.

Cuando el equipo entregue la API, crea un archivo `.env` con `VITE_API_URL=http://localhost:PUERTO/api`. Confirma con el equipo los nombres de rutas, campos, respuestas y roles antes de dar por terminada la integración. Los archivos de `src/services/` contienen las llamadas propuestas y son el lugar donde se ajusta el contrato. Nunca subas `.env` a GitHub.

El código usa componentes de React, `useState`, `useEffect`, `useContext`, `fetch` y `async/await`, igual que el proyecto trabajado en clase. Se separaron páginas, componentes y servicios para poder encontrar cada parte en VS Code.

## Imágenes de los libros

Guarda las portadas en `public/libros/`. Por ejemplo, agrega `public/libros/don-quijote.jpg` y haz que la API devuelva `imagenUrl: '/libros/don-quijote.jpg'` para ese producto. La portada se verá tanto en el catálogo como en el detalle y el carrito. Si el libro no tiene `imagenUrl` o la imagen falla, se muestra una portada de color. Usa nombres de archivo en minúsculas y sin espacios.

## Verificación

```bash
npm run lint
npm run build
```

## Capturas sugeridas para mostrar el avance

1. VS Code con el explorador abierto y las carpetas `components`, `pages`, `context` y `services` visibles.
2. La terminal mostrando `npm run dev` y la dirección local.
3. Catálogo completo en el navegador, cuando esté conectada la API.
4. Búsqueda o filtro de categoría funcionando, cuando esté conectada la API.
5. Detalle de un libro con cantidad y stock, cuando esté conectada la API.
6. Carrito con un libro agregado y el resumen, cuando esté conectada la API.
7. Formularios de registro e inicio de sesión, mostrando el aviso de demostración.
8. Mi cuenta, direcciones, pedidos y checkout.
9. Panel administrativo con sus cuatro secciones.
10. Vista móvil del catálogo y de un formulario desde las herramientas de desarrollo del navegador.

Para evidencias del curso, utiliza las instrucciones específicas de tu docente si pide otras capturas.

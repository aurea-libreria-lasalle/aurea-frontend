# Áurea · Frontend

Frontend de la librería Áurea, creado con React y Vite. El diseño sigue `docs/Canvas_Estilo_Visual_Aurea.pdf` y la estructura inicial sigue `docs/Documento_Arquitectura.pdf`.

## Abrir en VS Code

1. En GitHub Desktop, abre **Repository → Open in Visual Studio Code**.
2. En VS Code, abre **Terminal → New Terminal**.
3. Inicia el backend en otra terminal con `dotnet run --launch-profile http` desde `aurea-backend`.
4. Ejecuta `npm install` la primera vez y después `npm run dev`.
5. Abre la dirección local que muestra Vite, normalmente `http://localhost:5173`.

## Pantallas disponibles

- `/catalogo`: búsqueda, filtros y tarjetas de libros.
- `/catalogo/:id`: detalle de un libro y cantidad hasta el stock disponible.
- `/registro` y `/login`: formularios de cuenta.
- `/carrito` y `/checkout`: resumen del carrito y formulario de compra.
- `/mi-cuenta`, `/direcciones` y `/mis-pedidos`: datos y pedidos del cliente.
- `/admin`: resumen, productos, categorías y pedidos para administración.

## Estado de la integración

El frontend consulta `/api` de forma predeterminada. Durante el desarrollo, Vite envía esas peticiones al backend en `http://localhost:5004`. Si el backend está apagado, las páginas muestran un error con opción de reintentar; ya no hay acceso ni datos de demostración.

Si la API corre en otra dirección, crea un archivo `.env.local` con `VITE_API_URL=http://localhost:PUERTO/api` y reinicia Vite. El backend debe permitir el origen del navegador mediante CORS cuando se usa una URL directa. No subas `.env.local` ni contraseñas a GitHub. El inicio de sesión, el carrito y las compras requieren que el backend termine la autenticación JWT.

El código usa componentes de React, `useState`, `useEffect`, `useContext`, `fetch` y `async/await`, igual que el proyecto trabajado en clase. Se separaron páginas, componentes y servicios para poder encontrar cada parte en VS Code.

## Imágenes de los libros

Las portadas proporcionadas por el equipo están en `public/libros/`. `src/utils/portadas.js` relaciona los títulos conocidos con esos archivos cuando la API no envía `imagenUrl`. Si un libro no tiene foto asociada o falla la carga, se muestra una portada de color con su título. Una URL enviada por la API tiene prioridad sobre la foto local.

## Verificación

```bash
npm run lint
npm run build
```

## Capturas sugeridas para mostrar el avance

1. VS Code con el explorador abierto y las carpetas `components`, `pages`, `context` y `services` visibles.
2. La terminal mostrando `npm run dev` y la dirección local.
3. Catálogo completo en el navegador con la API encendida.
4. Búsqueda o filtro de categoría funcionando.
5. Detalle de un libro con cantidad y stock.
6. Carrito con un libro agregado y el resumen, cuando esté lista la autenticación.
7. Formularios de registro e inicio de sesión.
8. Mi cuenta, direcciones, pedidos y checkout.
9. Panel administrativo con sus cuatro secciones.
10. Vista móvil del catálogo y de un formulario desde las herramientas de desarrollo del navegador.

Para evidencias del curso, utiliza las instrucciones específicas de tu docente si pide otras capturas.

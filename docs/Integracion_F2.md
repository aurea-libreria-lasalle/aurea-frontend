# Integración F2: catálogo y carrito

Esta parte del frontend pertenece a F2. El catálogo consulta categorías y productos;
el detalle consulta un producto; el carrito de usuarios con sesión consulta y modifica
los artículos mediante la API. Mientras `VITE_API_URL` esté vacío, se conservan los
libros y el carrito de demostración para revisar el diseño.

## Rutas que espera el frontend

| Acción | Método y ruta |
| --- | --- |
| Categorías | `GET /api/categorias` |
| Productos, filtro y búsqueda | `GET /api/productos?categoriaId=7&buscar=odisea` |
| Detalle | `GET /api/productos/:id` |
| Leer carrito de la sesión | `GET /api/carrito` |
| Agregar artículo | `POST /api/carrito/items` con `{ "productoId": 1, "cantidad": 1 }` |
| Cambiar cantidad | `PUT /api/carrito/items/:id` con `{ "cantidad": 2 }` |
| Quitar artículo | `DELETE /api/carrito/items/:id` |

El encabezado usa la suma de cantidades del carrito recibido. El subtotal, el envío,
el total y el subtotal de cada artículo se muestran con los importes de la API. El
frontend no vuelve a calcular esos importes cuando está conectado.

## Formato que falta confirmar con backend

Las categorías se esperan como lista de objetos `{ id, nombre }`; los productos como
lista con `id`, `nombre`, `precio`, `stock`, `descripcion` y `categoria` (nombre u
objeto con `nombre`). `autor` e `imagenUrl` son opcionales para la interfaz.

El carrito se espera con `items` (también se acepta `detalles`), `subtotal`,
`costoEnvio` y `total`. Cada artículo necesita `id`, `cantidad`, `subtotal` y
`producto` con sus datos; el servicio también admite `productoId`, `nombreProducto`
y `precioUnitario` en el artículo. El `id` del artículo se usa para PUT y DELETE.
El token se envía por el `api.js` compartido de F1.

Cuando backend publique sus DTO y rutas definitivas, comparar este formato con sus
respuestas y ajustar `src/services/productosService.js` y
`src/services/carritoService.js`. La integración con la API real sigue pendiente;
la prueba realizada hasta ahora usó respuestas simuladas.

## Verificación

Se ejecutaron `npm run lint` y `npm run build`. En el navegador se comprobó búsqueda,
filtro, detalle, agregado, cambio de cantidad, eliminación y recuperación del carrito
al recargar, usando una API local simulada.

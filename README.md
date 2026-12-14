# GameVault

Daniel Campos · 2.º DAW · IES Mare Nostrum, Alicante · 2026–2027

Prototipo local de biblioteca de videojuegos. Incluye nueve juegos reales, descripciones propias y gráficos abstractos. Las plataformas mostradas son ejemplos.

## Ejecutar

Con Node.js 24 instalado, abre Iniciar.cmd en Windows o ejecuta `node servidor.js`. Visita http://127.0.0.1:3211 y deja abierta la consola. Ctrl+C detiene el servidor. No requiere instalar paquetes. SQLite crea gamevault.sqlite al primer arranque. Al reiniciar se conservan los datos y se cierran las sesiones.

Utiliza únicamente datos ficticios. Las cuentas locales alba@vault.test, leo@vault.test y admin@vault.test comparten la clave de demostración **VaultDemo26!**. El servidor escucha únicamente en la máquina local. No desplegar estas cuentas en Internet.

## Recorrido

1. Busca Gears 5 como visitante y abre su ficha.
2. Entra como Alba. Vuelve al catálogo, busca el juego y añádelo. Marca Jugando, introduce 130 minutos y activa Favorito.
3. Recarga, filtra por favoritos y cambia a Completado. Retira el juego y comprueba que sigue en el catálogo.
4. Cierra sesión y entra como administrador. Comprueba los contadores, crea una ficha temporal y edítala antes de borrarla.

## Código y documentación

- datos.js crea el esquema e importa catalogo.json. servidor.js define permisos y API. app.js genera las vistas.
- `node pruebas.js` usa datos en memoria, sin modificar la biblioteca local.
- [Memoria](docs/memoria.md) · [Diagramas](docs/diseno.md) · [Bocetos iniciales](docs/bocetos.html) · [Pruebas](docs/pruebas.md)

## Diseño grafito

[Vista de escritorio sin conexión](docs/catalogo-grafito.png). El catálogo intenta cargar imágenes de Steam al abrirse. Si no están disponibles conserva los paisajes abstractos locales. La navegación por destacados es manual y admite teclado.

## Ampliaciones de biblioteca

La ficha reúne año, género, plataformas y, si el jugador ya lo ha guardado, su progreso. El enlace a Steam solo aparece en los nueve títulos identificados. El catálogo funciona aunque la red de imágenes no responda.

En Mi biblioteca, el tiempo es la suma de minutos de todas las entradas. La media excluye los juegos sin puntuar. Para probar «¿Qué juego hoy?», añade dos pendientes y marca solo uno como favorito. La sugerencia se elige al azar entre pendientes favoritos o, si no hay ninguno, entre todos los pendientes. No cambia el progreso. Si no quedan pendientes se ofrece explorar el catálogo.

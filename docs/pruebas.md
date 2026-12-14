# Verificación de los bocetos · 14/12/2026

Prueba local en Brave con una sesión temporal y datos ficticios.

| Acción | Resultado observado |
|---|---|
| Abrir el catálogo a 360, 768 y 1366 px | El ancho del documento coincidió con cada ancho de ventana. |
| Buscar «marte», abrir Ecos de Marte y añadirlo | Se abrió la biblioteca con la entrada nueva. |
| Editar la entrada y guardar | Aparecieron Completado, 121 min y Sin nota. |
| Retirar y confirmar | Quedó un título en la biblioteca. |

La prueba cubre la interacción local. Queda validar la persistencia, los permisos y las operaciones del servidor durante la implementación.

## Aplicación real con SQLite

En Brave se comprobó el catálogo a 360, 768 y 1366 píxeles. En los tres casos el ancho del documento coincidió con el de la ventana. Se inició sesión con Alba, se añadió Gears 5, se guardaron 130 minutos y se verificó el dato después de recargar. En administración se creó Doom (1993) y se abrió la lista de cuentas.

La suite pruebas.js verifica 40 respuestas HTTP y comprueba datos de dos bibliotecas independientes, acceso por rol, registro, contraseña, edición y borrado. Utiliza una base en memoria. En Brave se verificó también la retirada de Gears 5. Con 500 títulos cargados en el panel se alternaron 20 búsquedas de Portal y Prueba 2. Entre la entrada de texto y dos fotogramas posteriores transcurrieron de 12 a 49 ms. No se incluye la descarga inicial. Edge no arrancó en el entorno de pruebas y Firefox queda pendiente.


## Fichas y sugerencias

Se probó Brave bloqueando las peticiones externas. La ficha de Portal 2 mostró 2011, Puzles y PC. Con Gears 5 y Celeste pendientes, solo Gears 5 marcado como favorito entre ambos, la sugerencia abrió Gears 5. Con 90 minutos en Portal 2 y 130 en Gears 5 se mostraron 3 h 40 min. La única nota, 8, dio una media de 8/10. Las entradas sin puntuar no redujeron la media.

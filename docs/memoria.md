# GameVault · Memoria de análisis y diseño

**Daniel Campos** · Proyecto intermodular · 2.º DAW · IES Mare Nostrum, Alicante · Curso 2026–2027

[Introducción](#1-introducción) · [Análisis](#2-análisis) · [Diseño](diseno.md)

## 1. Introducción

### 1.1 Descripción y justificación

Un jugador empieza Red Dead Redemption 2 en PC, la deja a medias y semanas después comienza otra en consola. Cuando quiere retomar la primera, tiene que recordar qué estaba jugando, cuánto tiempo había invertido y qué otros títulos tenía pendientes. GameVault reúne esas decisiones en una biblioteca personal independiente de la tienda donde se adquirió cada juego.

El catálogo es común y lo mantiene el administrador. Cada estudiante o aficionado registra su propio progreso. Dos personas pueden compartir el mismo título y asignarle estados y notas diferentes. El símbolo de GameVault combina tres lomos de juegos, uno inclinado, como en una pequeña estantería.

### 1.2 Objetivo y alcance

El objetivo es que un jugador localice un título, lo guarde y pueda recuperar y actualizar su progreso desde su cuenta. El recorrido se considerará completo cuando el jugador pueda añadir un título pendiente, marcarlo como completado, puntuarlo y retirarlo sin alterar el catálogo.

- **Mínimo.** Catálogo, búsqueda, fichas, cuentas, gestión de biblioteca, perfil, panel de indicadores y gestión administrativa de cuentas y títulos.
- **Ampliaciones prioritarias.** Favoritos y gráfico de juegos por estado calculado a partir de la biblioteca. También se incluyen filtros por género y plataforma.
- **Fuera de alcance.** Venta, descargas, sincronización con tiendas, chat y recomendaciones automáticas. Las horas se introducen a mano. Una entrada resume el progreso del título aunque se juegue en varias plataformas.

## 2. Análisis

### 2.1 Pliego de condiciones

#### 2.1.1 Requisitos funcionales

| ID | Función y comprobación |
|---|---|
| RF01 | Consultar inicio, catálogo, fichas, información del proyecto, contacto y condiciones sin iniciar sesión. |
| RF02 | Buscar por parte del título. Una búsqueda sin coincidencias mostrará un aviso y permitirá limpiar la consulta. |
| RF03 | Registrar nombre, correo único y contraseña. El servidor asignará siempre el rol jugador. |
| RF04 | Iniciar sesión. El jugador accederá a su biblioteca y el administrador exclusivamente al panel. Credenciales incorrectas no abrirán sesión. |
| RF05 | Añadir un título del catálogo como pendiente con cero minutos y sin nota. Un segundo intento no duplicará la entrada. |
| RF06 | Consultar la biblioteca propia con título, estado, tiempo y puntuación. Si está vacía, ofrecer un enlace al catálogo. |
| RF07 | Editar estado, tiempo acumulado y nota de una entrada propia. Estados admitidos: pendiente, jugando, completado y abandonado. Tiempo entero no negativo en minutos y nota opcional entera de 1 a 10. |
| RF08 | Confirmar la retirada de un juego de la biblioteca sin eliminar la ficha común ni los registros de otros usuarios. |
| RF09 | Consultar y modificar nombre y correo sin cambiar el rol. Rechazar correos ya utilizados. |
| RF10 | Cambiar la contraseña tras verificar la actual y la coincidencia de las dos copias de la nueva. |
| RF11 | Cerrar sesión, invalidarla y regresar al inicio público. |
| RF12 | Mostrar en el panel el número de jugadores, títulos del catálogo y entradas de biblioteca. Un mismo título en dos cuentas suma dos entradas. |
| RF13 | Listar, crear, editar y eliminar cuentas, incluido el cambio de rol. Impedir que el administrador se elimine o retire su propio permiso. |
| RF14 | Listar, crear, editar y eliminar videojuegos. Exigir título, año, género, descripción y al menos una plataforma. Advertir antes de eliminar entradas asociadas. |

#### 2.1.2 Perfiles

El visitante quiere conocer el catálogo sin facilitar datos. El jugador necesita distinguir los juegos pendientes de los que ya terminó. El administrador mantiene el catálogo compartido y las cuentas. Para jugar necesitaría una cuenta distinta.

#### 2.1.3 Funciones por perfil

| Perfil | Permisos |
|---|---|
| Anónimo | Consultar y buscar (RF01–02), registrarse (RF03) y acceder (RF04). |
| Jugador | Consultar y buscar (RF01–02), gestionar su biblioteca (RF05–08), editar su cuenta (RF09–10) y salir (RF11). |
| Administrador | Autenticarse (RF04), salir (RF11), consultar indicadores (RF12), gestionar usuarios (RF13) y catálogo (RF14). |

#### 2.1.4 Requisitos no funcionales

- **RNF01.** Completar el recorrido principal a 360, 768 y 1366 píxeles de ancho sin desplazamiento horizontal de página.
- **RNF02.** Almacenar hashes con scrypt y sal aleatoria. Comprobar sesión, rol, titularidad y token CSRF en las operaciones privadas de escritura. Una petición a datos ajenos dejará intactos los registros.
- **RNF03.** Permitir recorrer los formularios con teclado, mostrar foco visible y acompañar los estados de etiquetas de texto.
- **RNF04.** Con 500 títulos de prueba en local, al menos 19 de 20 búsquedas deberán completarse en menos de dos segundos.
- **RNF05.** Probar alta, cambio y retirada de un título en Brave, Firefox y Edge, anotando versión y resultado.

### 2.2 Tecnologías y viabilidad

| Herramienta prevista | Decisión |
|---|---|
| HTML y CSS | Rejilla flexible y formularios nativos, sin dependencias externas. |
| JavaScript | Genera las vistas y consulta la API con fetch. El servidor repite la validación. |
| Node.js 24 | http sirve la aplicación y crypto calcula los hashes. El equipo de demostración permite ejecutarlo directamente. |
| SQLite | node:sqlite gestiona las seis tablas en un fichero. Las claves externas y la clave compuesta evitan entradas huérfanas y duplicados. |
| Git y GitHub | Historial local y repositorio remoto previsto para la revisión del proyecto. |

En la planificación inicial se propusieron PHP y MySQL. Al comprobar el entorno se eligió Node.js con SQLite para ejecutar la demostración sin instalaciones adicionales. Los gráficos usan barras HTML nativas. La sesión reside en memoria durante un máximo de ocho horas y el navegador recibe una cookie HttpOnly. La API exige origen local y un token para escribir datos.

### 2.3 Organización individual

Daniel Campos asumirá análisis, diseño, programación y pruebas. El tablero previsto en GitHub Projects tendrá Pendiente, En curso, En pruebas y Hecho. Solo habrá una tarea en curso. Cada tarjeta incluirá RF, criterio de aceptación y evidencia. Cada viernes se revisarán bloqueos y estimaciones.

| Semana propuesta | Entregable verificable |
|---|---|
| 1 | Validar alcance, diagramas, navegación y bocetos. |
| 2 | Preparar entorno y esquema. Probar registro, acceso y permisos con dos jugadores y un administrador. |
| 3 | Conectar catálogo y biblioteca. Demostrar RF05–08 con dos cuentas. |
| 4 | Completar perfil, indicadores y mantenimientos de usuarios y títulos. |
| 5 | Verificar el mínimo, añadir favoritos y estadísticas si hay margen, ensayar la defensa y actualizar la memoria. |

La rama main conservará versiones revisadas. Para cada mejora se abrirá una rama breve, por ejemplo feature/rf05-biblioteca. Antes de integrar se comprobará la incidencia, se revisará el cambio y se registrará el resultado. Los commits reflejarán el trabajo realizado en cada sesión.

## 3. Diseño

[Consultar los diagramas, el modelo relacional y los bocetos](diseno.md).

**Referencias del módulo.** Introducción y Objetivo, Guión de la Memoria, Implementación mínima del prototipo, Casos de uso (Recurso) y Criterios de calificación.

### Ampliaciones implementadas

- RF15. Marcar o desmarcar como favorito un juego propio y filtrar la biblioteca por favoritos.
- RF16. Consultar tiempo total, media de notas existentes, número de favoritos y distribución por estado. Sin puntuaciones se mostrará «Sin notas».
- RF17. Obtener una sugerencia de entre los pendientes, dando prioridad a los favoritos. Se explica el motivo y se permite abrir la ficha sin modificar la entrada.
- RF18. Consultar la ficha ampliada de un juego, con enlace a Steam para los títulos identificados. El progreso personal se muestra únicamente al titular que ya ha añadido el juego.

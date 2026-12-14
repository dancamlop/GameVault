# 3. Diseño de GameVault

[Volver a la memoria](memoria.md)

## 3.1 Casos de uso

Los actores se sitúan fuera del límite del sistema. RF04 comienza sin sesión y dirige al usuario al espacio de su rol.

```mermaid
flowchart LR
 V[Visitante]
 J[Jugador]
 A[Administrador]
 subgraph GV[GameVault]
 C([RF01 Consultar catálogo e información])
 B([RF02 Buscar títulos])
 R([RF03 Registrarse])
 I([RF04 Iniciar sesión])
 D([RF05 Añadir juego])
 L([RF06 Consultar biblioteca])
 E([RF07 Editar progreso])
 Q([RF08 Retirar juego])
 P([RF09 Editar perfil])
 K([RF10 Cambiar clave])
 S([RF11 Cerrar sesión])
 M([RF12 Consultar indicadores])
 U([RF13 Gestionar cuentas])
 T([RF14 Gestionar títulos])
 end
 V --- C & B & R & I
 J --- C & B & D & L & E & Q & P & K & S
 A --- M & U & T & S
```

**CU05 · Añadir un juego (RF05).** Con sesión de jugador y una ficha publicada, el jugador pulsa Añadir. El servidor obtiene la identidad de la sesión, comprueba el título y crea una entrada pendiente. Si ya existe, abre la entrada sin sobrescribir su progreso. Si el título ha desaparecido, vuelve al catálogo con un aviso.

**CU07 · Actualizar progreso (RF07).** El titular abre la entrada, selecciona Jugando, introduce 90 minutos y guarda. El sistema valida los campos y actualiza la fila del titular. Si la nota es 11, conserva los datos anteriores e indica el rango permitido. Otro jugador nunca puede modificar esa fila.

**CU08 · Retirar (RF08).** El titular selecciona Retirar y confirma. Si cancela, la biblioteca queda intacta. Si acepta, solo se borra la combinación de su cuenta y ese juego.

## 3.2 Entidad-relación y modelo relacional

```mermaid
erDiagram
 USUARIO ||--o{ ENTRADA : guarda
 JUEGO ||--o{ ENTRADA : figura
 GENERO ||--o{ JUEGO : clasifica
 JUEGO ||--|{ DISPONIBLE : admite
 PLATAFORMA ||--o{ DISPONIBLE : ofrece
 USUARIO {
 int id PK
 string nombre
 string correo UK
 string hash
 string rol
 }
 JUEGO {
 int id PK
 string titulo
 int anio
 string descripcion
 string color1
 string color2
 string estilo
 int genero_id FK
 }
 ENTRADA {
 int usuario_id PK,FK
 int juego_id PK,FK
 string estado
 int minutos
 int nota
 boolean favorito
 }
 GENERO {
 int id PK
 string nombre UK
 }
 PLATAFORMA {
 int id PK
 string nombre UK
 }
 DISPONIBLE {
 int juego_id PK,FK
 int plataforma_id PK,FK
 }
```

| Tabla | Clave primaria | Claves externas y restricciones |
|---|---|---|
| Usuario | id | correo único, rol jugador o administrador |
| Genero | id | nombre único |
| Plataforma | id | nombre único |
| Juego | id | genero_id → Genero.id. Un género principal por título |
| Disponible | juego_id, plataforma_id | Juego.id y Plataforma.id. Al menos una plataforma por título |
| Entrada | usuario_id, juego_id | Usuario.id y Juego.id. Minutos ≥ 0, nota nula o de 1 a 10, estado según RF07 |

Los atributos de progreso dependen de la pareja completa de claves. Cambiar la descripción de un juego requiere modificar una sola fila. Disponible evita guardar listas de plataformas en una columna. Se usarán catálogos iniciales de géneros y plataformas. El alta de un título y sus plataformas se guardará en una transacción.

La retirada personal elimina solo Entrada. El borrado administrativo de un juego requiere confirmar el número de entradas afectadas y elimina en cascada sus filas de Entrada y Disponible. Eliminar una cuenta elimina sus entradas. Se impide borrar géneros o plataformas en uso. Un cambio de rol conserva el progreso, inaccesible mientras la cuenta sea administradora.

## 3.3 Mapa de navegación

```mermaid
flowchart TD
 H[Inicio] --> C[Catálogo y búsqueda] --> F[Ficha de juego]
 H --> N[Sobre el proyecto / Contacto / Condiciones]
 H --> R[Registro] --> I[Iniciar sesión]
 H --> I
 I -->|Jugador| L[Mi biblioteca]
 I -->|Administrador| A[Panel e indicadores]
 L --> C
 F -->|Sin sesión| I
 F -->|Añadir| L
 L --> E[Editar progreso o retirar] --> L
 L --> P[Perfil y cambio de clave]
 A --> U[Cuentas] --> X[Alta / edición / baja de usuario]
 A --> T[Videojuegos] --> Y[Alta / edición / baja de título]
 A --> S[Cerrar sesión]
 L --> S
 S --> H
```

## 3.4 Bocetos

[Abrir inicio y biblioteca](bocetos.html). El inicio permite buscar y consultar una ficha. La biblioteca permite cambiar el estado y retirar entradas. Los datos del boceto se reinician al recargar.

## 3.5 Diagrama de clases

```mermaid
classDiagram
 class Usuario {
 +int id
 +string correo
 +string rol
 +editarPerfil()
 +cambiarClave()
 }
 class Juego {
 +int id
 +string titulo
 +int anio
 +actualizarFicha()
 }
 class Entrada {
 +string estado
 +int minutos
 +int nota
 +actualizarProgreso()
 }
 class Biblioteca {
 +agregar()
 +listar()
 +retirar()
 }
 class Genero {
 +string nombre
 }
 class Plataforma {
 +string nombre
 }
 class Administracion {
 +resumen()
 +gestionarUsuarios()
 +gestionarJuegos()
 }
 Usuario "1" -- "0..*" Entrada
 Juego "1" -- "0..*" Entrada
 Genero "1" -- "0..*" Juego
 Juego "0..*" -- "1..*" Plataforma
 Biblioteca ..> Entrada
 Administracion ..> Usuario
 Administracion ..> Juego
```

El diagrama es conceptual. En el prototipo las operaciones se implementan con funciones de JavaScript. Biblioteca y Administracion representan servicios, sin tablas propias. El rol determina el permiso para invocar cada operación. La relación entre Juego y Plataforma se materializa mediante Disponible.

## Ampliaciones de la biblioteca

```mermaid
flowchart LR
 J[Jugador] --- A([RF15 Gestionar favoritos])
 J --- B([RF16 Ver estadísticas personales])
 J --- C([RF17 Sugerir un pendiente])
 J --- D([RF18 Consultar ficha ampliada])
 V[Visitante] --- D
```

La sugerencia se abre desde Mi biblioteca y enlaza con la ficha. Las estadísticas y las recomendaciones se calculan sobre las entradas del jugador al cargar la interfaz, sin tablas nuevas.

# Cosecha Ruta · React + API REST (Node.js y Express)

Plataforma web para seguir la **Ruta de la Cosecha** de la región Valdesia (San Cristóbal, Peravia y San José de Ocoa): qué se cosecha, dónde, cuándo y cómo está el estado de las carreteras.

**Repositorio: https://github.com/Kengel29/Kengel29-ProyetoFinal_Programacion-3-teoria
**Aplicación desplegada: https://cosecha-ruta.vercel.app

## Flujo de la aplicación
`Usuario → interfaz React → API REST (Express) → datos (archivo JSON) → respuesta JSON → actualización de la interfaz`

## Requisitos
Node.js 18 o superior y npm.

## Instalación y ejecución
```bash
npm install          # dependencias del servidor
npm run build        # instala y compila la interfaz React (client/ → client/dist)
npm start            # http://localhost:3000  (sirve la API y la interfaz)
npm test             # 30 pruebas automáticas de la API
```
Variables de entorno opcionales: `PORT` (3000), `ADMIN_USER` (admin), `ADMIN_PASS` (valdesia2026), `DB_FILE` (ruta del archivo de datos, por defecto `data/db.json`).

**Modo desarrollo** (recarga automática de React): en una terminal `npm start` y en otra `npm run dev:client`, y abrir http://localhost:5173 (Vite redirige `/api` al puerto 3000).

## Persistencia
- **Producción (Vercel + Neon Postgres)**: cuando está definida la variable de entorno `DATABASE_URL`, todas las modificaciones (`POST`, `PATCH`, `DELETE`) se guardan de forma permanente en **PostgreSQL**. Al iniciar por primera vez, la API crea las tablas (`cultivos`, `alertas`, `eventos`, `meta_app`) y carga los datos iniciales automáticamente.
- **Desarrollo / pruebas locales**: si `DATABASE_URL` no está definida, los datos se guardan en `data/db.json` (se crea solo con los datos iniciales en la primera ejecución y sobrevive a los reinicios del servidor). Las zonas son de solo lectura y viven en el código.

## Dos accesos: visitante y administrador
- **Visitante** (por defecto): solo consulta; los GET son públicos.
- **Administrador**: `POST /api/login` con `{ "usuario": "admin", "clave": "valdesia2026" }` devuelve `{ "token": "..." }`. Ese token se envía como `Authorization: Bearer <token>` y es obligatorio en todos los POST, PATCH y DELETE (sin él: **401**). Los tokens se guardan en la memoria del servidor: si el servidor se reinicia, hay que volver a iniciar sesión (la interfaz cierra la sesión sola al recibir el 401). En la interfaz: botón **Acceso administrador**.

## Recursos
| Recurso | Campos |
|---|---|
| **zonas** (solo lectura) | id, nombre, cultivos, comunidades, acceso |
| **cultivos** | id, nombre, variedades, comunidades, altitud, zonaId |
| **alertas** (estado de carreteras) | id, via, estado (critico/precaucion/abierto), detalle, zonaId |
| **eventos** | id, titulo, lugar, descripcion, zonaId, mesInicio (1-12), mesFin (1-12) |

## Endpoints (base: `/api`)
| Método | Ruta | Descripción | Acceso | Códigos |
|---|---|---|---|---|
| GET | /salud | Estado del servidor | público | 200 |
| POST | /login | Iniciar sesión de administrador | público | 200, 401 |
| GET | /zonas, /zonas/:id | Listar / una zona | público | 200, 404 |
| GET | /cultivos, /eventos, /alertas | Listar (filtros `?zonaId=` y `?q=`) | público | 200 |
| GET | /cultivos/:id, /eventos/:id, /alertas/:id | Un elemento | público | 200, 404 |
| POST | /cultivos, /eventos, /alertas | Crear | admin | 201, 400, 401 |
| PATCH | /cultivos/:id, /eventos/:id, /alertas/:id | Actualizar campos | admin | 200, 400, 401, 404 |
| DELETE | /cultivos/:id, /eventos/:id, /alertas/:id | Eliminar | admin | 204, 401, 404 |

Rutas desconocidas bajo `/api` responden 404 y JSON malformado responde 400. Todas las respuestas son JSON.

### Ejemplos
**GET /api/eventos/2** → 200
```json
{ "id": 2, "titulo": "Expo Mango", "lugar": "Baní, Peravia", "zonaId": 2, "mesInicio": 6, "mesFin": 7, "descripcion": "..." }
```
**POST /api/cultivos** (con token)
```json
{ "nombre": "Plátano", "variedades": "Barahonero", "comunidades": "Ocoa", "altitud": "0 a 500 msnm", "zonaId": 3 }
```
→ 201 con el cultivo creado y su `id`.

**POST /api/eventos** con `{ "mesInicio": 13 }` → 400
```json
{ "error": "Datos inválidos", "detalles": ["titulo es obligatorio", "mesInicio debe ser un entero entre 1 y 12"] }
```
**GET /api/cultivos/999** → 404 `{ "error": "Cultivo no encontrado" }`

## Validaciones
Textos de 2 a 300 caracteres; meses enteros de 1 a 12 (un rango como 10→3 cruza el año); `zonaId` debe existir; PATCH exige al menos un campo válido. La interfaz valida antes de enviar y muestra los errores que devuelve la API.

## Arquitectura de la interfaz React
```
client/src/
  main.jsx, App.jsx, Layout.jsx      Arranque, rutas (HashRouter) y marco común
  api.js, hooks.js, utilidades.js    Cliente HTTP, hooks (useApi, useTitulo) y esquemas de formularios
  contexto/   Auth.jsx  Datos.jsx  UI.jsx     Sesión, datos de la API y estado de la interfaz
  paginas/    Inicio  Eventos  Seguimiento  Puntos  CalendarioPagina
  componentes/ Encabezado Menu Banner Carretera Choque Pie Estado Modal Dialogos Login PanelVial
               Formulario (reutilizable para los 3 recursos) Acciones BotonNuevo
               TarjetaEvento TarjetaCultivo TarjetaZona Calendario
```

## Estructura del repositorio
```
server.js  test.js  package.json  README.md  vercel.json
data/      db.json (se genera solo)
client/    index.html  vite.config.js  public/imagenes/  src/
docs/      Cosecha_Ruta_Documento.pdf  Cosecha_Ruta_Presentacion.pptx   (añadir esta carpeta al repositorio)
```

## Accesibilidad
Enlace «Saltar al contenido», navegación con `aria-current`, diálogos nativos con foco atrapado y cierre con Esc, `aria-live` y `role="alert"` en avisos y errores, foco visible, textos alternativos, modo oscuro, respeto de `prefers-reduced-motion` y tipografía legible (Atkinson Hyperlegible).

## Entregables
- Código fuente: carpetas `client/` (frontend React) y raíz (`server.js`, backend Express).
- API REST documentada: sección «Endpoints» de este README.
- Persistencia: `data/db.json`.
- Documento PDF y presentación final: carpeta `docs/`.

## Integrantes
Kendri Tatis 100263465 · Rodolfo Starlyn Espinal Hilario 100100513 · César Adrián Aybar Montes De Oca 100692670

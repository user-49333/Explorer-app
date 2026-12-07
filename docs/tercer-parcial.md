# Tercer Examen Parcial — guion y plantilla

Entrega en Canvas: **video de 3 min** (audio, 720p o más) + **reporte en PDF**.

## Guion del video (3:00)

### 0:00–1:15 · App publicada
1. "Soy Humberto Zelaya, este es Explorer, mi proyecto de Diseño Web Adaptable." Abre la URL de Vercel.
2. Escribe `arg` en el buscador: los resultados se filtran solos y la URL cambia a `?q=arg`.
3. Borra la búsqueda y pulsa el chip **América**: la URL cambia a `?region=Americas`.
4. Abre **Argentina**: ficha con datos, países fronterizos y "Ver en el mapa".
5. Pulsa **Volver** y muestra la sección **Vistos recientemente** con Argentina.
6. (Opcional) Pega `/pais/ARG` en otra pestaña y recarga: también funciona.

### 1:15–2:15 · Código: rutas y Context API
1. `src/routes/pais.$code.tsx`: `createFileRoute("/pais/$code")` es la ruta dinámica (como `path="/pais/:code"` en
   React Router). El `loader` lee `params.code` y pide el país; `CountryCard` abre la ruta con
   `<Link to="/pais/$code" params={{ code }}>`.
2. `src/context/CountriesContext.tsx`: `CountriesProvider` envuelve la app en `__root.tsx`.
   - `rememberCountries` → el listado (`index.tsx`) guarda los países que recibe.
   - `getCachedCountry` → el `pendingComponent` de la ficha muestra bandera y nombre al instante, sin volver a pedirlos.
   - `addRecentCountry` / `recentCountries` → la ficha registra la visita y el inicio la muestra.

### 2:15–3:00 · Rendimiento y accesibilidad
1. Muestra la captura de Lighthouse: "Rendimiento X, Accesibilidad Y en móvil, en la página de inicio".
2. Muestra la prueba con teclado: Tab hasta el botón **Menú** en móvil. "Antes el menú no anunciaba si estaba
   abierto; agregué `aria-expanded` y cierre con Escape. Lo comprobé con axe DevTools y con el teclado."

---

## Plantilla del reporte PDF

**Portada:** Explorer · Tercer Examen Parcial · Humberto Ezequiel Zelaya Campos ·
GitHub: https://github.com/user-49333/Explorer-app · Vercel: _URL_

### 1. Revisión WCAG 2.2

| Criterio | Vista / componente | Cómo lo comprobé | Resultado | Corrección |
| --- | --- | --- | --- | --- |
| 2.1.1 Teclado | Recorrido completo | Solo teclado: Tab, Shift+Tab, Enter, Escape | | |
| 2.4.3 Orden del foco | Inicio y ficha | Tab de principio a fin | | |
| 2.4.7 Foco visible | Todos los controles | Inspección visual con Tab (claro y oscuro) | | |
| 4.1.2 Nombre, función y valor | Buscador, botón de tema, menú | axe DevTools + lector de pantalla / árbol de accesibilidad | | `aria-expanded` en el menú |
| 1.4.3 Contraste | Textos | WAVE (pestaña Contrast) | | |

### 2. Auditorías
Por cada captura: herramienta · vista · resultado · corrección (si hubo) · antes/después (si lo tienes).
- Lighthouse rendimiento y accesibilidad (inicio y ficha)
- WAVE (inicio y ficha)
- axe DevTools (inicio y ficha)

### 3. Capturas en móvil y tablet
En DevTools, modo adaptable: **iPhone 12 Pro (390×844)** y **iPad Mini (768×1024)**. Pon el dispositivo y la vista
debajo de cada imagen. Ya hay capturas en `docs/capturas/` (`inicio-mobile.png`, `inicio-tablet.png`,
`detalle-mobile.png`, `detalle-tablet.png`), pero conviene tomarlas de nuevo para que salga "Vistos recientemente".

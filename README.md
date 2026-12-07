# Explorer — Descubre países del mundo

Proyecto integrador de Diseño Web Adaptable. Implementación del diseño de Figma
**Explorer App — UX/UI Lab 1** como aplicación web responsiva: permite buscar países por
nombre o capital, filtrarlos por región y consultar la ficha de cada uno.

**Versión publicada en Vercel:** https://explorer-app-jet.vercel.app

![Inicio en desktop](docs/capturas/inicio-desktop.png)

## Tecnologías

| Tecnología | Uso en el proyecto |
| --- | --- |
| [Vite 8](https://vite.dev) | Servidor de desarrollo y build |
| [TypeScript](https://www.typescriptlang.org) | Tipado estricto en todo el código |
| [React 19](https://react.dev) | Componentes de la interfaz |
| [TanStack Start / Router](https://tanstack.com/start) | Rutas por archivos, search params tipados y *server functions* |
| [Tailwind CSS v4](https://tailwindcss.com) | Utility classes y Design Tokens con `@theme` |
| [daisyUI 5](https://daisyui.com) | Componentes base (`btn`, `input`, `alert`, `menu`, `loading`) y temas claro / oscuro propios |
| [REST Countries v5](https://restcountries.com) | API de datos de países |
| [Inter](https://fontsource.org/fonts/inter) | Tipografía del diseño (vía Fontsource) |
| [Lucide](https://lucide.dev) | Íconos de sol y luna del botón de tema |
| [Biome](https://biomejs.dev) | Formato y lint |

> El uso de React, TanStack y daisyUI, así como el consumo de la API, fue autorizado por la docente.

## Requisitos

- [Bun](https://bun.sh) 1.x (o Node.js 20+ con npm)
- Una API key gratuita de REST Countries

## Instalación y ejecución

```bash
git clone https://github.com/user-49333/Explorer-app
cd parcial1
bun install
```

Crea el archivo `.env` a partir del ejemplo y coloca tu API key:

```bash
cp .env.example .env
```

```bash
bun run dev
```

La aplicación queda disponible en http://localhost:3000.

| Script | Descripción |
| --- | --- |
| `bun run dev` | Servidor de desarrollo en el puerto 3000 |
| `bun run build` | Build de producción en `dist/` |
| `bun run preview` | Sirve el build de producción |
| `bun run check` | Formato y lint con Biome |

## Variables de entorno (API key)

La API de REST Countries requiere un token enviado en el header `Authorization: Bearer <token>`.
La key se obtiene en el [dashboard de REST Countries](https://restcountries.com/dashboard).

```env
# .env
RESTCOUNTRIES_API_KEY=tu_api_key_aqui
```

- `.env` está en `.gitignore`, **no se sube al repositorio**. El archivo versionado es `.env.example`.
- La variable **no** lleva el prefijo `VITE_`: las peticiones a la API se hacen dentro de
  *server functions* de TanStack Start (`src/lib/countries.ts`), por lo que la key solo se lee
  en el servidor con `process.env` y nunca llega al navegador.
- El plan gratuito permite hasta 100 países por petición; la app pagina de 24 en 24.

Endpoints utilizados:

| Petición | Uso |
| --- | --- |
| `GET /countries/v5?q=&region=&limit=&offset=` | Listado, búsqueda y filtro por región |
| `GET /countries/v5/codes.alpha_3/{código}` | Ficha de un país |
| `GET /countries/v5/uuid/{uuid}` | Ficha de territorios sin código ISO |

Todas usan `response_fields` para pedir solo los campos que muestra la interfaz.

## Estructura

```
├── docs/
│   ├── capturas/          # Capturas de la implementación (desktop, tablet, mobile; claro y oscuro)
│   └── figma/             # Imágenes de referencia exportadas de Figma
├── src/
│   ├── assets/icons/      # Íconos exportados de Figma (search, chevron, indicador, bandera)
│   ├── context/
│   │   └── CountriesContext.tsx  # Context API: cache de países y "Vistos recientemente"
│   ├── components/        # Componentes del sistema de diseño
│   │   ├── BackButton.tsx     # Botón volver
│   │   ├── Button.tsx         # Button (Default / Hover / Active / Disabled)
│   │   ├── Chip.tsx           # Chip filtro (Default / Seleccionado)
│   │   ├── CountryCard.tsx    # Card país
│   │   ├── Flag.tsx           # Bandera
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── Icon.tsx           # Pinta los íconos de Figma con el color del tema
│   │   ├── MobileMenu.tsx     # Menú mobile con aria-expanded y cierre con Escape
│   │   ├── SearchBar.tsx      # Barra de búsqueda
│   │   ├── StatusMessage.tsx  # Estados vacío / error / 404
│   │   └── ThemeToggle.tsx    # Botón modo claro / oscuro
│   ├── lib/countries.ts   # Server functions de la API, tipos y formateadores
│   ├── routes/
│   │   ├── __root.tsx         # Documento HTML, header y footer
│   │   ├── index.tsx          # /            listado, búsqueda y filtros
│   │   ├── pais.$code.tsx     # /pais/:code  ficha del país
│   │   └── about.tsx          # /about       tecnologías y paleta de tokens
│   ├── router.tsx
│   └── styles.css         # Tailwind, @theme (Design Tokens) y temas daisyUI claro / oscuro
├── .env.example
└── vite.config.ts
```

## Enrutamiento

Las rutas usan **TanStack Router** (equivalente a React Router, autorizado por la docente) con rutas por archivos:

| Ruta | Archivo | Qué hace |
| --- | --- | --- |
| `/` | `src/routes/index.tsx` | Listado. `?q=`, `?region=` y `?page=` son search params tipados con `validateSearch` |
| `/pais/:code` | `src/routes/pais.$code.tsx` | Ficha. El `loader` lee `params.code` y pide el país antes de renderizar |
| `/about` | `src/routes/about.tsx` | Tecnologías y paleta |

Las cards usan `<Link to="/pais/$code" params={{ code }}>`, así que el detalle se abre con un enlace real
(teclado, clic medio, abrir en otra pestaña). Como la app se renderiza en el servidor, la URL directa
de un país (`/pais/ARG`) funciona aunque se abra o recargue fuera del listado.

## Context API

`src/context/CountriesContext.tsx` define `CountriesProvider` (envuelve la app en `__root.tsx`) y el hook `useCountries()`.

1. **El listado guarda los países** que recibe: `rememberCountries(countries)` los guarda en una cache por código.
2. **La ficha los reutiliza**: mientras carga el detalle, su `pendingComponent` lee `getCachedCountry(code)` y muestra
   la bandera, el nombre y la región al instante, sin pedirlos de nuevo a la API.
3. **La ficha registra la visita** con `addRecentCountry(country)` y el inicio muestra la sección
   **Vistos recientemente** con esos mismos datos (se conservan durante la sesión con `sessionStorage`).

## Accesibilidad (WCAG 2.2)

| Criterio | Dónde | Cómo se cumple |
| --- | --- | --- |
| 2.1.1 Teclado | Búsqueda, chips, cards, menú, volver | Todo son `input`, `a` (`Link`) o `button` nativos; el menú mobile se cierra con Escape y devuelve el foco al botón |
| 2.4.1 Evitar bloques | Todas las páginas | Enlace "Saltar al contenido" al inicio |
| 2.4.3 Orden del foco | Inicio y ficha | El orden del DOM sigue el orden visual (header → buscador → filtros → resultados → paginación) |
| 2.4.7 Foco visible | Todos los controles | `focus-visible:outline-2 outline-focus` con el token `focus` (contraste ≥ 3:1 en claro y oscuro) |
| 1.4.1 Uso del color | Chip de región | El seleccionado suma borde más grueso, punto indicador y `aria-current` |
| 1.4.3 Contraste | Textos | Tokens con contraste AA (texto principal 14.6:1, secundario 7.4:1 en oscuro) |
| 4.1.2 Nombre, función y valor | Buscador, botón de tema, menú | Etiqueta asociada al `input`, `aria-label` en el botón de solo ícono, `aria-expanded` + `aria-controls` en el menú |
| 4.1.3 Mensajes de estado | Contador de resultados | `aria-live="polite"` anuncia el número de resultados |

### Auditorías

Medidas sobre la versión publicada en Vercel el 6 de diciembre de 2026. Capturas y reportes en
[`docs/auditorias/`](docs/auditorias); reporte completo en [`docs/reporte/`](docs/reporte).

**Lighthouse** (modo móvil):

| Vista | Rendimiento | Accesibilidad | Buenas prácticas | SEO | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Inicio | 100 | 100 | 96 | 100 | 1.1 s | 1.1 s | 30 ms | 0 |
| Ficha `/pais/ARG` | 99 | 100 | 96 | 100 | 1.1 s | 1.9 s | 0 ms | 0 |

![Lighthouse inicio](docs/auditorias/lighthouse-inicio.png)

**axe-core 4.14** (motor de axe DevTools, reglas WCAG 2.0 / 2.1 / 2.2 A y AA):

| Vista | Violaciones | Reglas que pasan | Revisión manual |
| --- | --- | --- | --- |
| Inicio | 0 | 46 | `color-contrast` en el botón «Siguiente»: 8.54:1 calculado a mano |
| Ficha | 0 | 39 | `color-contrast` en «Ver en el mapa» (8.54:1) y «Leer en Wikipedia» (16.56:1) |

**WAVE** (WebAIM):

| Vista | Errores | Errores de contraste | Alertas | AIM Score |
| --- | --- | --- | --- | --- |
| Inicio | 0 | 0 | 1 | 10 / 10 |
| Ficha | 0 | 0 | 1 | 10 / 10 |

La alerta es «Redundant link»: el logo y el enlace «Países» llevan al inicio. Es un patrón habitual y no incumple WCAG.

![WAVE inicio](docs/auditorias/wave-inicio.png)

**Prueba con teclado** (Tab, Shift+Tab, Enter, Escape):

| Paso | Resultado |
| --- | --- |
| Escribir «arg» en la búsqueda | `?q=arg`, 56 resultados |
| Tab hasta el chip «América» y Enter | `?q=arg&region=Americas`, 15 resultados |
| Tab hasta la primera card y Enter | Abre `/pais/ARG` |
| Tab hasta «Volver» y Enter | Regresa a `/?q=arg&region=Americas` |
| Menú mobile: Enter / Escape | `aria-expanded` false → true → false; el foco vuelve al botón |

**Antes / después:** el menú mobile era un dropdown solo con CSS que no anunciaba su estado. Se reemplazó por
`MobileMenu.tsx` con `aria-expanded`, `aria-controls` y cierre con Escape (WCAG 4.1.2).

## Design Tokens

Los tokens de la colección **Explorer App** de Figma están definidos con `@theme` en
[`src/styles.css`](src/styles.css) y se usan como utility classes de Tailwind:

| Grupo | Tokens | Ejemplo de clase |
| --- | --- | --- |
| Color | `primary`, `primary-hover`, `primary-active`, `secondary`, `background`, `surface`, `surface-subtle`, `text-primary`, `text-secondary`, `text-on-primary`, `border`, `focus`, `disabled-surface`, `disabled-text` | `bg-primary`, `hover:bg-primary-hover`, `text-text-secondary` |
| Espaciado | `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px, `xl` 32px, `2xl` 48px, `control` 48px, `chip` 44px, `card` 88px | `p-md`, `gap-sm`, `h-control`, `min-h-card` |
| Radio | `sm` 8px, `md` 12px, `pill` 999px | `rounded-md`, `rounded-pill` |
| Tipografía | `title`, `display`, `card`, `body`, `button`, `label` (tamaño, interlineado, peso y tracking) | `text-title`, `text-label` |
| Sombra | `header`, `card` | `shadow-header`, `shadow-card` |

El tema de daisyUI `explorer` usa los mismos valores, así los componentes de daisyUI heredan la identidad del diseño.

## Modo claro y oscuro

El botón con el ícono de sol / luna en el header cambia entre los temas de daisyUI `explorer` (claro) y `explorer-dark` (oscuro).

- El modo oscuro **no duplica clases**: en `src/styles.css` el selector `[data-theme="explorer-dark"]` redefine los mismos tokens (`--color-surface`, `--color-text-primary`, `--shadow-card`...) y todas las utility classes cambian solas. Los valores mantienen contraste AA (texto principal 14.6:1, secundario 7.4:1).
- La primera vez se usa la preferencia del sistema operativo; al pulsar el botón la elección se guarda en `localStorage`.
- Un script en el `<head>` aplica el tema antes de pintar la página, así no hay parpadeo al recargar.
- Los íconos exportados de Figma se pintan con máscara CSS (`Icon.tsx`) para que tomen el color del tema.

## Diseño responsive

| | Mobile (< 768px) | Tablet (≥ 768px) | Desktop (≥ 1024px) |
| --- | --- | --- | --- |
| Navegación | Menú desplegable | Enlaces horizontales | Enlaces horizontales + subtítulo |
| Hero | Apilado | Apilado | Texto y buscador en 2 columnas |
| Filtros | Chips con scroll horizontal | Chips en filas | Barra lateral vertical fija |
| Listado | 1 columna | 2 columnas | 2 columnas junto a filtros (3 en ≥ 1536px) |
| Ficha | Bandera arriba, datos en 2 columnas | Bandera lateral fija | Bandera 5/12 y datos 7/12 en 3 columnas |
| Paginación | Botones a ancho completo | Botones compactos | Botones compactos |

| Mobile | Tablet | Desktop |
| --- | --- | --- |
| ![Inicio mobile](docs/capturas/inicio-mobile.png) | ![Inicio tablet](docs/capturas/inicio-tablet.png) | ![Inicio desktop](docs/capturas/inicio-desktop.png) |
| ![Ficha mobile](docs/capturas/detalle-mobile.png) | ![Ficha tablet](docs/capturas/detalle-tablet.png) | ![Ficha desktop](docs/capturas/detalle-desktop.png) |

Modo oscuro:

| Mobile | Tablet | Desktop |
| --- | --- | --- |
| ![Inicio mobile oscuro](docs/capturas/inicio-mobile-dark.png) | ![Inicio tablet oscuro](docs/capturas/inicio-tablet-dark.png) | ![Inicio desktop oscuro](docs/capturas/inicio-desktop-dark.png) |
| ![Ficha mobile oscuro](docs/capturas/detalle-mobile-dark.png) | ![Ficha tablet oscuro](docs/capturas/detalle-tablet-dark.png) | ![Ficha desktop oscuro](docs/capturas/detalle-desktop-dark.png) |

## Referencias de Figma

- Archivo: [Explorer App — UX/UI Lab 1](https://www.figma.com/design/DKwDIaYIAOFChHVtslngNh/Explorer-App-%E2%80%94-UX-UI-Lab-1)
- Imágenes exportadas para Desktop, Tablet y Mobile: [`docs/figma/`](docs/figma)

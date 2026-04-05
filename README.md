# 📚 Manga History

Aplicación web local que lee el historial de tu navegador y muestra todos los mangas que has visitado, con portadas, capítulos y estadísticas.

## ¿Qué hace?

- Lee el historial directamente desde tu navegador (sin extensiones, sin permisos especiales)
- Detecta automáticamente el navegador instalado
- Agrupa visitas por manga, mostrando el último capítulo visto y la cantidad de visitas
- Busca portadas automáticamente desde la API de MyAnimeList (Jikan)
- Todo corre **100% local** — ningún dato sale de tu máquina

## Navegadores soportados

| Sistema | Navegadores |
|---------|------------|
| Windows | Chrome, Chrome Beta/Dev/Canary, Brave, Edge, Edge Beta/Dev, Opera, Opera GX, Opera Beta/Dev, Vivaldi, Firefox, Chromium, Yandex, Whale, Arc, Thorium |
| macOS   | Chrome, Chrome Canary, Brave, Edge, Opera, Opera GX, Vivaldi, Arc, Yandex, Whale, Firefox |
| Linux   | Chrome, Chrome Beta, Chromium, Brave, Edge, Opera, Opera GX, Vivaldi, Yandex, Firefox |

## Sitios de manga soportados

LectorXD · LectorTMO · ZonaTMO · TuMangaOnline · MangaDex · Manganato · MangaPlus · InManga · MangasNoSekai · Asura Scans · Reaper Scans · UnionMangas · TCB Scans · Flame Scans

También puedes agregar sitios personalizados desde la interfaz.

## Funcionalidades

- Filtro de búsqueda en tiempo real
- Ordenar por visitas, fecha o nombre
- Paginación (12 por página)
- Modo oscuro / claro
- Exportar lista a **TXT** o **Excel**
- Caché de portadas para no repetir llamadas a la API

## Instalación y uso

### Requisitos

- [Node.js](https://nodejs.org/) 18 o superior

### Pasos

```bash
# Clonar el repositorio
git clone https://github.com/Guntzx/manga-history.git
cd manga-history

# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm run dev
```

Abre el navegador en `http://localhost:4321`, selecciona los sitios que quieres buscar y haz click en **Buscar mis mangas**.

> **Nota:** El navegador debe estar cerrado o al menos no estar escribiendo en el historial mientras se hace la búsqueda, de lo contrario el archivo puede estar bloqueado.

## Tecnologías

- [Astro](https://astro.build/) — framework SSR
- [sql.js](https://sql.js.org/) — lectura de SQLite en Node.js
- [Jikan API](https://jikan.moe/) — portadas desde MyAnimeList
- [Tailwind CSS](https://tailwindcss.com/) — estilos
- [SheetJS](https://sheetjs.com/) — exportación a Excel

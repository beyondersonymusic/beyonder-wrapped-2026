# Project brief — Beyonder Wrapped 2026

## Descripción

Beyonder Wrapped 2026 es una experiencia web de fin de año, inspirada en el formato "Wrapped" de las plataformas
musicales, con la que Beyonder Agency celebra el trabajo de 2026 junto a los equipos regionales de Sony Music. No es
un producto de Spotify ni usa su marca.

## Público

Equipos de Sony Music de seis unidades: US Latin, México, Centroamérica y Caribe (CAC), 5020 Records, Chile y
Argentina, además del equipo de Beyonder. Acceso por enlace directo; sin autenticación.

## Objetivos

1. Agradecer y celebrar la colaboración del año con datos reales de trabajo conjunto (actividades, mensajes,
   calendario, personas destacadas, campañas, premios Latin Grammy de artistas de la región).
2. Ofrecer una experiencia emotiva e inmersiva: narrativa por diapositivas con animaciones y una canción por región.
3. Mantener todo en un único proyecto estático, fácil de actualizar y desplegar en Vercel.

## Alcance

**Incluido**

- Hub de selección con seis tarjetas regionales (sin estadísticas, para preservar la sorpresa).
- Seis Wrapped con el contenido de los prototipos originales, salvo exclusiones aprobadas.
- Reproductor musical personalizado con inicio por interacción y opción sin música.
- Página 404, metadatos, noindex provisional, configuración de Vercel.

**Fuera de alcance (por ahora)**

- Backend, base de datos, autenticación, CMS o APIs propias.
- Séptimo Wrapped LREG (sustituido por la futura sección compartida Beyond Borders).
- Revisión editorial profunda y curaduría definitiva de campañas (fases posteriores).
- Despliegue público (requiere autorización final sobre contenidos y audios).

## Experiencia esperada

1. El usuario abre el hub (o un enlace directo a su región).
2. En su Wrapped ve una pantalla de inicio: "Comenzar mi Wrapped" (con música) o "Continuar sin música".
3. Al comenzar, suena la canción de su región con un fade-in y aparece un reproductor flotante integrado al diseño.
4. Recorre la historia del año desplazándose; la música continúa sin reiniciarse.
5. Puede pausar, silenciar, ajustar volumen, adelantar, reiniciar o minimizar el reproductor, y volver al hub en
   cualquier momento (la música se desvanece y se detiene).

## Fases

- **Fase 01** (esta): migración a React, hub, rutas, reproductor, campañas excluidas (los stickers, retirados entonces, volvieron en la fase 03 como regalo secundario),
  Vercel preparado, documentación y pruebas.
- **Fases siguientes**: revisión editorial con el Excel, curaduría de campañas, Beyond Borders, nueva sección de
  cierre (regalo digital), mejoras visuales, autorización y despliegue.

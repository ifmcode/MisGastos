# Publicación legal, titular y revisión pendiente (TICKET-083)

**Fecha:** 08/12/2026
**Ticket:** TICKET-083 - Legal publication, owner data and counsel review (V1)
**Alcance:** `docs/legal/`, `features/legal/content/*.json`, `.github/workflows/deploy-legal-pages.yml` y documentación de release.

## Decisión del titular

- El responsable del tratamiento es **Isaac Fernández**, persona física (NIF
  `44733503K`), con domicilio en Calle Pedro Marichal, 7, 35400 Arucas, Las Palmas,
  España y correo `ifmcode@gmail.com`.
- Se descarta, por ahora, constituir una sociedad o asociación. La app se publica como
  persona física; una migración futura a SL obligaría a actualizar las páginas, el
  snapshot, Play Console y la memoria.
- La edad mínima pasa a **14+**. En España el consentimiento de datos desde los 14 años
  es válido, pero la capacidad contractual es a los 18; los términos piden autorización
  del representante legal para menores de 18. La asesoría debe confirmar este punto.
- La app es **gratuita en v1.0**. Los términos reservan la introducción futura de
  funciones de pago, suscripciones o publicidad, siempre actualizando términos y
  privacidad **antes** de activarlas. El mapa de datos y Play Data safety describen solo
  lo que hace v1.0.
- Se mantiene el **español como versión vinculante** y se publica la traducción inglesa
  en el lanzamiento.

## Publicación

- Textos finalizados a **versión 1.0** con fecha 08/12/2026: se retiraron los avisos de
  borrador, las instrucciones internas (“el titular debe confirmar”, “la asesoría legal
  debe confirmar”) y todos los marcadores.
- Posiciones cerradas: transferencias internacionales con los términos públicos de
  Google/Expo y cláusulas contractuales tipo cuando correspondan; retención del libro
  compartido con anonimización como «Usuario eliminado»; respuesta a solicitudes por
  correo en un mes; jurisdicción española con fuero del consumidor; sin DPO nombrado.
- Hosting: **GitHub Pages mediante GitHub Actions**. El workflow
  `.github/workflows/deploy-legal-pages.yml` copia solo `docs/legal/*.html` y
  `docs/legal/*.css` a `_site/legal/`, añade una redirección en la raíz y despliega.
  No publica `docs/project/` ni los `.md`.
- URLs canónicas:
  - `https://ifmcode.github.io/MisGastos/legal/`
  - `https://ifmcode.github.io/MisGastos/legal/privacy-policy.es.html`
  - `https://ifmcode.github.io/MisGastos/legal/terms.es.html`
  - `https://ifmcode.github.io/MisGastos/legal/legal-notice.es.html`
  - `https://ifmcode.github.io/MisGastos/legal/account-deletion.es.html`
- Requisito manual: **Settings → Pages → Source: GitHub Actions** en el repositorio. El
  titular lo activó el 08/12/2026; el run #2 desplegó el commit `48d23c6` y las diez URLs
  responden 200. `docs/project/` y los `.md` no se publican.
- Comprobación visual: escritorio 1280 px, móvil real 390 px sin scroll horizontal
  (`scrollWidth === innerWidth`) e impresión/PDF en blanco y negro legible.

## Revisión legal

- El titular decidió explícitamente **publicar antes de la revisión** para no bloquear la
  preparación de Play. Es un riesgo asumido y documentado; TICKET-083 **no se cierra**
  hasta que la asesoría firme.
- Se preparó un dossier privado (copia local en
  `.private/legal/legal-review-dossier.md`, ignorada por git y fuera del repositorio
  público) con el alcance, las decisiones, el mapa de datos y las preguntas abiertas
  (edad/capacidad, bases jurídicas, transferencias, retención, `targetName`, DPO,
  información LSSI, jurisdicción, plazo de borrado, monetización futura e inglés).
- **Resultado de la revisión:** pendiente. No hay cambios de texto derivados de asesoría
  todavía.

## Verificación

- `python3 scripts/extract-legal-content.py` regeneró los ocho JSON de
  `features/legal/content/`; no queda ningún `PENDIENTE` ni aviso de borrador en el
  snapshot.
- `npx jest features/legal`: 2 suites, 7 tests correctos.
- `npx tsc --noEmit`, `npx expo lint`, `npx jest` y `npm run check:copy`: ver resultado en
  el cierre de la sesión.
- Comprobación de enlaces internos y del cambio de idioma en las nueve páginas HTML.

## Pendiente

1. Revisión por asesoría legal y registro del resultado (bloquea el cierre del ticket).
2. Play Console: privacidad, eliminación de cuenta y formulario de Data safety; el
   borrador de respuestas está en `docs/legal/data-safety.md`.
3. Confirmar en el proyecto de release que las reglas de purga de TICKET-081 están
   desplegadas.
4. Enlazar estas URLs desde la navegación y la política de cookies web de TICKET-082
   (post-V1).
5. Confirmar el estado de Cloud Functions y, si no está desplegado, ajustar la mención
   “cuando se despliegue” de la política.

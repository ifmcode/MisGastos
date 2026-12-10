<div align="center">

# 💸 MisGastos

**Tus finanzas personales, hoy. Compartidas mañana.**

Aplicación multiplataforma para gestionar carteras, ingresos, gastos y transferencias,
con la meta de incorporar gastos compartidos al estilo Splitwise.

[![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com)
[![NativeWind](https://img.shields.io/badge/NativeWind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://www.nativewind.dev)
[![Jest](https://img.shields.io/badge/Jest-30-C21325?logo=jest&logoColor=white)](https://jestjs.io)

![Estado](https://img.shields.io/badge/estado-MVP_en_desarrollo-orange)

</div>

## 📖 Sobre el proyecto

**MisGastos** es una app de finanzas personales construida con **Expo** y **React Native**.
Permite organizar el dinero en varias carteras, registrar ingresos y gastos, transferir
saldo entre carteras y consultar el panorama general desde un dashboard.

El objetivo a futuro es evolucionar hacia una mezcla entre un gestor de gastos personal y
**Splitwise**: amigos, grupos, gastos compartidos y liquidación de deudas, sin perder la
simplicidad de uso.

## ✨ Características actuales

- 🔐 **Autenticación** con email/contraseña, registro, recuperación de contraseña y Google. El campo de contraseña oculta el texto por defecto y muestra un ojo dentro del propio campo para mostrarlo u ocultarlo: la etiqueta accesible (es/en) describe la acción siguiente y el estado, tocar el ojo no envía el formulario, no cierra el teclado y no mueve el cursor, y la contraseña vuelve a ocultarse al cambiar entre iniciar sesión y registro y al entrar de nuevo (TICKET-086).
- 👛 **Carteras múltiples** con nombre, moneda, tipo, color, icono y saldo inicial. La creación vive solo en el botón flotante **+**, centrado en la pantalla, así que la cabecera no repite una acción duplicada. El formulario elige la moneda en la misma fila compacta **Moneda: EUR € · Cambiar** que los gastos compartidos, y la bloquea al editar una cartera existente.
- 👝 **Cartera principal automática**: cada cuenta recibe una única «Cartera principal» en su primera carga autenticada, tanto con email/contraseña como con Google, sin necesidad de abrir **Carteras** y sin bloquear la interfaz. Es una cartera normal: icono, color y tipo por defecto, incluida en el total y con saldo 0, con la moneda preferida del perfil (EUR si aún no hay perfil) y el nombre en el idioma activo en ese momento, que queda guardado y no se vuelve a traducir. Se puede renombrar, archivar y eliminar como cualquier otra. Las cuentas anteriores sin carteras la reciben en la siguiente carga y nunca se vuelve a crear: si borras todas las carteras, la cuenta se queda con cero carteras.
- 🔀 **Orden manual de carteras**: el encabezado de la lista de **Carteras** tiene un interruptor **Reordenar** que cambia a modo orden y un **Listo** para salir. En ese modo cada cartera activa muestra flechas arriba/abajo con etiqueta accesible, deshabilitadas en los extremos y mientras se guarda; el botón flotante **+** se oculta y tocar una fila ya no abre sus acciones. La posición se guarda por cuenta en `sortOrder`, se aplica de forma optimista y, si el guardado falla, se restaura el orden anterior con un error traducido. El mismo orden lo reutilizan el slider de carteras de **Inicio**, los selectores de cartera, los filtros y los totales, sin una segunda regla de ordenación; las carteras archivadas no se mueven y una cartera nueva se añade al final. Antes del primer reordenamiento la lista mantiene el orden actual (más reciente primero) y el reordenamiento necesita conexión: no hay arrastrar y soltar ni cola offline (TICKET-080).
- ⚖️ **Inclusión en el total** configurable por cartera.
- 💸 **Ingresos y gastos** con actualización atómica del saldo de la cartera.
- 🧾 **Historial de movimientos** con filtros y ordenamiento.
- 🗓️ **Fecha sin escritura manual**: los formularios de movimientos, transferencias, gastos compartidos, gastos de grupo y liquidaciones, y los filtros de fechas, eligen el día con los chips **Hoy**/**Ayer** (y **Último** en movimientos y transferencias) o con el calendario, siempre fijo a la derecha de los chips. Una línea resume la selección con **Fecha seleccionada: DD/MM/AAAA** cuando el día no es rápido; un error de fecha ocupa ese mismo hueco.
- 🔁 **Transferencias entre carteras** de la misma moneda, con historial inmutable y detalle de cada transferencia con editar y eliminar.
- 🖲️ **Selector de cartera único**: los cinco campos de cartera (movimiento, origen y destino de una transferencia, gasto compartido con el registro en cartera en **Sí** y la cartera opcional de la liquidación) muestran un solo botón **Seleccionar cartera** que abre la lista en un diálogo de solo lectura. Al elegir, el botón muestra el icono de la cartera, su nombre, su moneda y, si está archivada, su etiqueta; al volver a abrirlo se puede cambiar. Ningún registro nuevo parte con cartera: **Guardar** siempre valida y muestra el error traducido de cartera obligatoria (origen o destino en las transferencias) en lugar de desactivar el botón, y el error desaparece en cuanto se elige una. El destino de una transferencia se vacía al cambiar el origen y permanece deshabilitado hasta que exista uno. En la liquidación, **Sin cartera** es la primera fila del diálogo y sigue siendo una opción válida (TICKET-065).
- 🏷️ **Selector de categoría único**: cada campo de categoría muestra un solo disparador con **Seleccionar categoría** cuando no hay ninguna y, al elegir, el icono y el nombre de la categoría con un chevron. El diálogo lista las categorías del tipo del movimiento, marca la seleccionada y, solo en movimientos, permite crear una nueva en línea; los gastos compartidos y las liquidaciones no crean. Ningún movimiento, gasto compartido ni ingreso de liquidación parte con categoría: cambiar el tipo de un movimiento limpia la categoría incompatible, el ingreso de la liquidación usa el mismo diálogo y una categoría de movimiento ausente muestra el error traducido, el aviso junto a las acciones y no escribe nada (TICKET-066).
- 📊 **Dashboard** con totales globales y por cartera agrupados por moneda, tres movimientos y tres transferencias recientes, detalle de movimientos y transferencias con editar y eliminar, acceso al historial completo y datos refrescados al volver a la pestaña.
- 👤 **Perfil y moneda preferida** en Ajustes: nombre visible editable y sincronizado con Firebase Auth, correo de la cuenta, moneda por defecto para las nuevas carteras y moneda provisional de los movimientos y transferencias nuevos, que ya no preseleccionan cartera (la moneda se toma de la cartera elegida, una edición conserva lo guardado y una transferencia mantiene origen y destino en la misma moneda), y el interruptor **Registrar los gastos compartidos en una cartera por defecto**, que solo se aplica a los gastos compartidos nuevos.
- 👥 **Social y solicitudes**: la pestaña **Social** muestra en la esquina superior derecha de su cabecera un botón de icono con una insignia destacada que lleva el contador de pendientes (solicitudes de amistad recibidas y enviadas, invitaciones de grupo recibidas y solicitudes para unirse a tus grupos, con tope `99+` y sin insignia cuando no hay ninguna), abre siempre `/social/requests` y sigue visible mientras la lista de amigos carga o ha fallado. Debajo, un selector **Tus amigos** / **Tus grupos** (los grupos ya están activos, con invitaciones, detalle y gestión de miembros y un máximo de 20) y la lista de amigos con su saldo derivado (**Te debe** / **Le debes** / **En paz**). Tocar un amigo abre `/social/friends/[uid]`, que muestra nombre, correo, fecha de amistad, un saldo por cada moneda, permite eliminar la amistad con confirmación y muestra un historial unificado en el que se entremezclan por fecha los gastos compartidos y las liquidaciones, con cada fila clicable hacia su detalle. El historial se corta en la última liquidación que dejó la deuda a cero: lo anterior queda como saldado y oculto tras **Ver gastos anteriores** aunque se añadan gastos nuevos, y al desplegarlo aparece bajo el separador **Movimientos saldados**. La fila ya no elimina: solo navega. El botón flotante abre un menú con **Añadir amigo**, **Crear grupo** y **Unirse a grupo**; **Añadir amigo** lleva a `/social/add-friend`, donde viven la búsqueda por correo exacto y el envío de solicitudes, y **Unirse a grupo** abre `/social/groups/join` para entrar con el código de un grupo. El saldo se calcula a partir de los gastos compartidos activos y se agrupa por moneda, nunca se convierte ni se suma entre monedas. Tocar un gasto compartido abre `/social/expenses/[expenseId]`, un detalle de solo lectura con descripción, total, moneda, fecha, pagador, modo de reparto, la parte de cada participante y marcas de tiempo; el lápiz abre el formulario precargado y la papelera elimina con confirmación y vuelve al detalle del amigo ya refrescado; un gasto borrado o desconocido muestra el estado seguro de gasto ausente.
- 🤝 **Gastos compartidos 1:1** entre dos amigos, con reparto **igual o por importes fijos** y redondeo determinista que siempre suma el total exacto (el dominio mantiene además porcentaje y participaciones para la fase de grupos). Moneda por gasto en una fila compacta **Moneda: EUR € · Cambiar** (la acción abre un selector en diálogo; los gastos nuevos parten de la moneda preferida del perfil y las ediciones muestran la guardada), formulario en hoja con amigo, moneda, fecha, quién pagó y los campos de cada modo; en el reparto por importe, una línea viva bajo los participantes muestra `Total … · Falta: …`, **Completo** o `Sobra: …`, se recalcula en cada pulsación y solo informa: la validación de siempre decide si se puede guardar. Editar y eliminar (borrado lógico con historial). La lista vive en el detalle del amigo, no en la pestaña **Social**, y el FAB de ese detalle crea un gasto con el amigo ya seleccionado y bloqueado.
- 🏦 **Registro opcional en cartera de los gastos compartidos que pagas tú**: cuando pagas tú, el interruptor **¿Registrar el gasto en una cartera?** decide tu lado personal. Con **Sí** se muestran la cartera y la categoría (ambas obligatorias y solo con carteras activas de la misma moneda) y se crea o sincroniza en la misma transacción atómica **un único movimiento de gasto** en **Movimientos**; si no hay carteras activas en esa moneda, el formulario bloquea el guardado y te indica que crees una en **Carteras**. Con **No** el bloque desaparece, se limpian cartera y categoría, no se crea movimiento ni cambia ningún saldo y el gasto vive solo en el libro compartido. El estado del interruptor no se guarda: se deriva de la cartera o el movimiento enlazado, así que un gasto antiguo pagado por ti con movimiento aparece como **Sí** y uno sin movimiento como **No**, sin avisos que bloqueen la lectura o el guardado. Los gastos nuevos parten de la preferencia de Ajustes (**No** por defecto) y una edición siempre muestra su propio estado. La deuda con el amigo es idéntica con **Sí** o **No**. Cambiar el pagador al amigo revierte el saldo exactamente una vez, borra lógicamente el movimiento (que desaparece de **Movimientos**) y oculta el interruptor y el bloque. La categoría vinculada se elige explícitamente cuando el interruptor está en **Sí**: no se crea ni se aplica **Gastos compartidos** por defecto, el selector no la ofrece ni la preselecciona y el error de categoría se muestra bajo el campo. Si el guardado se bloquea (por ejemplo, una cartera de otra moneda o saldo insuficiente), el aviso junto a **Guardar** no duplica el mensaje del campo: muestra el error del servidor o un recordatorio de revisar los campos marcados. El movimiento conserva la etiqueta **Compartido**, abre `/social/expenses/[expenseId]` y no se edita ni borra desde **Movimientos**.
- ➕ **Menú de creación en Movimientos**: el botón flotante abre un único menú con **Nuevo movimiento**, **Gasto con amigo** y **Gasto de grupo**. La cabecera de la pestaña solo conserva los filtros, así que el FAB es la única forma de crear. **Gasto con amigo** reutiliza el mismo formulario de gasto compartido sin amigo preseleccionado (el campo es visible y obligatorio) y se deshabilita con un aviso que apunta a **Social** cuando no hay amistades aceptadas; mientras los amigos cargan o si falla la carga, el aviso es neutro y nunca afirma que no haya amigos. **Gasto de grupo** abre primero un selector de grupos y después el formulario del grupo elegido; se deshabilita con un aviso que apunta a **Social** cuando no hay grupos y permanece neutro mientras cargan o si falla la carga. Tras crear desde cualquier acción se refrescan la lista de movimientos y los saldos de las carteras.
- 👨‍👩‍👧 **Grupos**: crea un grupo con nombre, moneda por defecto (EUR, USD, GBP, JPY o CHF) y descripción opcional, e invita en el mismo paso a amigos aceptados. Cada invitado ve la invitación en la bandeja única (`/notifications`, pestaña **Pendientes**) y decide allí, junto a las solicitudes de amistad y las peticiones de entrada; hasta que acepta no es miembro, pero su plaza queda reservada. **Tus grupos** lista los grupos a los que perteneces con nombre, moneda por defecto, número de miembros y tu saldo neto por moneda (o **En paz**), y cada fila abre `/social/groups/[groupId]`, con cabecera, hoja de detalles (descripción, moneda, miembros, estado de **Deudas simplificadas** y **Editar grupo** para el propietario), lista de miembros e invitaciones pendientes. Solo el propietario edita nombre, descripción y moneda, invita a más amigos, cancela invitaciones pendientes y quita a un miembro con confirmación (nunca a sí mismo); volver a invitar reabre la misma invitación. El máximo es de 20 miembros, propietario incluido, y las invitaciones pendientes reservan su plaza. Cada grupo tiene un **código para unirse** de 8 caracteres, estable y visible para todos los miembros en **Detalles del grupo** con **Compartir código**, que se genera al crear el grupo y que un grupo antiguo crea desde esa hoja con **Generar código** (solo el propietario; el resto ve un aviso). Con ese código, cualquier persona autenticada entra desde **Unirse a grupo** en el FAB de Social, ve el nombre del grupo y envía una solicitud; una solicitud repetida, ya resuelta o de alguien que ya es miembro se rechaza con un mensaje claro y un código inválido no escribe nada. El propietario gestiona las **Solicitudes para unirse** de todos sus grupos desde la bandeja única, junto a las invitaciones y las solicitudes de amistad, con nombre del grupo, solicitante, fecha y aceptar/rechazar por fila; la solicitud entra como tarjeta accionable (sin notificación duplicada) y solo el resultado llega como notificación in-app a cada interesado. El detalle del grupo ya no muestra la cola. Aceptar respeta el límite de 20 y una solicitud rechazada no se reabre. Los gastos de grupo ya están disponibles (TICKET-009): el detalle del grupo muestra la lista de gastos con fecha, descripción, quién pagó y tu parte, un FAB para añadirlos y un detalle de solo lectura con editar/eliminar para el propietario, el creador o quien pagó. Los saldos de grupo se derivan de gastos y liquidaciones (TICKET-010). Si no eres el propietario sales del grupo con **Salir del grupo** y confirmación, y el propietario ve el aviso de que antes debe transferir la propiedad; volver a entrar exige una invitación o el código. La salida y la expulsión quedan bloqueadas mientras el saldo neto del miembro no sea cero en todas las monedas: el diálogo muestra el importe y la dirección de cada moneda y un **Liquidar** que abre la ruta de liquidación del grupo. El propietario transfiere la propiedad a otro miembro activo con la acción de llave de su fila (solo el propietario y nunca a sí mismo); el nuevo propietario edita, invita y expulsa, y el antiguo sigue siendo miembro. Los miembros consultan la **Actividad del grupo** en el mismo detalle del grupo: una sola lista une los gastos y liquidaciones activos (cada uno una vez, con pagador, total y tu parte) con las ediciones, eliminaciones, entradas, salidas, expulsiones, transferencias y cambios del grupo y de sus ajustes, y **Cargar más** pagina lo antiguo; no hay ruta ni botón aparte, y la actividad empieza a registrarse con esta versión aunque los gastos y liquidaciones anteriores siguen visibles.
- 🧮 **Gastos de grupo**: cada gasto vive en `groupExpenses` con su propio `groupId`, importe en céntimos y **moneda por gasto** (el formulario parte de la moneda por defecto del grupo y nunca convierte). El formulario elige a los participantes (todos los miembros activos marcados por defecto, sin atajo de selección, solo los seleccionados reciben parte), permite que quién pagó quede fuera del reparto (paga por los demás) y ofrece dos modos: **Igual** e **Importe** (el dominio conserva **Porcentaje** y **Partes** para los gastos ya guardados, que siguen editables con su modo visible). El reparto reutiliza el motor común con redondeo por mayor resto, así que las partes siempre suman el total exacto. Cualquier miembro activo crea; el propietario, el creador o quien pagó editan y eliminan con borrado lógico; el resto solo lee. La lista aparece en el detalle del grupo (más reciente primero, con carga, error y vacío; sus datos se refrescan al volver a la pantalla), el FAB añade un gasto y tocar una fila abre `/social/group-expenses/[expenseId]`, un detalle de solo lectura con participantes y sus partes. Un gasto que referencia a alguien que ya no está en el grupo queda en solo lectura (aviso incluido) y solo se puede eliminar. El gasto puede enlazar opcionalmente una cartera personal del pagador (TICKET-069); los saldos del grupo se calculan en TICKET-010 y nunca dependen de ese enlace.
- 🏦 **Registro opcional en cartera de un gasto de grupo que pagas tú**: cuando eres el pagador, el interruptor **¿Registrar el gasto en una cartera?** decide tu lado personal. Con **Sí** se muestran la cartera y la categoría (obligatorias, solo carteras activas de la misma moneda) y se crea un único movimiento de gasto en **Movimientos** dentro de la misma transacción atómica que el gasto del grupo; con **No** no hay movimiento ni cambio de saldo y la deuda del grupo es idéntica. El estado no se guarda: se deriva de la cartera y el movimiento enlazados, los gastos nuevos parten de la preferencia de Ajustes (**No** por defecto) y una edición muestra su propio estado. Cambiar el pagador, desactivar el interruptor, cambiar a una moneda sin cartera compatible o eliminar el gasto revierte la cartera exactamente una vez y borra lógicamente el movimiento; editar importe, fecha, moneda, cartera o categoría lo actualiza de forma atómica. El movimiento lleva la etiqueta **Grupo**, abre `/social/group-expenses/[expenseId]` y no se edita ni borra desde **Movimientos**; el detalle del gasto muestra **Cartera** y **Movimiento vinculado** solo al pagador. Un miembro que no pagó recibe `LINKED_MOVEMENT_FOREIGN` al intentar editar o eliminar un gasto enlazado, y las rules nuevas están pendientes de despliegue.
- 💰 **Saldos de grupo**: cada gasto reparte su importe entre los participantes y cada liquidación mueve el saldo entre los dos implicados, así que el saldo neto por miembro y moneda es siempre `pagado − cuota` y la suma de todos los saldos es cero en cada moneda (nunca se convierte ni se suma entre monedas). El detalle del grupo muestra solo la lista cruda de saldos por miembro cuando hay deudas pendientes; si no hay ninguna, oculta **Saldos** y deja **En paz** bajo el número de miembros y la moneda. **Liquidar deudas** abre el paso con **Quién debe a quién**, donde eliges la deuda a liquidar. La lista de **Tus grupos** muestra tu saldo por moneda (o **En paz**) en cada fila. El propietario decide con **Simplificar deudas** (activado por defecto; su estado se ve en **Detalles del grupo**) si la lista sugiere transferencias simplificadas o muestra las deudas directas: las sugerencias son deterministas, usan como máximo `n−1` transferencias y nunca piden más de lo que dice el saldo. Editar o eliminar un gasto recalcula todo sin recargar la pantalla.
- 🤝 **Liquidaciones de grupo**: desde **Liquidar deudas**, el deudor o el acreedor elige la pareja y la moneda en la lista de deudas y abre `/social/groups/[groupId]/settle` con el importe completo precargado (editable, parcial, con la deuda restante en vivo) y fecha y nota opcionales. Solo los dos implicados pueden registrarla, editarla o eliminarla; el resto ve la deuda en modo lectura. El acreedor puede enlazar opcionalmente una cartera activa de la misma moneda y una categoría de ingreso, que crea un ingreso normal con la etiqueta **Liquidación** y abre `/social/group-settlements/[settlementId]` (nunca el detalle personal). El importe se bloquea cuando el acreedor ya enlazó el ingreso, el deudor no puede borrar mientras ese ingreso exista y el borrado revierte la cartera exactamente una vez. El otro miembro recibe una notificación in-app que abre la liquidación. Los gastos y las liquidaciones comparten un **historial lineal** en el detalle del grupo, como el de un amigo: cada liquidación aparece entre los gastos con su fecha y abre su detalle. Las liquidaciones viven en `groupSettlements` con su `groupId`, se aplican al saldo inmediatamente y el toggle de simplificación también decide qué deuda se puede liquidar. El historial de actividad del grupo, que incluye estas liquidaciones y los cambios de miembros y ajustes, es la sección **Actividad del grupo** del propio detalle.
- 🤝 **Liquidación de deudas 1:1 directa**: cualquiera de los dos amigos puede liquidar total o parcialmente la deuda sin confirmación del otro; el importe se limita a la deuda de la moneda elegida y la dirección se deriva del saldo (**Yo pago** / **Me paga**). El importe abre con la deuda completa de la moneda elegida y sigue editable: bajo el campo, una línea viva indica lo que falta (**Te faltan …**) o que con ese importe la deuda queda saldada, y el antiguo interruptor **Toda la deuda / Parte de la deuda** ya no existe. Si el acreedor ya enlazó un movimiento, el importe sigue bloqueado como hasta ahora. La fecha de la transferencia es opcional: por defecto hoy, admite días pasados y rechaza fechas futuras. Solo el acreedor puede enlazar opcionalmente una cartera de ingreso, en el momento o después desde la notificación; el otro amigo recibe una notificación in-app, la campana del dashboard muestra las no leídas y `/notifications` abre el detalle. El detalle del amigo integra cada liquidación como una fila más del historial unificado, junto a los gastos compartidos, y cuando la deuda queda saldada oculta todo el historial tras **Ver gastos anteriores**. El detalle de la liquidación permite editar y eliminar arriba a la derecha, y el ingreso enlazado aparece en **Movimientos** con la etiqueta **Liquidación**.
- 🤝 **Elección de la deuda por moneda antes de liquidar**: si la pareja debe dinero en dos o más monedas, **Liquidar deudas** abre primero una lista con una fila por moneda (código y símbolo, importe pendiente, **Yo pago** / **Me paga** y chevron). Elegir una abre el formulario fijado a esa moneda, con la deuda completa precargada, la divisa visible y sin selector de moneda dentro. Con una sola moneda el paso no aparece; si la moneda elegida deja de tener deuda mientras el formulario está abierto, se vuelve a preguntar y nunca se cambia de moneda en silencio. Volver desde el formulario regresa a la lista y volver desde la lista, al detalle del amigo; si la deuda desaparece con el paso abierto, se muestra **No hay deuda que liquidar.** (TICKET-064).
- 🔔 **Bandeja de notificaciones in-app**: `/notifications` es la única bandeja y abre en **Pendientes** con dos segmentos, **Pendientes** y **Vistas**, cada uno con su contador y su estado vacío. **Pendientes** empieza por las acciones que esperan respuesta —solicitudes de amistad entrantes y enviadas, invitaciones a grupo y peticiones para unirse a tus grupos— con sus botones de aceptar, rechazar o cancelar, y debajo van los avisos. La campana de Inicio es el único acceso y su insignia suma los avisos sin leer y las acciones pendientes; las invitaciones y peticiones ya no generan notificación aparte, así que un mismo hecho nunca suma dos veces. Las filas muestran el icono del evento, el nombre del amigo, el importe y la moneda de las liquidaciones, la fecha relativa y el marcador de no leída en ambos segmentos. **Marcar todo como leído** solo aparece en **Pendientes** y solo cuando hay algo sin leer, y respeta los sellos de lectura ya existentes. Un aviso flotante de 4 segundos aparece en primer plano, uno cada vez y en orden de llegada, sin contador; se puede tocar o cerrar, nunca se muestra con la bandeja abierta y cerrarlo mueve la fila a **Vistas** sin marcarla leída. Al abrir una notificación se escriben los dos sellos y, al volver, regresas a la pantalla donde estabas: la bandeja si abriste una fila y la pantalla que interrumpió el aviso si lo tocaste. El acreedor ve **Recibir el dinero** al principio del detalle de la liquidación para elegir la cartera de ingreso opcional (también puede enlazarla o quitarla después), mientras que el deudor no ve ninguna fila de cartera de ingreso.
- 🔔 **Notificaciones push con la app cerrada**: con `EXPO_PUBLIC_EAS_PROJECT_ID` configurado y el permiso del sistema concedido, el dispositivo registra un token de Expo y una Cloud Function envía un push localizado por cada aviso de la bandeja (liquidaciones, gastos de grupo y resultados de solicitudes). El aviso del sistema muestra solo el tipo y el importe, nunca nombres, concepto ni notas, y al tocarlo abre el mismo destino que la fila de la bandeja (con el detalle del amigo como padre si no hay historial). En primer plano el push del sistema se silencia para que el banner in-app sea la única presentación y no se duplique; si se deniega el permiso, la bandeja sigue funcionando igual y **Ajustes → Notificaciones** explica el estado y abre los ajustes del sistema. En **Ajustes**, si el sistema todavía permite volver a preguntar, el botón vuelve a abrir el modal nativo; si el bloqueo es permanente o es iOS, abre los ajustes del sistema. Sin proyecto EAS, en simulador o en web el estado es **No disponibles** y no se registra token. Las reglas de `deviceTokens`/`pushDeliveries` y la función están **pendientes de despliegue** y la validación en dispositivos físicos está pendiente (TICKET-052).
- 🔐 **Borrado sin saldos pendientes y deuda huérfana (TICKET-087)**: **Ajustes → Eliminar cuenta** ya no exige liquidar deudas 1:1 ni de grupo; solo pide conexión, sin cambios pendientes y reautenticación. Si el usuario es propietario de un grupo con más miembros, elige un sucesor por grupo antes de borrar y la propiedad se transfiere antes de salir. El libro compartido se conserva con el uid seudónimo y las cuentas eliminadas conservan solo su último nombre visible con la etiqueta «Cuenta eliminada»; su correo y su perfil público se borran. El participante afectado puede **Cerrar saldo** con un write-off (`writeOff: true`, sin wallet ni notificación) para dejar el saldo activo a cero. Las notas libres se conservan y se tratan como dato personal retenido, no como anónimo. Las reglas están **desplegadas** y los textos publicados; la revisión legal está aceptada y las declaraciones de Play se completan en **TICKET-090**.
- 🔐 **Cuentas eliminadas sin uid y sin registros nuevos (TICKET-091)**: una cuenta eliminada se muestra como «Cuenta eliminada» en la lista de amigos, el detalle, las liquidaciones, los selectores, las invitaciones y solicitudes, la moderación de grupos, la actividad, los balances y la bandeja de notificaciones; su uid nunca aparece en un texto, en una etiqueta o pista de accesibilidad ni en una notificación. Con ella no se pueden crear gastos compartidos ni invitaciones de grupo nuevas (el formulario lo explica y el selector la excluye), mientras que el histórico sigue visible y editable. En una deuda huérfana, la sección ofrece **Registrar pago** en ambas direcciones junto a **Cerrar saldo**, y el acreedor conserva el enlace opcional de la cartera de ingreso; el pago no envía notificación a la cuenta eliminada. Las reglas de Firestore que añaden el perfil público vivo a la creación de gastos compartidos están **pendientes de despliegue** y la validación manual en dos cuentas se completa en **TICKET-090**.
- 🔐 **Nombre conservado de una cuenta eliminada (TICKET-092)**: quien ya tenía agregada a una persona o compartía un grupo con ella ve su **último nombre visible** junto a la etiqueta roja «Cuenta eliminada»; el correo, el perfil público y la identidad descubrible se siguen borrando y el nombre no se usa para búsquedas ni para crear registros. El nombre se guarda por amistad y por grupo, se refresca en el sync del perfil y se conserva en la caché offline. La versión 1.1 de los textos legales (política, borrado, términos y Data safety) fue revisada por asesoría y **publicada el 10/12/2026**. Las reglas están pendientes de despliegue y la validación en dos cuentas queda en **TICKET-090**.
- 🔐 **Búsqueda por correo sin listado masivo (TICKET-088)**: `publicProfiles` ya no se puede listar; la búsqueda exacta por correo resuelve `emailIndex/{correo normalizado}` (solo el uid) y después lee el perfil por su uid, así que ninguna colección permite enumerar cuentas ni correos. El índice se escribe o refresca en cada sincronización del perfil, se borra al eliminar la cuenta y se regenera si falta en el siguiente sync, sin backfill. Sin cambios visibles en las pantallas, sin Cloud Function y sin dependencias nuevas. Las reglas están **pendientes de despliegue** y la validación manual en dos cuentas (búsqueda y solicitud, y borrado con ambos documentos) se completa en **TICKET-090**.
- 🔐 **Privacidad, términos y eliminación de cuenta**: **Ajustes → Privacidad y términos** abre un centro legal dentro de la app, y el login, la verificación de correo y el registro enlazan a la misma pantalla sin necesidad de sesión. Las páginas públicas viven en `docs/legal/` y están publicadas en `https://ifmcode.github.io/MisGastos/legal/` (español vinculante e inglés); la app muestra los mismos documentos nativamente, sin navegador ni conexión. **Ajustes → Eliminar cuenta** abre `/account-deletion` y ya no exige liquidar deudas: solo conexión, sin cambios pendientes, reautenticación y, si el usuario posee grupos con más miembros, elegir un sucesor por grupo. El libro compartido se conserva con el uid seudónimo y el último nombre visible bajo la etiqueta «Cuenta eliminada»; el correo y el perfil público se borran. El participante afectado puede cerrar el saldo huérfano con un write-off. Las reglas de Firestore (incluidas las de TICKET-087) están desplegadas, la validación en dispositivo está confirmada y la revisión legal está aceptada. La versión 1.1 de los textos, con el nombre conservado, está revisada y publicada el 10/12/2026. Las declaraciones de Play/Data safety y el envío a la tienda se completan en **TICKET-090**; la web y las cookies quedan en **TICKET-082** (post-V1).
- 📤 **Exportación de datos (XLSX y PDF)**: **Ajustes → Exportar datos** abre `/export`, donde eliges **Todas las carteras** (por defecto, activas y archivadas) o una sola, y un rango **desde**/**hasta** libre y opcional (sin fechas se exporta todo el historial; nunca se fuerza un mes). Genera un libro XLSX de seis hojas —`Gastos`, `Ingresos`, `Transferencias`, `Carteras`, `Categorías` y `Ajustes`— con el mismo formato que el export por periodos de My Finance: título en la fila 1, cabeceras fijas en español en la fila 2 y datos desde la fila 3, más `Notas`/`Id` al final. Los importes conservan su divisa real sin conversión (el par de la divisa de la cuenta siempre, el de la divisa predeterminada solo si coincide y el tercer par vacío; las transferencias son de una sola divisa), las fechas van en ISO, las notas quedan en `Notas` y una transferencia de una sola cartera sigue mostrando los nombres de las dos. El nombre incluye cuenta, ámbito y rango (`misgastos-<cuenta>-<ámbito>-<rango>.xlsx`). En móvil se comparte con la hoja del sistema (`expo-sharing`) y en web se descarga; un PDF de solo lectura con el mismo contenido se genera con `expo-print` (ventana de impresión en web) y nunca sirve de importación. Todos los datos se leen del usuario autenticado y la exportación **nunca** incluye gastos compartidos, liquidaciones, grupos ni amigos; si el rango no tiene movimientos ni transferencias se avisa y no se crea un archivo vacío. La generación es local, sin backend. El PDF se validó el 03/12/2026 en Android (con historial grande), el simulador de iOS y web (Chrome y Safari con historial normal), y la hoja de compartir y la descarga web funcionan (TICKET-013).
- 📥 **Importación de datos (XLSX)**: **Ajustes → Importar datos** abre `/import`, donde eliges un libro XLSX —el que genera **Exportar datos** o un export por periodos de My Finance (`ru.innim.my_finance`)— con el selector de archivos nativo y una entrada de archivo en web. Un solo lector acepta ambas fuentes: exige las hojas `Gastos`, `Ingresos` y `Transferencias`, el título de la fila 1 y las cabeceras fijas en español de la fila 2, y lee las hojas opcionales `Carteras`, `Categorías` y `Ajustes`; admite fechas ISO y números de serie de Excel, resuelve `"BBVA | Diario"` a la cartera `BBVA`, prefiere el par de la divisa de la cuenta con el par predeterminado como respaldo y nunca convierte importes. Nada se escribe antes de validar y confirmar una previsión con carteras, categorías, movimientos, transferencias, elementos omitidos y conflictos; las carteras y categorías nuevas se pueden renombrar antes de crearlas y cada choque de nombre o de `Id` se resuelve con **reutilizar**, **renombrar** u **omitir**, sin fusionar nada en silencio. Los `Ajustes` del archivo (moneda, idioma y tema preferidos) se aplican solo al confirmar y se pueden omitir. La importación es aditiva e idempotente por la columna `Id` y, en las filas externas sin id, por una huella determinista (con la salvedad documentada de las filas idénticas), informa de los fallos parciales y nunca trae gastos compartidos, liquidaciones, grupos ni amigos. Escribe en línea a través de los repositorios existentes aunque el modo offline-first esté activo, porque la cola local validaría contra las carteras y categorías cacheadas y dejaría el archivo a medias; la siguiente sincronización rellena la caché. No hay importación JSON (TICKET-053).
- 🌍 **Internacionalización** español/inglés con selector en Ajustes y preferencia persistida.
- 🌗 **Soporte de tema claro/oscuro** según la preferencia del sistema o un ajuste manual.
- 🧩 **Componentes compartidos** reutilizados por carteras, movimientos, transferencias, categorías, dashboard y Social: estados de carga/error/vacío, cabeceras y acciones de formulario, campos de importe/notas/fecha, modales page-sheet, tarjetas de fila, botón flotante centrado, el menú de acciones del FAB (`FabActionMenu`), que hoy usan los FAB de Social y de Movimientos, y el botón de icono con insignia de contador (`IconBadgeButton`), que comparten la campana del dashboard y la cabecera de Social con una sola insignia destacada y el tope `99+`.
- 📴 **Sincronización offline** detrás de `EXPO_PUBLIC_OFFLINE_FIRST` (apagado por defecto): con la marca activa, crear, editar y borrar gastos, ingresos y transferencias funciona sin conexión y sobrevive al reinicio, con el saldo mostrado como `serverBalance + cambios pendientes`. Al volver la conexión, el motor envía la cola en orden estricto **exactamente una vez** (marcadores `appliedMutations` en la misma transacción que el cambio de dinero), reintenta los fallos transitorios con backoff exponencial (1 s → 5 min con jitter) y reintenta a mano los fallos permanentes con **Reintentar ahora**. Los conflictos por ediciones simultáneas en varios dispositivos (`REMOTE_CHANGED`, `DELETED_REMOTELY`, `WALLET_UNAVAILABLE`, `INSUFFICIENT_FUNDS`, `INVALID`) nunca se resuelven solos: un icono de sync en la cabecera de **Inicio**, **Carteras**, **Movimientos** y **Social** (a la izquierda de la campana o de las acciones) muestra sin conexión, pendientes y conflictos con insignia y abre el centro `/sync`, donde se ven los cambios sin subir, el último sync y se resuelve cada conflicto comparando **Tu cambio** con **Cambio de otro dispositivo**; el bloque **Sincronización** de Ajustes ofrece el mismo estado y **Reintentar ahora**. Incluye pull completo al arrancar, al reconectar, al volver a primer plano y tras cada escritura (debounce). Los movimientos sociales funcionan igual: gastos compartidos, liquidaciones, gastos de grupo y liquidaciones de grupo se crean, editan y borran sin conexión, con amigos, grupos y los movimientos compartidos y de grupo cacheados, los saldos calculados con lo cacheado más lo pendiente y los mismos conflictos por edición simultánea; crear un grupo, invitar, unirse y gestionar amigos siguen necesitando conexión. Las reglas nuevas (`appliedMutations`, el `get` de `transactions`/`transfers` y de las cuatro colecciones sociales sobre documento inexistente, y el `revision` de las colecciones sociales) están **pendientes de despliegue**. Al cerrar sesión se avisa si hay cambios pendientes o conflictos (con una lectura fresca del estado), se revoca la cuenta antes de `signOut` y se purga su base local en una transacción; si `signOut` falla, la revocación se restaura, y volver a iniciar sesión reactiva la cuenta, de modo que el motor nunca arranca para una cuenta revocada. En web el flag queda desactivado (`Platform.OS === "web"`): la web es online-only y la paridad está en TICKET-076.

## 🛠️ Stack tecnológico

| Área | Tecnología |
|---|---|
| Aplicación | Expo SDK 58 · React Native 0.88 · React 19.3 |
| Navegación | Expo Router 58 (rutas basadas en archivos) |
| Lenguaje | TypeScript 6.0 en modo estricto |
| UI | NativeWind 4 (Tailwind CSS) · React Navigation · Reanimated · Gesture Handler |
| Backend | Firebase Authentication + Cloud Firestore |
| Notificaciones push | `expo-notifications` + Expo Push Service · Cloud Functions para Node 22 (Firebase Blaze) con un trigger sobre `notifications` |
| Persistencia local | AsyncStorage (preferencias) · `expo-sqlite` (caché de lectura personal, cola de escritura local y motor de sincronización con markers exactly-once, reintentos y conflictos, detrás de `EXPO_PUBLIC_OFFLINE_FIRST`, apagado por defecto) · ids de cliente, `revision` y borrado lógico de movimientos en Firestore |
| Exportación e importación | `xlsx` 0.20.3 (SheetJS CDN) · `expo-print` · `expo-sharing` · `expo-file-system` · generación y lectura locales, sin backend |
| Testing | Jest 30 + ts-jest |
| Calidad | ESLint 9 + eslint-config-expo |

## 🏗️ Estructura del proyecto

```text
MisGastos/
├── app/                    # Rutas y layouts de Expo Router
├── features/               # Módulos por dominio (auth, profile, wallets, transactions, transfers, dashboard, categories, friends, groups, social, shared-expenses, group-expenses, export, import, sync…)
│   ├── sync/               # Estado de sync en la UI: icono de cabecera, bloque de Ajustes, centro /sync y conflictos
│   └── <feature>/
│       ├── components/     # UI específica del dominio
│       ├── hooks/          # Orquestación y estado de UI
│       ├── services/       # Reglas de negocio
│       ├── repositories/   # Acceso a datos (Firestore)
│       ├── schemas/        # Validación
│       └── types/          # Tipos del dominio
├── shared/                 # Código reutilizable
│   ├── components/         # UI compartida (estados, formularios, modales y filas)
│   ├── hooks/              # Hooks reutilizables
│   ├── constants/          # Tokens y constantes
│   ├── types/              # Tipos globales
│   ├── utils/              # Utilidades puras
│   ├── lib/local-db/       # Base local offline-first: DatabasePort serializado, esquema y migraciones, outbox, conflictos y sync-state
│   └── services/sync/      # Motor agnóstico de push/pull, backoff, clasificación de errores, política de conflictos e idempotencia
├── components/             # Componentes base de la app
├── hooks/                  # Hooks compartidos
├── lib/                    # Configuración de Firebase y autenticación
├── functions/              # Cloud Functions (Node 22): fan-out de push desde notifications
├── .opencode/              # Configuración de OpenCode: agentes y skills del proyecto
├── docs/project/           # Documentación, guías, roadmap y notas de desarrollo
├── firestore.rules         # Reglas de seguridad de Firestore
├── app.json                # Configuración de Expo
└── global.css              # Entrada de Tailwind/NativeWind
```

La arquitectura sigue un enfoque **feature-first** con capas separadas para UI, lógica de
negocio y acceso a datos. Más detalles en
[`docs/project/guidelines/architecture-and-solid.md`](docs/project/guidelines/architecture-and-solid.md).

El trabajo recurrente se delega a los agentes de `.opencode/agents/`, que cargan las skills
de `.opencode/skills/`. El agente principal anuncia en cada tarea qué agente y skills usa,
carga la skill correspondiente y delega en el especialista salvo en ediciones triviales. El
inventario de agentes, el ruteo por tipo de tarea y las restricciones de permisos están en
[`docs/project/guidelines/agents-and-skills.md`](docs/project/guidelines/agents-and-skills.md).

## 🚀 Empezando

### Requisitos

- Node.js 20 LTS o superior
- npm
- Un proyecto de Firebase con **Authentication** y **Cloud Firestore** habilitados
- Android: Android Studio con su JBR (**JDK 21**) apuntado por `JAVA_HOME`; Gradle 9.4.1 exige JDK 17 o superior
- Android en Windows: **ninja 1.13.2** en `...\Android\Sdk\cmake\<versión>\bin`, porque el ninja que trae el SDK no supera las rutas de 260 caracteres ([detalles](docs/project/development-notes/session-notes/2026-11-15-android-dev-environment.md))

### Instalación

```bash
git clone git@github.com:ifmcode/MisGastos.git
cd MisGastos
npm install
```

### Variables de entorno

Crea un archivo `.env` en la raíz con las credenciales de tu app web de Firebase:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=tu_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=tu_proyecto
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_proyecto.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=tu_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=tu_measurement_id
EXPO_PUBLIC_EAS_PROJECT_ID=tu_eas_project_id
```

> Las variables con prefijo `EXPO_PUBLIC_` quedan expuestas en el bundle del cliente.
> La protección real de los datos vive en las reglas de Firestore.
> `EXPO_PUBLIC_EAS_PROJECT_ID` es obligatorio para registrar un token push; sin él
> la app muestra **No disponibles** en Ajustes y la bandeja in-app sigue igual.
> Se inlinea en el bundle: reinicia Metro después de cambiarlo.
> Los documentos legales se muestran completos dentro de la app y no dependen de que
> las páginas públicas estén desplegadas. `docs/legal/` sigue siendo la URL pública
> que se declara en Google Play.

### Ejecutar la app

```bash
npm start          # Servidor de desarrollo de Expo
npm run android    # Android
npm run ios        # iOS (requiere macOS)
npm run web        # Navegador
```

#### Comprobar en un móvil físico

```bash
npm run mobile:status        # flag offline efectivo y comandos recomendados
npm run mobile:refresh       # solo JS/estilos/copy: reinicia Metro con caché limpia
npm run mobile:android       # recompila, instala el build debug y arranca Metro
npm run mobile:ios           # iPhone (Xcode y firma)
npm run mobile:android:clean # build nativo limpio si el incremental falla
```

> `mobile:refresh` basta para cambios de JavaScript, estilos o traducciones. Solo
> recompilas con `mobile:android`/`mobile:ios` si cambian dependencias nativas,
> `app.json`/plugins o `android/`. El flag `EXPO_PUBLIC_OFFLINE_FIRST` se inlinea
> en el bundle: reinicia Metro después de cambiarlo. Puedes forzarlo sin tocar
> `.env` con `npm run mobile:refresh:offline`, `npm run mobile:refresh:online` o
> pasando `--offline`/`--online` a cualquier comando
> (`npm run mobile:android -- --offline`).

> En Android hace falta una **development build** (`npm run android` la compila e instala) y Metro
> sirviendo el JS en el puerto 8081; Expo Go no carga los módulos nativos. Flujo diario y
> diagnóstico del entorno en
> [`2026-11-15-android-dev-environment.md`](docs/project/development-notes/session-notes/2026-11-15-android-dev-environment.md).

### Desplegar reglas de Firestore

```bash
npm run firebase-deploy:rules      # despliega firestore.rules
npm run firestore-update-rules     # inicia sesión en Firebase y luego despliega
```

> El despliegue es manual: cada cambio en `firestore.rules` debe publicarse desde una
> máquina con credenciales de Firebase. Las reglas de `publicProfiles`, `friendRequests`,
> `friendships` (TICKET-007), `sharedExpenses` (TICKET-009, subconjunto 1:1) y el enlace
> del gasto compartido con su movimiento en `sharedExpenses`/`transactions`
> (TICKET-044), la coherencia de enlace en `sharedExpenses` (TICKET-055, que
> sustituye la cartera obligatoria de TICKET-048), `groups`, `groupInvitations`,
> `groupCodes` y `groupJoinRequests` (TICKET-008 y TICKET-061, con el id namespaced
> por propietario y el `joinCode`), `groupExpenses` (TICKET-009, con una lectura
> del grupo por petición y los campos del gasto acotados; TICKET-069 añade los
> campos de enlace `walletId`/`categoryId`/`linkedTransactionId` y el
> `groupExpenseId` del movimiento en `transactions`; TICKET-010 añade
> `simplifyDebts` al grupo, `groupSettlements` y el `groupSettlementId` del
> ingreso en `transactions`; TICKET-068 añade `createdBy` al grupo, la
> autoexpulsión y la transferencia de propiedad, la invitación creada por el
> propietario actual y la propagación de `groupCodes` al nuevo propietario;
> TICKET-011 añade la subcolección `groups/{groupId}/activity`), los tipos de notificación `group-invite`,
> `group-join-request`, `group-join-accepted`, `group-join-rejected` y `group-settlement`, y las de
> `settlements` y `notifications` (TICKET-046 y TICKET-047, con los dos sellos),
> y `deviceTokens`/`pushDeliveries` (TICKET-052) todavía están **pendientes de despliegue**.

> Las funciones de `firestore.rules` usan el lenguaje de reglas de Firebase (derivado de
> CEL), no TypeScript: el cuerpo es un único `return` con una sola expresión, sin
> `if`/`else` ni un segundo `return`, y se ramifica con `? :`. Antes de desplegar,
> `npx firebase deploy --only firestore:rules --dry-run` valida la compilación sin publicar nada.

### Desplegar Cloud Functions y activar los push

Requisitos: proyecto Firebase en plan **Blaze**, un proyecto EAS con
`EXPO_PUBLIC_EAS_PROJECT_ID` en el `.env` del cliente, credenciales APNs/FCM
configuradas en EAS y una rebuild nativa (el plugin `expo-notifications` añade
código nativo).

```bash
cd functions && npm ci          # dependencias de la función (una vez)
cd ..
npm run firebase-deploy:rules   # despliega firestore.rules (incluye deviceTokens/pushDeliveries)
npm run firebase-deploy:functions
```

- `firebase.json` compila `functions/` antes de desplegar (`predeploy`).
- `FUNCTIONS_REGION` debe coincidir con la ubicación de Firestore; el valor por
  defecto del proyecto es `europe-west1` para la base de datos `eur3`.
- Secretos opcionales del runtime de la función: `EXPO_ACCESS_TOKEN` (se envía
  como `Bearer` a Expo; sin él Expo acepta envíos sin autenticar) y
  `EXPO_PUSH_ENDPOINT` (solo para pruebas de integración).
- Rollback: elimina la función `onNotificationCreated` (o despliega sin ella),
  revierte el plugin y la rebuild; las reglas y las colecciones
  `deviceTokens`/`pushDeliveries` son aditivas y pueden quedarse sin consumidor.
- El body del push vive en la función (`functions/src/push-copy.ts`), así que un
  cambio de redacción requiere desplegarla; el copy in-app sigue en la app.
- Checklist de validación en dispositivo: `test-guide.md` §13.

## 📜 Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor de desarrollo de Expo. |
| `npm run android` | Abre la app en Android. |
| `npm run ios` | Abre la app en iOS. |
| `npm run mobile:status` | Muestra el flag offline efectivo y los comandos para el móvil físico. |
| `npm run mobile:refresh` | Reinicia Metro con caché limpia (solo JS; sin rebuild nativo). |
| `npm run mobile:refresh:offline` | Igual, forzando el offline-first activado sin editar `.env`. |
| `npm run mobile:refresh:online` | Igual, forzando el offline-first desactivado sin editar `.env`. |
| `npm run mobile:android` | Compila, instala el build debug en un Android físico y arranca Metro. |
| `npm run mobile:android:clean` | Igual, limpiando la caché nativa de Gradle. |
| `npm run mobile:ios` | Compila e instala en un iPhone (requiere Xcode y firma). |
| `npm run web` | Abre la app en el navegador. |
| `npm run lint` | Ejecuta ESLint. |
| `npm test` | Ejecuta la suite de Jest. |
| `npm run test:coverage` | Ejecuta Jest y exige >= 90% en la lógica de negocio. |
| `npm run test:ci` | Ejecuta la cobertura una sola vez y en serie (CI). |
| `npm run test:rules` | Arranca el emulador de Firestore y ejecuta las reglas de `test/rules` (Java 21). |
| `npm run check:copy` | Comprueba que todo el texto visible sale de las traducciones. |
| `npm run firebase-deploy:rules` | Despliega las reglas de Firestore. |
| `npm run firebase-deploy:functions` | Compila y despliega las Cloud Functions (`functions/`). |
| `npm run firestore-update-rules` | Inicia sesión en Firebase y despliega las reglas. |

El flujo de agentes usa
`.opencode/skills/misgastos-feature/scripts/verify.ps1`, que encadena `tsc`, `lint`,
`jest` y `check:copy` y se detiene en el primer fallo
(`powershell -NoProfile -File .opencode/skills/misgastos-feature/scripts/verify.ps1`).

## 🧪 Testing y calidad

La lógica de negocio (servicios, repositorios, validaciones y utilidades) se prueba con
**Jest**. Los tests viven junto al código que prueban, dentro de carpetas `__tests__`.

```bash
npm test
npm run lint
```

La meta del proyecto es mantener una cobertura **≥ 90% en la lógica de negocio**
(servicios, repositorios, esquemas y utilidades). El umbral se comprueba con
`npm run test:coverage` y está configurado en `jest.config.js`; las pantallas,
componentes y hooks quedan fuera del umbral hasta incorporar un renderer de React.
Sigue las convenciones descritas en [`docs/project/guidelines/`](docs/project/guidelines).

Estado actual (03/12/2026): **547 suites / 3778 tests**; la cobertura global está en
**96,77 % de sentencias, 90,66 % de ramas, 97,75 % de funciones y 97,75 % de
líneas**, y `npm run check:copy` audita **417 archivos TSX**.

## 🗺️ Roadmap

- [x] Autenticación
- [x] Carteras
- [x] Ingresos y gastos
- [x] Transferencias entre carteras
- [x] Dashboard
- [x] Estados, formularios y filas compartidas
- [x] Perfil y moneda preferida
- [x] Amigos
- [x] Gastos compartidos 1:1
- [x] Pestaña Social con peticiones y alta de amigo
- [x] Detalle de amigo con gastos compartidos
- [x] Detalle de gasto compartido y cartera enlazada
- [x] Registro opcional en cartera de los gastos compartidos pagados por mí, con preferencia en Ajustes
- [x] Menú de creación en Movimientos con gasto con amigo y gasto de grupo
- [x] Liquidación de deudas 1:1 con aplicación directa y notificaciones
- [x] Importe editable en la liquidación 1:1 con la deuda restante en vivo (TICKET-062)
- [x] Campos de fecha sin escritura manual y calendario fijo a la derecha (TICKET-063)
- [x] Elección de la deuda por moneda antes de liquidar (TICKET-064)
- [x] Selector de cartera único con **Seleccionar cartera**, sin preselección y con **Sin cartera** dentro del diálogo de la liquidación (TICKET-065)
- [x] Selector de categoría único con **Seleccionar categoría**, sin preselección y con categoría obligatoria (TICKET-066)
- [x] Bandeja única de notificaciones y peticiones: acciones dentro de **Pendientes**, insignia única en la campana de Inicio y retirada del sobre de Social (sustituye al TICKET-067)
- [x] Historial unificado de gastos compartidos y liquidaciones en el detalle de amigo
- [x] Historial saldado plegado tras una liquidación completa, con separador al desplegarlo
- [x] Bandeja de notificaciones in-app con pestañas **Pendientes**/**Vistas** y aviso flotante
- [x] Moneda compacta con **Cambiar** y aviso de importe restante en el reparto por importe, con la moneda preferida del perfil como moneda provisional de los movimientos y transferencias nuevos
- [x] Cartera principal por defecto al crear la cuenta
- [x] Grupos con invitaciones, detalle y gestión de miembros
- [x] Gastos compartidos dentro de grupos
- [x] Código de grupo y solicitudes de unión (TICKET-061)
- [x] Saldos de deuda dentro de grupos y liquidaciones entre miembros (TICKET-010) ✅ 23/11/2026
- [x] Paridad del detalle de grupo con el de amigo: historial lineal, editar en detalles y liquidar desde el botón (TICKET-072) ✅ 23/11/2026
- [x] Historial de actividad de grupo con gastos, liquidaciones, miembros y ajustes (TICKET-011) ✅ 23/11/2026
- [x] Actividad del grupo dentro del detalle, con gastos, liquidaciones, miembros y ajustes y **Cargar más** (TICKET-073) ✅ 24/11/2026
- [x] Gestión de miembros: salir, expulsión con deuda saldada y transferencia de propiedad (TICKET-068) ✅ 23/11/2026
- [x] Registrar opcionalmente el gasto de grupo en una cartera personal del pagador (TICKET-069) ✅ 22/11/2026
- [x] Gestionar las solicitudes para unirse a grupos desde Social (TICKET-070) ✅ 23/11/2026
- [x] Simplificar el formulario de gasto de grupo: sin **Todos** y solo **Igual**/**Importe**, manteniendo editables los modos antiguos (TICKET-071) ✅ 23/11/2026
- [x] Funcionamiento offline (SQLite + cola de sincronización) ✅ 27/11/2026: base local, prerrequisitos de escritura, caché de lectura con aviso sin conexión, cola de escritura con saldo derivado, motor de sincronización con exactly-once/reintentos/conflictos, movimientos offline de grupo y amigo, y cierre de la fase con purga local por cuenta al cerrar sesión (con aviso de cambios pendientes en Ajustes), UX/observabilidad offline y decisión web online-only (TICKET-076). Quedan el **despliegue de las reglas** de las entregas anteriores y la validación en dispositivo del checklist de `test-guide.md` antes de activar el flag.
- [x] Especialización del flujo de desarrollo con agentes y skills de OpenCode
- [x] Quitar el pull-to-refresh de todas las listas (TICKET-075) ✅ 27/11/2026
- [x] Orden manual de carteras con **Reordenar**, reutilizado por el slider de Inicio, selectores y filtros (TICKET-080) ✅ 28/11/2026
- [x] Notificaciones push con la app cerrada, con permiso explicado y Ajustes (TICKET-052) ✅ 28/11/2026
- [x] Legal, privacidad y baja de cuenta para el lanzamiento Android V1 (TICKET-081) ✅ 02/12/2026
- [x] Exportar los datos de la cuenta en XLSX con el formato de My Finance, rango de fechas libre y PDF validado en Android, iOS y web, y definir el contrato de migración compartido (TICKET-013, V1) ✅ 03/12/2026
- [x] Importar desde ese mismo formato XLSX, tanto la exportación de la app como el histórico de My Finance (`ru.innim.my_finance`), con un solo adaptador (TICKET-053, V1) ✅ 03/12/2026
- [x] Mostrar u ocultar la contraseña desde un icono de ojo dentro del campo de login (TICKET-086, V1, antes de la publicación legal) ✅ 06/12/2026
- [x] Publicación legal en URLs públicas, datos del titular y revisión por asesoría (TICKET-083, V1) ✅ 09/12/2026
- [x] Borrado de cuenta sin saldos pendientes, sucesor por grupo y cierre de deuda huérfana (TICKET-087, V1) ✅ 09/12/2026
- [x] Búsqueda por correo sin listado masivo de perfiles (TICKET-088, V1) ✅ 09/12/2026
- [x] Etiquetas seguras, bloqueo de nuevos gastos/invitaciones y pagos de deuda huérfana con cuentas eliminadas (TICKET-091, V1) ✅ 09/12/2026
- [x] Conservar el último nombre visible de una cuenta eliminada para amigos y grupos, con etiqueta «Cuenta eliminada» y textos legales revisados (TICKET-092, V1) ✅ 10/12/2026
- [ ] Cambio de estética integral y alineación de UX con referencias visuales (TICKET-074, V1)
- [ ] Librería de componentes con Storybook (TICKET-040, penúltimo de V1)
- [ ] Declaraciones de Google Play Console y envío de V1 (TICKET-090, último de V1; cierra la V1)
- [ ] Copia de seguridad manual y restauración en Google Drive con una instantánea interna sin pérdidas, separada de la exportación XLSX (**post-V1**, TICKET-054)
- [ ] Soporte offline en la web, evaluando IndexedDB/OPFS frente a `expo-sqlite` detrás de `DatabasePort` (**post-V1**, TICKET-076)
- [ ] Privacidad, cookies y consentimiento en la web, con inventario de almacenamiento y consentimiento previo para analítica (**post-V1**, TICKET-082, después de TICKET-076)
- [ ] Conflictos de gasto de grupo editables desde el centro de sync: motivo concreto, miembro que ya no está y edición que resuelve el conflicto y reencola la subida (**post-V1**, TICKET-077)
- [ ] Sesiones reales con FullStory para depurar y ver mapas de interacción, con textos y importes enmascarados (**post-V1**, TICKET-078)
- [ ] Regresión visual automática en cada commit con Chromatic sobre el Storybook nativo: snapshots en simulador iOS y emulador Android, con el check en la pull request (**post-V1**, TICKET-079)

Consulta el roadmap completo en
[`docs/project/development-notes/roadmap.md`](docs/project/development-notes/roadmap.md).

## 📚 Documentación

- [Memoria del proyecto](docs/project/development-notes/project-memory.md)
- [Roadmap y alcance V1](docs/project/development-notes/roadmap.md): orden de fases y tickets, alcance V1 y normas de orden. Es una guía de desarrollo, no un diario de implementación.
- [Cierre de V1 y rediseño integral (25/11/2026)](docs/project/development-notes/session-notes/2026-11-25-v1-closeout-scope.md): orden final de V1 (offline → push → rediseño → Storybook), retención movida a la Fase 9 post-V1 y alcance del TICKET-074.
- [Notas de sesión](docs/project/development-notes/session-notes/): un fichero `YYYY-MM-DD-<slug>.md` por sesión, decisión o ADR con el detalle de implementación. Las notas con fecha se crean siempre aquí.
- [Implementación de la exportación de datos (02/12/2026)](docs/project/development-notes/session-notes/2026-12-02-data-export-implementation.md): XLSX de seis hojas con SheetJS, ámbito y rango libre, PDF de solo lectura con `expo-print` y el spike manual pendiente.
- [Implementación de la importación de datos (03/12/2026)](docs/project/development-notes/session-notes/2026-12-03-data-import-implementation.md): un lector XLSX para la exportación de la app y el export por periodos de My Finance, la fuente de instantánea interna para la restauración de TICKET-054, la previsión y el plan puros, la política de saldo inicial, las escrituras en línea y la verificación de TICKET-053.
- [Mostrar u ocultar la contraseña en el login (TICKET-086, 06/12/2026)](docs/project/development-notes/session-notes/2026-12-06-login-password-visibility-toggle.md): ojo dentro del campo con estado local y reset explícito al cambiar de modo, iconos y tokens de tema, etiqueta accesible es/en, por qué no se añadió `autoComplete` y el follow-up del segundo campo seguro.
- [Inventario de componentes compartidos](docs/project/development-notes/component-inventory.md)
- [Formatos de datos: XLSX e instantánea interna](docs/project/development-notes/data-formats.md): contrato de hojas, columnas, importes, fechas y claves de `Ajustes`, y la forma de la copia de seguridad interna.
- [Referencia de My Finance](docs/project/reference/my-finance/README.md): originales locales ignorados por git y fixtures sintéticos para probar la exportación y la importación sin datos reales.
- [Documentos legales y publicación](docs/legal/README.md): páginas es/en publicadas (privacidad, términos, aviso legal y baja de cuenta), titular y decisiones de v1.0, ficha de Data safety, dossier de revisión legal y pasos de publicación en GitHub Pages.
- [Publicación legal y titular (TICKET-083, 08/12/2026)](docs/project/development-notes/session-notes/2026-12-08-legal-publication.md): datos del titular persona física, edad 14+, app gratuita en v1.0, publicación con GitHub Actions y estado del formulario de Play.
- [Revisión legal aceptada y reglas desplegadas (TICKET-083, 09/12/2026)](docs/project/development-notes/session-notes/2026-12-09-legal-review-signoff.md): revisión del abogado sin cambios, reglas desplegadas, validación en dispositivo y traspaso de Play a TICKET-090.
- [Búsqueda privada por correo (TICKET-088, 09/12/2026)](docs/project/development-notes/session-notes/2026-12-09-private-email-search.md): índice `emailIndex` con solo el uid, búsqueda exacta sin listado de perfiles, contrato de reglas con borrado idempotente, purga del índice y limitaciones aceptadas.
- [Cuentas eliminadas: etiquetas, bloqueos y pagos huérfanos (TICKET-091, 09/12/2026)](docs/project/development-notes/session-notes/2026-12-09-deleted-account-guards.md): etiqueta sin uid, `deleted` en amigos y miembros, `FRIEND_DELETED` en gastos e invitaciones, la regla `exists(publicProfiles/{otro})`, pagos en ambas direcciones, el gap aceptado de invitaciones y el despliegue pendiente.
- [Declaraciones de Play y envío de V1 (TICKET-090)](docs/project/tickets/TICKET-090-PLAY-CONSOLE-DECLARATIONS-AND-SUBMISSION.md): lista de comprobación de Play Console, Data safety, borrado, build final y envío.
- Dossier de revisión legal: copia privada local en `.private/legal/legal-review-dossier.md`, ignorada por git y fuera de la publicación; se entrega a la asesoría bajo petición.
- [Baja de cuenta y privacidad (TICKET-081, 01/12/2026)](docs/project/development-notes/session-notes/2026-12-01-legal-privacy-and-account-deletion-implementation.md): decisión de purga cliente, orden idempotente, reglas, pantalla de borrado y límites.
- [Cierre de TICKET-081 y traspaso legal a TICKET-083 (02/12/2026)](docs/project/development-notes/session-notes/2026-12-02-ticket-081-closure.md): alcance cerrado, validación en dispositivo y requisitos legales/publicación diferidos.
- [Orden de V1: migración My Finance y legal antes del rediseño (02/12/2026)](docs/project/development-notes/session-notes/2026-12-02-v1-order-migration-before-redesign.md): Phase 8 pasa a 081 → 013 → 053 → 083 → 074 → 040 y TICKET-013/053/083 entran en V1.
- [Baja de cuenta: solo mis deudas de grupo (02/12/2026)](docs/project/development-notes/session-notes/2026-12-02-account-deletion-own-group-nets.md): el borrado solo se bloquea por deudas en las que participa el usuario; las deudas entre otros miembros no cuentan.
- [Exportación XLSX y copia de seguridad interna (02/12/2026)](docs/project/development-notes/session-notes/2026-12-02-xlsx-export-and-internal-backup.md): el export pasa a XLSX alineado con My Finance (PDF condicional), rango de fechas libre, importación con un solo adaptador y copia de seguridad interna separada.
- [Arquitectura offline-first (diseño y ADR)](docs/project/development-notes/session-notes/2026-11-14-offline-first-architecture.md)
- [Amigos y solicitudes (TICKET-007)](docs/project/development-notes/session-notes/2026-11-15-friends-and-requests.md): modelo de datos, ciclo de vida de las solicitudes, reglas y límites actuales.
- [Gastos compartidos 1:1 (TICKET-009, subconjunto)](docs/project/development-notes/session-notes/2026-11-15-shared-expenses-1to1.md): modelo de datos, modos de reparto y redondeo, saldos por moneda, reglas y límites actuales.
- [Pestaña Social (TICKET-041, 16/11/2026)](docs/project/development-notes/session-notes/2026-11-16-social-tab.md): shell Social, rutas de alta de amigo y peticiones, contador de pendientes, `FabActionMenu` y el hueco temporal de gastos compartidos.
- [Detalle de amigo (TICKET-042, 16/11/2026)](docs/project/development-notes/session-notes/2026-11-16-friend-detail.md): ruta `/social/friends/[uid]`, saldos por moneda en la cabecera, lista filtrada de gastos 1:1, FAB con amigo bloqueado y semántica del borrado de amistad.
- [Detalle de gasto compartido (TICKET-043, 16/11/2026)](docs/project/development-notes/session-notes/2026-11-16-shared-expense-detail.md): ruta `/social/expenses/[expenseId]`, resolución viva del gasto, edición/borrado con retorno al detalle de amigo, estado seguro para gastos ausentes y bloque reservado del movimiento vinculado.
- [Cartera enlazada al gasto compartido (TICKET-044, 16/11/2026)](docs/project/development-notes/session-notes/2026-11-16-shared-expense-wallet-link.md): contrato de datos del enlace, reglas con `getAfter()`, transacción atómica detrás de `ILinkedMovementPort`, categoría **Gastos compartidos** bajo demanda (la creación implícita se eliminó en TICKET-051), etiqueta **Compartido** y límites conocidos.
- [Cartera obligatoria en gastos compartidos pagados por mí (TICKET-048, 17/11/2026)](docs/project/development-notes/session-notes/2026-11-17-mandatory-wallet-viewer-paid.md): cartera obligatoria al pagar, transiciones de pagador, aviso en gastos antiguos y regla de Firestore pendiente de despliegue. Sustituido por TICKET-055 (18/11/2026): el registro en cartera pasa a ser opcional y ese aviso ya no existe.
- [Aviso de guardado y categoría obligatoria en gastos compartidos (TICKET-049, TICKET-050 y TICKET-051, 17/11/2026)](docs/project/development-notes/session-notes/2026-11-17-shared-expense-save-feedback.md): la categoría del sistema **Gastos compartidos** desaparece del selector y de su valor por defecto, la categoría del movimiento vinculado es obligatoria y no se crea por defecto, la moneda de la cartera se valida antes de enviar y el error del servidor se muestra junto a **Guardar**.
- [Menú de creación en Movimientos (TICKET-045, 16/11/2026)](docs/project/development-notes/session-notes/2026-11-16-movements-create-menu.md): menú único del FAB, helper puro de acciones, estados de los amigos, `preselectFirstFriend`, refresco tras crear y accesibilidad de cada fila.
- [Portabilidad de datos y notificaciones (17/11/2026)](docs/project/development-notes/session-notes/2026-11-17-account-portability-and-notifications.md): modelo de estado de las notificaciones (**Pendientes**/**Vistas**, `seenAt`/`readAt` y aviso flotante), push fuera de V1 en esa decisión (TICKET-052, movido a V1 el 25/11/2026) y primera definición de exportación, importación y copia manual en Google Drive (TICKET-013/053/054). **Sustituida el 02/12/2026** en la parte de formatos por la [decisión de exportación XLSX y copia interna](docs/project/development-notes/session-notes/2026-12-02-xlsx-export-and-internal-backup.md).
- [Refinamiento del formulario de gasto compartido (18/11/2026)](docs/project/development-notes/session-notes/2026-11-18-shared-expense-form-refinement.md): registro opcional en cartera con toggle, estado derivado y preferencia en el perfil (TICKET-055), moneda compacta con **Cambiar**, aviso de importe restante en el reparto por importe y moneda preferida por defecto en movimientos y transferencias nuevos (TICKET-056, implementados el 20/11/2026).
- [Liquidación de deudas 1:1 (TICKET-046, 18/11/2026)](docs/project/development-notes/session-notes/2026-11-18-friend-settlement.md): aplicación directa sin confirmación, ledger inverso para cancelar la deuda, cartera opcional del acreedor, edición/borrado condicionados, mensaje y colapso de gastos, bandeja mínima y reglas pendientes de despliegue.
- [Bandeja de notificaciones in-app (TICKET-047, 18/11/2026)](docs/project/development-notes/session-notes/2026-11-18-notification-inbox.md): dos sellos (`seenAt`/`readAt`), segmentos **Pendientes**/**Vistas**, aviso flotante de 4 segundos con cola silenciosa y supresión en la bandeja, vuelta al origen con `friendUid` como respaldo sin historial (TICKET-058), seguimiento de cartera del acreedor al principio del detalle y reglas pendientes de despliegue.
- [Historial unificado del detalle de amigo (TICKET-059, 19/11/2026)](docs/project/development-notes/session-notes/2026-11-19-friend-unified-timeline.md): gastos y liquidaciones entremezclados por fecha, filas con gutter de día, efecto `Prestaste`/`Pediste`, colapso conjunto al saldar la deuda y eliminación de las superficies anteriores.
- [Historial saldado tras una liquidación completa (TICKET-060, 19/11/2026)](docs/project/development-notes/session-notes/2026-11-19-settled-history-split.md): corte por la última liquidación que dejó la deuda a cero, botón **Ver gastos anteriores** persistente, separador **Movimientos saldados** y ciclos nuevos sin reabrir lo saldado.
- [Cartera principal automática (TICKET-057, 20/11/2026)](docs/project/development-notes/session-notes/2026-11-20-default-main-wallet.md): siembra en la primera carga autenticada con marcador en el perfil, flujo transaccional final, análisis de reglas (incluido el `get` denegado sobre un documento inexistente), resolución de moneda, límites aceptados y verificación.
- [Grupos e invitaciones (TICKET-008, 20/11/2026)](docs/project/development-notes/session-notes/2026-11-20-groups-and-invitations.md): modelo `groups`/`groupInvitations`, id namespaced por propietario, invitaciones con aceptar/rechazar, plazas reservadas, reglas con `getAfter`, notificación `group-invite`, detalle y gestión de miembros, límites y despliegue pendiente.
- [Código de grupo y solicitudes de unión (TICKET-061, 20/11/2026)](docs/project/development-notes/session-notes/2026-11-20-group-join-code.md): `joinCode` de 8 caracteres con proyección `groupCodes`, backfill perezoso del propietario, `groupJoinRequests` con estados terminales, aceptación transaccional con el límite de 20, notificaciones `group-join-request`/`group-join-accepted`/`group-join-rejected`, pantalla **Unirse a grupo**, reglas con `getAfter`, decisiones aceptadas y despliegue pendiente.
- [Gastos de grupo (TICKET-009, 21/11/2026)](docs/project/development-notes/session-notes/2026-11-21-group-expenses.md): colección raíz `groupExpenses`, moneda por gasto, motor de reparto con `minParticipants`, selección de participantes y pagador, permisos, ledger directo para TICKET-010, ruta de detalle, reglas con una lectura de grupo y el caso de participantes que ya no son miembros.
- [Importe editable en la liquidación (TICKET-062, 21/11/2026)](docs/project/development-notes/session-notes/2026-11-21-settlement-amount-section.md): sección única **Importe a liquidar** siempre editable, helper `getSettlementAmountState` con los estados restante/saldada/excedida, prefill de la deuda completa, bloqueo de TICKET-046, anuncio diferido en iOS del `AmountField` y contrato de reutilización para TICKET-010.
- [Campo de fecha sin escritura manual (TICKET-063, 21/11/2026)](docs/project/development-notes/session-notes/2026-11-21-date-field-without-input.md): selector compartido con chips y calendario fijo a la derecha, resumen derivado (`getDateFieldSummary`), handlers `selectDate` en los seis consumidores, filtros con rango vacío válido y limpieza de las claves `dateHelper`/`placeholder`.
- [Paso de elección de deuda en la liquidación (TICKET-064, 22/11/2026)](docs/project/development-notes/session-notes/2026-11-22-settlement-debt-step.md): decisión pura `resolveSettlementDebtStep` (0/1/2+ monedas y param `currency`), paso con una fila por moneda, push de la misma ruta con la moneda elegida, moneda inmutable dentro del formulario y contrato de reutilización para TICKET-010.
- [Selector de cartera único (TICKET-065, 22/11/2026)](docs/project/development-notes/session-notes/2026-11-22-single-wallet-picker.md): botón `WalletSelectButton` en los cinco campos de cartera, fila opcional `noneOption` (**Sin cartera**) en el diálogo, defaults sin preselección, validación al guardar y verificación.
- [Selector de categoría único (TICKET-066, 22/11/2026)](docs/project/development-notes/session-notes/2026-11-22-single-category-picker.md): `CategorySelectButton` compartido en los tres campos de categoría, diálogo nuevo de la liquidación, quita de los chips y de los defaults, `CATEGORY_REQUIRED` con aviso de error y resolución de `legacyId` en las tres formas de opción.
- [Peticiones pendientes en la cabecera de Social (TICKET-067, 22/11/2026)](docs/project/development-notes/session-notes/2026-11-22-social-pending-header-icon.md): `IconBadgeButton` compartido por la campana del dashboard y la cabecera de Social, insignia única en `theme.danger` con tope `99+`, fila de cabecera con el contador real y eliminación del banner, sus estilos y su copia.
- [Registro opcional en cartera del gasto de grupo (TICKET-069, 22/11/2026)](docs/project/development-notes/session-notes/2026-11-22-group-expense-wallet-link.md): enlace opcional pagador-only con cartera y categoría, movimiento con `groupExpenseId` en la misma transacción, reversión exacta al desactivar/cambiar pagador/moneda/eliminar, badge **Grupo**, detalle del pagador, reglas pendientes de despliegue y validación manual pendiente.
- [Simplificación del formulario de gasto de grupo (TICKET-071, 23/11/2026)](docs/project/development-notes/session-notes/2026-11-23-group-expense-form-simplification.md): fuera el atajo **Todos**, solo **Igual**/**Importe** con `getVisibleGroupSplitModes`, modos antiguos visibles y editables, sin cambios de datos ni reglas.
- [Solicitudes para unirse en Social (TICKET-070, 23/11/2026)](docs/project/development-notes/session-notes/2026-11-23-group-join-requests-in-social.md): cola del propietario agregada en `/social/requests`, contador del botón de Social con la tercera fuente, sección eliminada del detalle del grupo, notificación que abre Social y detalle sin `joinRequests`.
- [Saldos y liquidaciones de grupo (TICKET-010, 23/11/2026)](docs/project/development-notes/session-notes/2026-11-23-group-balances-and-settlements.md): motor de saldos netos por moneda con suma cero, deudas directas y simplificadas, ajuste **Simplificar deudas**, `groupSettlements` con ingreso opcional del acreedor, ruta de liquidación, resumen por moneda en la lista de grupos y reglas pendientes de despliegue.
- [Paridad del detalle de grupo con el de amigo (TICKET-072, 23/11/2026)](docs/project/development-notes/session-notes/2026-11-23-group-detail-social-parity.md): `TimelineRow` y `SettleButton` compartidos, historial lineal de gastos y liquidaciones, paso de deuda en la ruta, **Editar grupo** y estado de deudas simplificadas en **Detalles del grupo**.
- [Historial de grupo y ciclo de vida de la membresía (TICKET-011 y TICKET-068, 23/11/2026)](docs/project/development-notes/session-notes/2026-11-23-group-history-and-membership-lifecycle.md): subcolección `groups/{groupId}/activity` de solo miembros y solo escritura aditiva, doce eventos con payload estructurado escritos en la misma transacción, paginación por cursor con **Cargar más**, ruta `/social/groups/[groupId]/history` (integrada después en el detalle por TICKET-073), `createdBy` inmutable, guardia de saldo cero con **Liquidar**, salida/expulsión/transferencia de propiedad, propagación de `groupCodes` y ciclo de invitaciones tras la transferencia.
- [Actividad del grupo dentro del detalle (TICKET-073, 24/11/2026)](docs/project/development-notes/session-notes/2026-11-24-group-activity-in-detail.md): una sola sección **Actividad del grupo** con los gastos y liquidaciones activos una vez y los eventos de edición, borrado, miembros, transferencia y ajustes; sin duplicar creaciones, orden por `createdAt` con la fecha de negocio en el meta, **Cargar más**, y la ruta `/social/groups/[groupId]/history` con su botón **Ver historial** eliminados.
- [Base local offline-first (TICKET-023, primera entrega, 24/11/2026)](docs/project/development-notes/session-notes/2026-11-24-offline-local-db-foundations.md): `DatabasePort` orientado a filas, esquema v1 con `outboxSeq` y transacciones exclusivas, migraciones con `PRAGMA user_version` en la misma transacción, adaptador en memoria con la semántica de SQLite, outbox (coalescing por estado, `seq` monótono, ventana de reintento y `reclaimInterrupted`) y `syncState`; sin cambios de reglas y sin conectar todavía a la interfaz.
- [Revision, borrado lógico e ids de cliente (TICKET-023, segunda entrega, 24/11/2026)](docs/project/development-notes/session-notes/2026-11-24-offline-revision-and-soft-delete.md): `revision` con create 0 y update +1 (legado 0), ids de cliente opcionales en los DTO de creación, borrado lógico de movimientos con reversión exacta del saldo, exclusión de los movimientos borrados en el uso de cartera y en el bloqueo de categorías, y reglas de `revision`, `deletedAt` y `appliedMutations` con despliegue pendiente.
- [Caché de lectura offline y aviso sin conexión (TICKET-023, tercera entrega, 24/11/2026)](docs/project/development-notes/session-notes/2026-11-24-offline-read-cache-and-banner.md): esquema v2 con los ids de enlace, `cacheMeta` y `sortOrder` opcional; espejo que nunca pisa filas pendientes; mappers y lecturas con caché por feature detrás de `EXPO_PUBLIC_OFFLINE_FIRST`; caché primero y refresco remoto en `use-async-collection`; filtro de `deletedAt` en las lecturas y espejo tras crear/editar/borrar movimientos y transferencias; franja inferior global **Sin conexión** con `features/sync`; reconstrucción nativa y validación en dispositivo pendientes.
- [Cola de escritura offline y saldo derivado (TICKET-023, cuarta entrega, 26/11/2026)](docs/project/development-notes/session-notes/2026-11-26-offline-write-queue.md): escritura local de gastos, ingresos y transferencias con fila SQLite + outbox en una sola transacción, saldo mostrado `serverBalance + delta pendiente` recalculado desde el outbox, validación de transferencias contra el saldo derivado, cancelación de create+delete, paridad de movimientos huérfanos, fallback de lectura de carteras y categorías, y un solo envío por mutación; el push llega en la fase 5 y el flag activo aún no envía nada.
- [Motor de sincronización, exactly-once y conflictos (TICKET-023, quinta entrega, 26/11/2026)](docs/project/development-notes/session-notes/2026-11-26-offline-sync-engine.md): push en orden estricto con single-flight por cuenta, markers `appliedMutations` atómicos con el cambio de dinero, `clientMutationId` inmutable por payload y coalescing con id nuevo, backoff exponencial con reintento manual, conflictos tipados con resolución atómica (`keep-mine`/`keep-remote`), pull completo, serialización de transacciones locales, UI de icono de cabecera/Ajustes/centro `/sync` y reglas `list`/`get` pendientes de despliegue.
- [Movimientos sociales offline (TICKET-023, sexta entrega, 26/11/2026)](docs/project/development-notes/session-notes/2026-11-26-offline-social-movements.md): esquema v3 con nueve tablas sociales por `(ownerId, id)`, caché de lectura social y pull con `allSettled` por grupo, `revision` e idempotencia en las cuatro operaciones sociales y sus enlaces, escritura local con saldo pendiente, ejecutor que siempre usa la operación enlazada, conflicto de moneda/importe/receptor, reglas pendientes de despliegue y sin creación de grupos offline.
- [Purga local al cerrar sesión y decisión web (TICKET-023, séptima entrega, 27/11/2026)](docs/project/development-notes/session-notes/2026-11-27-offline-account-purge-and-web-decision.md): purga en una transacción de las 18 tablas con `ownerId`, revocación de escrituras antes de `signOut` y restauración si falla, motor que no arranca para cuentas revocadas, aviso con lectura fresca de pendientes/conflictos y web online-only con TICKET-076 para la paridad futura.
- [Quitar el pull-to-refresh de todas las listas (TICKET-075, 27/11/2026)](docs/project/development-notes/session-notes/2026-11-27-pull-to-refresh-removal.md): gesto eliminado de las once superficies de lista y del `ScrollView` del dashboard sin alternativa manual, `refreshing` fuera de `use-async-collection` y de los hooks que solo lo exponían para el spinner, refresco por foco/reconexión/mutación/reintento intacto, arreglo de la carrera de `loading` en los refrescos de fondo y validación en dispositivo pendiente.
- [Notificaciones push con la app cerrada (TICKET-052, 28/11/2026)](docs/project/development-notes/session-notes/2026-11-28-push-notifications.md): decisión Expo Push Service + Cloud Function sobre `notifications`, `deviceTokens` owner-scoped sin lecturas de cliente, marcador `pushDeliveries` con reintento acotado, payload con whitelist sin nombres/concepto/notas, body localizado en la función, prompt de permiso y fila de Ajustes, supresión del foreground, tap con los mismos destinos y validación en dispositivo pendiente.
- [Legal, privacidad y baja de cuenta para Android V1 (TICKET-081, 30/11/2026)](docs/project/development-notes/session-notes/2026-11-30-legal-privacy-and-account-deletion.md): política de privacidad, términos y aviso legal con URLs públicas y Play Data safety; baja desde Ajustes con pantalla de confirmación, check de cuentas saldadas, reautenticación y purga idempotente; política de datos compartidos anonimizados y ticket web TICKET-082 para cookies y consentimiento.
- [Orden manual de carteras (TICKET-080, 28/11/2026)](docs/project/development-notes/session-notes/2026-11-28-wallet-ordering.md): `Wallet.sortOrder` opcional con `compareWallets` como único comparador (orden explícito y respaldo `createdAt`/`name`), `writeBatch` que solo escribe `sortOrder`/`updatedAt`/`revision`, migración 004 de SQLite con la actualización de la caché que conserva el orden sin conexión, modo **Reordenar** con flechas y rollback optimista, y validación en dispositivo pendiente.
- [Decisiones de gastos de grupo y membresía (20/11/2026)](docs/project/development-notes/session-notes/2026-11-20-group-expenses-and-membership-decisions.md): saldo neto pagado − cuota, selección de participantes, simplificación de deudas con ajuste por grupo, permisos de edición, salida con deuda saldada y transferencia de propiedad.
- [Entorno de desarrollo Android (15/11/2026)](docs/project/development-notes/session-notes/2026-11-15-android-dev-environment.md): JDK 21 vía JBR, ninja 1.13.2 para rutas largas en Windows y development build en el emulador.
- [Guías de arquitectura y SOLID](docs/project/guidelines/architecture-and-solid.md)
- [Guía de seguridad y validación](docs/project/guidelines/security-and-validation.md)
- [Guía de agentes y skills (OpenCode)](docs/project/guidelines/agents-and-skills.md)

---

<div align="center">

Hecho con ☕ y TypeScript.

</div>

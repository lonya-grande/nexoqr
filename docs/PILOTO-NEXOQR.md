# Piloto privado NexoQR / PideGo — 21-12-2026 (Perú)
 
## Estado
- Cafetería Pardos: propietario asignado, activo=false, modo_pruebas=true.
- Lonya Coffee: propietario no asignado, activo=false, modo_pruebas=false. Se conservaron sus 11 productos y la carta original de /pidego/.
- En /business/ y /carta/ está la prueba privada; no se reciben pedidos públicos ni cobros reales automáticos.

## Cambios
- Pedido, llamada al mozo y solicitud de cuenta persistidos en pedidos.
- Estado del pedido y confirmación de cobro separados; solicitudes atendidas/canceladas.
- Realtime con actualizaciones periódicas de respaldo, aviso visual, voz, audio/vibración si el dispositivo lo permite y notificación del sistema mientras el panel conectado recibe el evento.
- Ingreso por rol y negocio, precio y adicionales verificados en Postgres, mesas y cantidades validadas, duplicados de atención rechazados, identificador de solicitud único, límites de frecuencia, ventas diarias por fecha de cobro de Perú (excluye pruebas).
- Portada, enlace oficial Google Maps/Google reseñas, Yape/Plin (configuración informativa), efectivo y tarjeta, nota de pedido imprimible que no es comprobante tributario.
- Master permite pausar/habilitar la prueba solo en un establecimiento privado con propietario asignado.

## Migraciones aplicadas (UTC del servidor)
- 20261222020056 nexoqr_piloto_pedidos_alertas_configuracion
- 20261222020137 nexoqr_ventas_diarias_y_metodos_pago
- 20261222020515 nexoqr_roles_minimo_privilegio
- 20261222020544 nexoqr_adicionales_validacion_servidor
- 20261222020851 nexoqr_indices_y_politicas_escalables

## Pruebas reales ejecutadas
Transacciones con rollback y rol autenticado de prueba: precio manipulado, pedido válido, flujo de estados/cobro, llamada al mozo, cuenta, duplicado, mesa inválida, producto y negocio ajenos, modificación de publicación y total, lectura anónima, adicional válido/falso/negativo, ventas de prueba excluidas y distinción administrador/propietario. Ambas baterías pasaron tras la última migración. El pedido de prueba preexistente y los catálogos quedaron intactos.
Verificación de JavaScript y de publicación en el navegador sin sesión. Los botones nuevos se encuentran en el HTML; la carta privada no entrega catálogo sin iniciar sesión. Prueba integral con sesión real de Cafetería Pardos superada el 21/12/2026, 21:30 (Perú): desde otra pestaña de la carta se solicitó mozo, cuenta y un capuchino de S/ 10 en la mesa 3. Los tres avisos llegaron automáticamente al panel conectado; se atendieron ambas solicitudes y se completó aceptación, preparación, listo, entrega y cobro simulado del pedido. Supabase confirmó los tres registros como entregados y de prueba. El resumen mostró 0 pendientes y S/ 0.00 en ventas reales. Activación de voz y sonido confirmada en la interfaz; audibilidad en un teléfono físico y Web Push con el panel cerrado todavía pendientes.

## Puerta de salida comercial
1. Prueba de carta y panel en pestañas independientes con propietario autorizado: superada. Pendiente repetir en dispositivos físicos independientes y comprobar sonido, voz y notificaciones.
2. Implementar Web Push con autorización y suscripciones por dispositivo; no prometer avisos con app cerrada sin comprobar servidor, dispositivo y permisos.
3. Habilitar pedidos de clientes sin sesión mediante API pública limitada y QR protegidos; realizar pruebas de abuso y aislamiento antes de activar los negocios.
4. Usar hosting compatible con SaaS comercial. GitHub Pages se conserva para el piloto y catálogo original, no para operar el servicio comercial.
5. Verificar protección contra contraseñas filtradas (advertencia restante de Supabase); no contratar un plan de pago sin autorización.
6. Activar Lonya Coffee solo tras confirmación de compra y correo de la propietaria.

## Segunda fase: pedidos de invitado y Web Push (21/12/2026, Perú)
- Accesos temporales de 24 horas ligados a negocio y mesa: generación por dueño, hash del token, revocación, QR generado localmente; el invitado no requiere usuario. Mesa 0 se limita a para llevar. API anónima acotada, precios y cantidades verificados en servidor, idempotencia y límites de frecuencia. Operación exclusivamente piloto.
- Pruebas SQL con rollback: invitado válido, precio de servidor, solicitudes, reintento, rechazo de acceso inválido, revocado y ajeno; tablas privadas no legibles por anon. Prueba real: mesa 5 invitada solicitó mozo; se recibió y atendió automáticamente. Después envió un capuchino de S/ 10 sin sesión; el panel mostró "Mesa 5. Nuevo pedido" sin recargar. Se aceptó y canceló sin cobro. Ventas reales S/ 0.00. Se revocó el enlace y se verificó que quedó inválido.
- Web Push implementado y publicado: controles de suscripción del dispositivo en Pedidos, service worker, cola privada, trigger piloto, Edge Function nexo-push, VAPID y secreto de despacho en Vault, reintentos programados. Verificados endpoint sin credenciales HTTP 401, despacho autorizado HTTP 200 y lógica de aislamiento y cola mediante transacción con rollback. El navegador de pruebas mostró permiso bloqueado; no se ha verificado entrega real ni sonido con la aplicación cerrada. Falta la prueba física con permisos concedidos. La voz se limita al panel abierto y el sonido de Push depende del sistema.
- Mantener piloto privado; no activar Lonya Coffee ni sustituir carta original. Pendientes comerciales: hosting apto, prueba física de Push, QR permanente seguro/pedido público de producción, protección de contraseñas filtradas y aprobación/alta de cada cliente.


## Tercera fase: plantilla universal, publicación y QR permanentes (24/12/2026, Perú)
- Ambos negocios conservan sus catálogos privados (Pardos: 2 productos; Lonya: 11), están en pruebas bajo la cuenta autorizada y permanecen `activo=false`. No se ha activado la operación comercial.
- Configuración de recepción por negocio: `modo_pedidos` es exclusivamente APP o WhatsApp. El número de WhatsApp debe ser válido y no se reutiliza el de otro establecimiento. APP muestra enlace de instalación del panel; al cambiar de canal no cambia el QR. La API rechaza nuevos pedidos APP cuando está seleccionado WhatsApp.
- QR permanente por negocio y mesa: se recupera el mismo enlace aleatorio privado sin caducidad. Revocar o regenerar enlaces temporales no lo afecta. El QR se genera en el navegador sin enviar su token a un generador externo. Se respeta el acceso privado durante el piloto y público cuando esté publicado.
- El panel general publica/despublica realmente (`activo`, `modo_pruebas`), sin que el propietario pueda alterar la publicación a través de su cuenta normal. La carta pública usa RPC con campos limitados; los pedidos públicos se validan en Postgres. Al despublicar se bloquean nuevos pedidos, aun en pestañas antiguas; mensajes ya copiados o enviados por WhatsApp no se pueden retirar.
- Catálogo Lonya: mismos nombres/precios base. Se migraron tamaño Regular/Mediano/Grande, leche y envase S/1 exactamente desde el original. El servidor calcula opciones y requiere una alternativa por grupo; valida precio, disponibilidad y preferencia de pago. La plantilla compartida incluye nota para pagar con identidad del negocio, modo claro/oscuro persistente e interfaz ES/EN. El original independiente conserva su demostración e identifica enlaces antiguos para encaminar a la plantilla cuando esté habilitada; se elimina el destino WhatsApp de respaldo no confirmado.
- PideGo Business: impresión opcional por dispositivo de 58/80 mm o hoja/PDF al aceptar y confirmar el cambio en BD, sin impresión para pedidos nuevos/cancelados ni solicitudes de atención. Abre el diálogo del navegador; impresión silenciosa requiere configurar y comprobar un equipo/impresora real.
- Migraciones: `plantilla_universal_canales_qr_permanente`, `publicacion_y_opciones_de_catalogo`, `validacion_opciones_catalogo`. Aplicadas a Supabase con éxito.
- QA transaccional real con rollback: QR estable antes/después de publicación y modos; acceso temporal no afecta permanente; precio adulterado, duplicado, reaceptación de cancelado, modo WhatsApp sin número, intento APP en modo WhatsApp, pedidos público/privado, despublicación y QR cruzado rechazado. Como authenticated y anon se comprobó permiso del propietario para cambiar canal, bloqueo de publicación por propietario, tablas privadas y pedidos ocultos para anon. También se verificó envase calculado por servidor, variante única/obligatoria y precio de adicional negativo rechazado. No se guardaron registros de QA.
- No se ha probado impresión con hardware ni sonido de fondo en dispositivo físico; el navegador de prueba tiene notificaciones bloqueadas. Supabase mantiene la advertencia de protección de contraseñas filtradas desactivada; las tres tablas privadas con RLS sin políticas están cerradas deliberadamente. No contratar planes sin autorización.
- Antes del uso comercial: alojamiento compatible, comprobación física y consentimiento del negocio. No publicar Lonya por defecto. La actualización de GitHub Pages puede tardar en propagarse.

- Prueba integral de navegador 24/12/2026 (10:16 Perú): panel Lonya Coffee y carta de invitado Mesa 2 sin sesión de cliente. Se generó dos veces el mismo QR y coincidió. Cappuccino mediano, leche sin lactosa: S/12.00. El servidor registró pedido de prueba y el panel mostró aviso Mesa 2 sin recargar. Con preferencia temporal térmica 80 mm, aceptar abrió la nota con logotipo, número, detalle y total. Se canceló sin cobrar, desapareció el botón de nota administrativa, se restauró impresión desactivada en el equipo de QA. También se comprobó nota cliente e idioma EN/ES. El intento de mozo fue rechazado por una solicitud pendiente preexistente, control de duplicados correcto. Los dos negocios siguen en APP privado y S/0.00 ventas reales.
- Corrección posterior: estado de pedido consultable por el cliente solo con identificador de pedido y solicitud correlacionados; la carta bloquea generar una nueva nota al cancelar y muestra el estado. Migración `estado_privado_pedido_cliente`. Prueba SQL con rol anon: reconoce pedido cancelado, rechaza clave incorrecta y otro negocio. Rol administrador autenticado publicó/despublicó en transacción revertida; no activó ninguna carta real.

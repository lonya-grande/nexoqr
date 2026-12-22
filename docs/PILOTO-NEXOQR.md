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

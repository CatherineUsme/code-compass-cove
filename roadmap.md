# Tareas
- [x] SDK oficial en servidor, catálogo y validación de precios cero, sin fallback de pago.
- [x] Selector, carga, reintentos y errores; diseño, historial y reglas éticas conservados.
- [x] Pruebas automáticas y navegador: catálogo, Nemotron, límite de Gemma, bloqueo sensible, PII y teléfono.
- [x] Respuesta real verificada con Recursive Flint; se conservan precios cero y la prohibición de alternativas automáticas de pago.
- [x] Flexibilizar la recopilación de datos del proveedor con consentimiento explícito renovado, manteniendo ocultación de PII y bloqueos sensibles. 23 pruebas pasan.
- [ ] Respuesta exitosa de Nemotron pendiente de cuota gratuita: tras superar la restricción de privacidad, la verificación real llega al proveedor y devuelve límite de uso (429).

- [x] Corregir rechazo fuera de la lista local en interfaz, servidor e historial. 23 pruebas pasan; navegador confirma envío de arrays, métodos y JavaScript y conserva bloqueos/PII.

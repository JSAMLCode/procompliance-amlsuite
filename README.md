# ProCompliance AML Suite

Plataforma de cumplimiento AML/KYC para gestión de riesgo.

## Guía dinámica de documentación de alertas

Aplicación web interactiva que digitaliza la **"Guía para Negocios y documentar
las Alertas de los Clientes"**. Permite al negocio u oficial de cumplimiento
identificar, según el tipo de servicio y el detalle de la transacción, la
documentación que el cliente debe presentar para sustentar el origen de los
fondos.

### Flujo de uso

1. **Tipo de servicio** — seleccione el canal utilizado:
   - 💵 Depósito en Efectivo
   - 🧾 Depósito en Cheque
   - 🌐 Transferencia Internacional - Recibida
   - 🔁 ACH - Recibido
2. **Detalle de la transacción** — elija el motivo (venta de auto, salario,
   venta de propiedad, préstamo, etc.).
3. **Documentación requerida** — se muestra la lista de documentos exigidos.
   - Complete los datos del cliente (nombre, identificación, monto).
   - Marque los documentos recibidos; una barra de progreso muestra el avance.
   - Genere una **constancia imprimible / PDF** lista para archivo.

### Funcionalidades

- **Guía de justificación** — cada transacción muestra un recuadro *"¿Por qué
  cierra la alerta?"* y cada documento un botón *"¿Por qué se pide?"* que
  explica qué acredita ese soporte frente a la alerta.
- **Modo claro / oscuro** — se adapta al sistema y con un botón manual; la
  preferencia se guarda en el navegador.
- Búsqueda con acento-insensible por transacción o por documento.
- Interfaz de 3 pasos, responsiva (escritorio y móvil).
- Generación de constancia con datos del cliente, checklist, justificaciones y
  espacios de firma.
- Datos de la guía centralizados en `js/data.js` (fácil de mantener/ampliar).

### Estructura

```
index.html        Interfaz principal
css/styles.css    Estilos
js/data.js        Datos de la guía (servicios → transacciones → documentos)
js/app.js         Lógica de la aplicación
```

### Ejecución

No requiere dependencias ni compilación. Abra `index.html` en el navegador, o
sirva la carpeta localmente:

```bash
python3 -m http.server 8000
# luego abra http://localhost:8000
```

> Herramienta de apoyo para la gestión de alertas. La documentación aplicable
> puede variar según la política interna del negocio y la normativa vigente.

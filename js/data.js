/**
 * ProCompliance AML Suite
 * Datos: Guía para Negocios y documentar las Alertas de los Clientes
 *
 * Estructura:
 *   servicio → transacciones[] → { detalle, motivo, documentos[] }
 *   documento → { nombre, porque }
 *
 *   - motivo:  por qué esta transacción, debidamente soportada, permite
 *              cerrar (justificar) la alerta.
 *   - porque:  para qué sirve cada documento / qué acredita ante la alerta.
 */

// Justificaciones reutilizables por documento (evita repetir texto).
const P = {
  traspaso:
    "Acredita la transferencia legal del vehículo y vincula el ingreso con una venta real.",
  contratoAuto:
    "Evidencia el acuerdo entre las partes y el monto pactado, sustentando el origen del dinero.",
  estadoCuenta:
    "Demuestra que los fondos provienen de una cuenta del propio cliente: es un movimiento entre cuentas, no un ingreso nuevo.",
  estadoCuentaFormal:
    "Documento bancario formal que confirma que el dinero ya existía a nombre del cliente y solo cambió de cuenta.",
  contratoCompraventa:
    "Prueba la operación de compra/venta y el precio que da origen a los fondos.",
  escritura:
    "Acredita que el cliente era el propietario del inmueble vendido, respaldando la legitimidad de la venta.",
  cartaPromesa:
    "Documenta el compromiso y el calendario de pago pactados en la operación.",
  cartaSustentoVenta:
    "Detalla las generales de la venta cuando no hay contrato formal, dejando constancia del origen.",
  contratoTrabajo:
    "Acredita la relación laboral que da lugar al salario recibido.",
  cartaTrabajo:
    "Confirma el vínculo con el empleador, el cargo y la remuneración declarada.",
  fichaSeguro:
    "Evidencia la afiliación a la seguridad social, señal de un empleo formal y verificable.",
  comprobantePago:
    "Cuantifica el ingreso periódico y muestra que el monto es consistente con el salario.",
  declaracionRenta:
    "Respalda los ingresos declarados ante el fisco y la capacidad económica del cliente.",
  estadosFinancieros:
    "Muestran el volumen y la salud del negocio, coherentes con los montos depositados.",
  facturas:
    "Evidencian las ventas concretas que generan el flujo de efectivo del negocio.",
  contratoPrestamo:
    "Acredita que los fondos provienen de financiamiento formal y no de un origen desconocido.",
  pagare:
    "Formaliza la deuda y respalda que el ingreso corresponde a un préstamo.",
  talonarioCheque:
    "Identifica el motivo de la confección del cheque y conecta el fondo con su causa.",
  contratoServicio:
    "Sustenta que el pago corresponde a un servicio profesional efectivamente prestado.",
  facturaHonorario:
    "Documenta el cobro del honorario y su registro fiscal.",
};

const GUIA_DOCUMENTACION = [
  {
    id: "efectivo",
    servicio: "Depósito en Efectivo",
    icono: "💵",
    descripcion: "Ingreso de fondos en efectivo a la cuenta del cliente.",
    transacciones: [
      {
        detalle: "Venta de auto",
        motivo:
          "El efectivo es el medio de mayor riesgo porque no deja rastro de origen. Se cierra la alerta demostrando que proviene de la venta real de un vehículo del cliente.",
        documentos: [
          { nombre: "Traspaso de auto", porque: P.traspaso },
          { nombre: "Contrato de compra/venta privado o carta de sustento", porque: P.contratoAuto },
        ],
      },
      {
        detalle: "Retiro de cuenta propia",
        motivo:
          "No es dinero nuevo: es efectivo que el cliente retiró de otra cuenta suya. Basta con probar la trazabilidad del movimiento.",
        documentos: [{ nombre: "Estado de Cuenta Formal", porque: P.estadoCuentaFormal }],
      },
      {
        detalle: "Venta de propiedad",
        motivo:
          "Un ingreso alto en efectivo se justifica acreditando la venta de un inmueble del cliente: existencia del bien, titularidad y precio.",
        documentos: [
          { nombre: "Contrato de compra/venta", porque: P.contratoCompraventa },
          { nombre: "Escritura de la propiedad", porque: P.escritura },
          { nombre: "Copia de la carta promesa de pago o carta de sustento con todos los datos de la venta", porque: P.cartaPromesa },
        ],
      },
      {
        detalle: "Salario",
        motivo:
          "Se descarta origen ilícito probando que el efectivo corresponde a una remuneración laboral formal y periódica.",
        documentos: [
          { nombre: "Contrato de servicios o trabajo", porque: P.contratoTrabajo },
          { nombre: "Carta de trabajo", porque: P.cartaTrabajo },
          { nombre: "Ficha de seguro", porque: P.fichaSeguro },
          { nombre: "Comprobante de pago o declaración de renta", porque: P.comprobantePago },
        ],
      },
      {
        detalle: "Ventas por el giro del negocio",
        motivo:
          "El efectivo es propio de muchos negocios; se cierra la alerta mostrando que el monto es coherente con la actividad declarada.",
        documentos: [
          { nombre: "Declaración de renta", porque: P.declaracionRenta },
          { nombre: "Estados financieros", porque: P.estadosFinancieros },
          { nombre: "Facturas", porque: P.facturas },
        ],
      },
      {
        detalle: "Préstamo formal con entidad",
        motivo:
          "El ingreso se explica como financiamiento: probar el préstamo formal descarta que el efectivo tenga un origen no declarado.",
        documentos: [
          { nombre: "Copia del contrato de préstamo", porque: P.contratoPrestamo },
          { nombre: "Copia del pagaré", porque: P.pagare },
          { nombre: "Copia de la carta promesa de pago o talonario del cheque donde se indica el motivo de la confección del cheque", porque: P.talonarioCheque },
        ],
      },
    ],
  },
  {
    id: "cheque",
    servicio: "Depósito en Cheque",
    icono: "🧾",
    descripcion: "Ingreso de fondos mediante cheque a la cuenta del cliente.",
    transacciones: [
      {
        detalle: "Venta de auto",
        motivo:
          "El cheque ya identifica al emisor; el soporte confirma que responde a la venta real de un vehículo del cliente.",
        documentos: [
          { nombre: "Traspaso de auto", porque: P.traspaso },
          { nombre: "Contrato compra/venta privado o carta de sustento", porque: P.contratoAuto },
        ],
      },
      {
        detalle: "Salario",
        motivo:
          "Se acredita que el cheque proviene de un empleador y corresponde a una remuneración laboral formal.",
        documentos: [
          { nombre: "Contrato de servicios o trabajo", porque: P.contratoTrabajo },
          { nombre: "Carta de trabajo", porque: P.cartaTrabajo },
          { nombre: "Ficha de seguro", porque: P.fichaSeguro },
          { nombre: "Comprobante de pago o declaración de renta", porque: P.comprobantePago },
        ],
      },
      {
        detalle: "Transferencia de cuenta propia o relacionada",
        motivo:
          "No es un ingreso nuevo: el cheque mueve fondos entre cuentas del cliente o relacionadas. El estado de cuenta prueba la trazabilidad.",
        documentos: [{ nombre: "Estado de cuenta", porque: P.estadoCuenta }],
      },
      {
        detalle: "Venta de propiedad",
        motivo:
          "El cheque se vincula a la venta de un inmueble del cliente mediante contrato, escritura y promesa de pago.",
        documentos: [
          { nombre: "Contrato de compra/venta", porque: P.contratoCompraventa },
          { nombre: "Escritura de la propiedad", porque: P.escritura },
          { nombre: "Copia de la carta promesa de pago", porque: P.cartaPromesa },
        ],
      },
      {
        detalle: "Préstamo formal con una entidad",
        motivo:
          "El cheque corresponde a un desembolso de crédito; el contrato y el pagaré confirman el origen formal.",
        documentos: [
          { nombre: "Contrato de préstamo", porque: P.contratoPrestamo },
          { nombre: "Pagaré o talonario del cheque donde se indica el motivo de la confección del cheque", porque: P.talonarioCheque },
        ],
      },
      {
        detalle: "Ventas por el giro del negocio",
        motivo:
          "El cheque responde a la operación normal del negocio; el monto se contrasta con lo declarado y facturado.",
        documentos: [
          { nombre: "Declaración de renta", porque: P.declaracionRenta },
          { nombre: "Estados financieros", porque: P.estadosFinancieros },
          { nombre: "Facturas", porque: P.facturas },
        ],
      },
    ],
  },
  {
    id: "transferencia-internacional",
    servicio: "Transferencia Internacional - Recibida",
    icono: "🌐",
    descripcion: "Fondos recibidos desde el exterior mediante transferencia.",
    transacciones: [
      {
        detalle: "Venta de propiedad",
        motivo:
          "Los fondos del exterior deben tener causa clara: se acredita la venta de un inmueble del cliente y sus generales.",
        documentos: [
          { nombre: "Contrato de compra/venta", porque: P.contratoCompraventa },
          { nombre: "Escritura de la propiedad", porque: P.escritura },
          { nombre: "Copia de la carta promesa de pago o carta de sustento con todos los datos de la venta", porque: P.cartaSustentoVenta },
        ],
      },
      {
        detalle: "Salario",
        motivo:
          "El salario recibido desde el exterior se justifica con el vínculo laboral y su remuneración declarada.",
        documentos: [
          { nombre: "Contrato de servicios o trabajo", porque: P.contratoTrabajo },
          { nombre: "Carta de trabajo", porque: P.cartaTrabajo },
          { nombre: "Ficha de seguro", porque: P.fichaSeguro },
          { nombre: "Comprobante de pago o declaración de renta", porque: P.comprobantePago },
        ],
      },
      {
        detalle: "Transferencia de cuenta propia o relacionada",
        motivo:
          "Es dinero del propio cliente que llega del exterior; el estado de cuenta formal prueba la titularidad y trazabilidad.",
        documentos: [{ nombre: "Estado de cuenta Formal", porque: P.estadoCuentaFormal }],
      },
      {
        detalle: "Préstamo formal con una entidad",
        motivo:
          "La transferencia corresponde a un crédito del exterior; el contrato y el pagaré acreditan el financiamiento.",
        documentos: [
          { nombre: "Contrato de préstamo", porque: P.contratoPrestamo },
          { nombre: "Pagaré o talonario del cheque donde se indica el motivo de la confección del cheque", porque: P.talonarioCheque },
        ],
      },
      {
        detalle: "Venta de auto",
        motivo:
          "Se vincula la transferencia recibida con la venta de un vehículo del cliente y su traspaso.",
        documentos: [
          { nombre: "Traspaso de auto", porque: P.traspaso },
          { nombre: "Contrato privado o carta de sustento con las generales de la venta", porque: P.contratoAuto },
        ],
      },
      {
        detalle: "Honorario por servicios",
        motivo:
          "Los fondos corresponden al pago de un servicio profesional; contrato, factura y renta acreditan la causa.",
        documentos: [
          { nombre: "Contrato de servicio", porque: P.contratoServicio },
          { nombre: "Factura", porque: P.facturaHonorario },
          { nombre: "Declaración de renta", porque: P.declaracionRenta },
        ],
      },
      {
        detalle: "Ventas por giro del negocio",
        motivo:
          "La transferencia responde a la actividad del negocio; el monto se contrasta con lo declarado y facturado.",
        documentos: [
          { nombre: "Declaración de renta", porque: P.declaracionRenta },
          { nombre: "Estados financieros", porque: P.estadosFinancieros },
          { nombre: "Facturas", porque: P.facturas },
        ],
      },
    ],
  },
  {
    id: "ach",
    servicio: "ACH - Recibido",
    icono: "🔁",
    descripcion: "Fondos recibidos mediante cámara de compensación (ACH).",
    transacciones: [
      {
        detalle: "Transferencia de cuenta propia o relacionada",
        motivo:
          "El ACH mueve fondos del propio cliente o de una cuenta relacionada; el estado de cuenta formal prueba la trazabilidad.",
        documentos: [{ nombre: "Estado de cuenta Formal", porque: P.estadoCuentaFormal }],
      },
      {
        detalle: "Salario",
        motivo:
          "El ACH salarial se justifica acreditando el empleo formal y la remuneración recibida.",
        documentos: [
          { nombre: "Contrato de servicios o trabajo", porque: P.contratoTrabajo },
          { nombre: "Carta de trabajo", porque: P.cartaTrabajo },
          { nombre: "Ficha de seguro", porque: P.fichaSeguro },
          { nombre: "Comprobante de pago o declaración de renta", porque: P.comprobantePago },
        ],
      },
      {
        detalle: "Venta de propiedad",
        motivo:
          "El ACH recibido se vincula a la venta de un inmueble del cliente mediante contrato, escritura y promesa de pago.",
        documentos: [
          { nombre: "Contrato de venta", porque: P.contratoCompraventa },
          { nombre: "Escritura de la propiedad", porque: P.escritura },
          { nombre: "Copia de la carta promesa de pago", porque: P.cartaPromesa },
        ],
      },
      {
        detalle: "Venta de auto",
        motivo:
          "Se acredita que el ACH proviene de la venta de un vehículo del cliente y su traspaso legal.",
        documentos: [
          { nombre: "Traspaso de auto", porque: P.traspaso },
          { nombre: "Contrato privado o carta de sustento con las generales de la venta", porque: P.contratoAuto },
        ],
      },
      {
        detalle: "Honorario por servicios",
        motivo:
          "El ACH corresponde al pago de un servicio profesional; contrato, factura y renta acreditan la causa.",
        documentos: [
          { nombre: "Contrato de servicio", porque: P.contratoServicio },
          { nombre: "Factura", porque: P.facturaHonorario },
          { nombre: "Declaración de renta", porque: P.declaracionRenta },
        ],
      },
      {
        detalle: "Ventas por giro del negocio",
        motivo:
          "El ACH responde a la operación normal del negocio; el monto se contrasta con lo declarado y facturado.",
        documentos: [
          { nombre: "Declaración de renta", porque: P.declaracionRenta },
          { nombre: "Estados financieros", porque: P.estadosFinancieros },
          { nombre: "Facturas", porque: P.facturas },
        ],
      },
    ],
  },
];

// Exportar para uso en el navegador
if (typeof window !== "undefined") {
  window.GUIA_DOCUMENTACION = GUIA_DOCUMENTACION;
}

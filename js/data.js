/**
 * ProCompliance AML Suite
 * Datos: Guía para Negocios y documentar las Alertas de los Clientes
 *
 * Cada servicio contiene una lista de transacciones; cada transacción
 * define la documentación que el cliente debe presentar (lista de items).
 */

const GUIA_DOCUMENTACION = [
  {
    id: "efectivo",
    servicio: "Depósito en Efectivo",
    icono: "💵",
    descripcion: "Ingreso de fondos en efectivo a la cuenta del cliente.",
    transacciones: [
      {
        detalle: "Venta de auto",
        documentos: [
          "Traspaso de auto",
          "Contrato de compra/venta privado o carta de sustento",
        ],
      },
      {
        detalle: "Retiro de cuenta propia",
        documentos: ["Estado de Cuenta Formal"],
      },
      {
        detalle: "Venta de propiedad",
        documentos: [
          "Contrato de compra/venta",
          "Escritura de la propiedad",
          "Copia de la carta promesa de pago o carta de sustento con todos los datos de la venta",
        ],
      },
      {
        detalle: "Salario",
        documentos: [
          "Contrato de servicios o trabajo",
          "Carta de trabajo",
          "Ficha de seguro",
          "Comprobante de pago o declaración de renta",
        ],
      },
      {
        detalle: "Ventas por el giro del negocio",
        documentos: ["Declaración de renta", "Estados financieros", "Facturas"],
      },
      {
        detalle: "Préstamo formal con entidad",
        documentos: [
          "Copia del contrato de préstamo",
          "Copia del pagaré",
          "Copia de la carta promesa de pago o talonario del cheque donde se indica el motivo de la confección del cheque",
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
        documentos: [
          "Traspaso de auto",
          "Contrato compra/venta privado o carta de sustento",
        ],
      },
      {
        detalle: "Salario",
        documentos: [
          "Contrato de servicios o trabajo",
          "Carta de trabajo",
          "Ficha de seguro",
          "Comprobante de pago o declaración de renta",
        ],
      },
      {
        detalle: "Transferencia de cuenta propia o relacionada",
        documentos: ["Estado de cuenta"],
      },
      {
        detalle: "Venta de propiedad",
        documentos: [
          "Contrato de compra/venta",
          "Escritura de la propiedad",
          "Copia de la carta promesa de pago",
        ],
      },
      {
        detalle: "Préstamo formal con una entidad",
        documentos: [
          "Contrato de préstamo",
          "Pagaré o talonario del cheque donde se indica el motivo de la confección del cheque",
        ],
      },
      {
        detalle: "Ventas por el giro del negocio",
        documentos: ["Declaración de renta", "Estados financieros", "Facturas"],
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
        documentos: [
          "Contrato de compra/venta",
          "Escritura de la propiedad",
          "Copia de la carta promesa de pago o carta de sustento con todos los datos de la venta",
        ],
      },
      {
        detalle: "Salario",
        documentos: [
          "Contrato de servicios o trabajo",
          "Carta de trabajo",
          "Ficha de seguro",
          "Comprobante de pago o declaración de renta",
        ],
      },
      {
        detalle: "Transferencia de cuenta propia o relacionada",
        documentos: ["Estado de cuenta Formal"],
      },
      {
        detalle: "Préstamo formal con una entidad",
        documentos: [
          "Contrato de préstamo",
          "Pagaré o talonario del cheque donde se indica el motivo de la confección del cheque",
        ],
      },
      {
        detalle: "Venta de auto",
        documentos: [
          "Traspaso de auto",
          "Contrato privado o carta de sustento con las generales de la venta",
        ],
      },
      {
        detalle: "Honorario por servicios",
        documentos: ["Contrato de servicio", "Factura", "Declaración de renta"],
      },
      {
        detalle: "Ventas por giro del negocio",
        documentos: ["Declaración de renta", "Estados financieros", "Facturas"],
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
        documentos: ["Estado de cuenta Formal"],
      },
      {
        detalle: "Salario",
        documentos: [
          "Contrato de servicios o trabajo",
          "Carta de trabajo",
          "Ficha de seguro",
          "Comprobante de pago o declaración de renta",
        ],
      },
      {
        detalle: "Venta de propiedad",
        documentos: [
          "Contrato de venta",
          "Escritura de la propiedad",
          "Copia de la carta promesa de pago",
        ],
      },
      {
        detalle: "Venta de auto",
        documentos: [
          "Traspaso de auto",
          "Contrato privado o carta de sustento con las generales de la venta",
        ],
      },
      {
        detalle: "Honorario por servicios",
        documentos: ["Contrato de servicio", "Factura", "Declaración de renta"],
      },
      {
        detalle: "Ventas por giro del negocio",
        documentos: ["Declaración de renta", "Estados financieros", "Facturas"],
      },
    ],
  },
];

// Exportar para uso en el navegador
if (typeof window !== "undefined") {
  window.GUIA_DOCUMENTACION = GUIA_DOCUMENTACION;
}

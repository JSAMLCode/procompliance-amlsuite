/**
 * ProCompliance AML Suite — Guía dinámica de documentación de alertas
 * Lógica de la interfaz.
 */
(function () {
  "use strict";

  const data = window.GUIA_DOCUMENTACION || [];

  // Estado
  let servicioActivo = null; // id
  let transaccionActiva = null; // índice dentro del servicio
  let marcados = new Set(); // documentos presentados

  // Referencias DOM
  const $serviciosGrid = document.getElementById("servicios-grid");
  const $transaccionesLista = document.getElementById("transacciones-lista");
  const $docPanel = document.getElementById("documentacion-panel");
  const $docActions = document.getElementById("doc-actions");
  const $clienteBox = document.getElementById("cliente-box");
  const $progresoFill = document.getElementById("progreso-fill");
  const $progresoTexto = document.getElementById("progreso-texto");
  const $buscador = document.getElementById("buscador");
  const $btnReset = document.getElementById("btn-reset");
  const $btnImprimir = document.getElementById("btn-imprimir");

  /* ---------------- Utilidades ---------------- */
  function normalizar(txt) {
    return (txt || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function resaltar(texto, termino) {
    if (!termino) return escapeHtml(texto);
    const t = normalizar(texto);
    const q = normalizar(termino);
    const idx = t.indexOf(q);
    if (idx === -1) return escapeHtml(texto);
    return (
      escapeHtml(texto.slice(0, idx)) +
      "<mark>" +
      escapeHtml(texto.slice(idx, idx + termino.length)) +
      "</mark>" +
      escapeHtml(texto.slice(idx + termino.length))
    );
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function getServicio(id) {
    return data.find((s) => s.id === id) || null;
  }

  /* ---------------- Render: Servicios ---------------- */
  function renderServicios() {
    $serviciosGrid.innerHTML = "";
    data.forEach((servicio) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "servicio-card" + (servicio.id === servicioActivo ? " activo" : "");
      card.innerHTML = `
        <span class="servicio-icono">${servicio.icono}</span>
        <span class="servicio-info">
          <strong>${escapeHtml(servicio.servicio)}</strong>
          <small>${escapeHtml(servicio.descripcion)}</small>
        </span>
        <span class="servicio-count">${servicio.transacciones.length}</span>
      `;
      card.addEventListener("click", () => seleccionarServicio(servicio.id));
      $serviciosGrid.appendChild(card);
    });
  }

  /* ---------------- Render: Transacciones ---------------- */
  function renderTransacciones(filtro) {
    const servicio = getServicio(servicioActivo);
    if (!servicio) {
      $transaccionesLista.innerHTML =
        '<p class="placeholder">Seleccione un tipo de servicio para continuar.</p>';
      return;
    }

    const q = normalizar(filtro);
    const items = servicio.transacciones
      .map((t, i) => ({ t, i }))
      .filter(({ t }) => {
        if (!q) return true;
        if (normalizar(t.detalle).includes(q)) return true;
        return t.documentos.some((d) => normalizar(d).includes(q));
      });

    if (items.length === 0) {
      $transaccionesLista.innerHTML =
        '<p class="placeholder">Sin resultados para la búsqueda.</p>';
      return;
    }

    $transaccionesLista.innerHTML = "";
    items.forEach(({ t, i }) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "transaccion-item" + (i === transaccionActiva ? " activo" : "");
      item.innerHTML = `
        <span class="transaccion-num">${i + 1}</span>
        <span>${resaltar(t.detalle, filtro)}</span>
      `;
      item.addEventListener("click", () => seleccionarTransaccion(i));
      $transaccionesLista.appendChild(item);
    });
  }

  /* ---------------- Render: Documentación ---------------- */
  function renderDocumentacion() {
    const servicio = getServicio(servicioActivo);
    if (!servicio || transaccionActiva === null) {
      $docPanel.innerHTML =
        '<p class="placeholder">Aquí aparecerá el listado de documentos que debe presentar el cliente.</p>';
      $docActions.hidden = true;
      $clienteBox.hidden = true;
      return;
    }

    const trans = servicio.transacciones[transaccionActiva];
    $clienteBox.hidden = false;
    $docActions.hidden = false;

    const listaHtml = trans.documentos
      .map((doc, idx) => {
        const marcado = marcados.has(idx);
        return `
          <li class="doc-item ${marcado ? "marcado" : ""}" data-idx="${idx}">
            <input type="checkbox" ${marcado ? "checked" : ""} aria-label="Marcar documento" />
            <span>${escapeHtml(doc)}</span>
          </li>`;
      })
      .join("");

    $docPanel.innerHTML = `
      <div class="doc-header">
        <h3>${escapeHtml(servicio.servicio)}</h3>
        <p>${escapeHtml(trans.detalle)}</p>
      </div>
      <ul class="doc-lista">${listaHtml}</ul>
    `;

    $docPanel.querySelectorAll(".doc-item").forEach((li) => {
      li.addEventListener("click", (e) => {
        const idx = Number(li.dataset.idx);
        if (e.target.tagName !== "INPUT") {
          const chk = li.querySelector("input");
          chk.checked = !chk.checked;
        }
        toggleMarcado(idx, li.querySelector("input").checked);
      });
    });

    actualizarProgreso();
  }

  function toggleMarcado(idx, checked) {
    if (checked) marcados.add(idx);
    else marcados.delete(idx);
    const li = $docPanel.querySelector(`.doc-item[data-idx="${idx}"]`);
    if (li) li.classList.toggle("marcado", checked);
    actualizarProgreso();
  }

  function actualizarProgreso() {
    const servicio = getServicio(servicioActivo);
    if (!servicio || transaccionActiva === null) return;
    const total = servicio.transacciones[transaccionActiva].documentos.length;
    const hechos = marcados.size;
    const pct = total ? Math.round((hechos / total) * 100) : 0;
    $progresoFill.style.width = pct + "%";
    $progresoTexto.textContent = `${hechos} de ${total} documentos`;
  }

  /* ---------------- Acciones de estado ---------------- */
  function seleccionarServicio(id) {
    servicioActivo = id;
    transaccionActiva = null;
    marcados = new Set();
    $buscador.value = "";
    renderServicios();
    renderTransacciones("");
    renderDocumentacion();
  }

  function seleccionarTransaccion(i) {
    transaccionActiva = i;
    marcados = new Set();
    renderTransacciones($buscador.value);
    renderDocumentacion();
  }

  function reset() {
    marcados = new Set();
    renderDocumentacion();
  }

  /* ---------------- Impresión / constancia ---------------- */
  function imprimirConstancia() {
    const servicio = getServicio(servicioActivo);
    if (!servicio || transaccionActiva === null) return;
    const trans = servicio.transacciones[transaccionActiva];

    const nombre = document.getElementById("cliente-nombre").value || "—";
    const ident = document.getElementById("cliente-id").value || "—";
    const monto = document.getElementById("cliente-monto").value || "—";
    const fecha = new Date().toLocaleDateString("es-PA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const filas = trans.documentos
      .map((doc, idx) => {
        const check = marcados.has(idx) ? "☑" : "☐";
        return `<tr><td class="chk">${check}</td><td>${escapeHtml(doc)}</td></tr>`;
      })
      .join("");

    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) {
      alert("Habilite las ventanas emergentes para generar la constancia.");
      return;
    }

    win.document.write(`
      <!DOCTYPE html><html lang="es"><head><meta charset="utf-8" />
      <title>Constancia de documentación</title>
      <style>
        body { font-family: "Segoe UI", Arial, sans-serif; color:#1c2733; padding:40px; }
        h1 { color:#1f4e79; font-size:20px; margin:0 0 4px; }
        .sub { color:#5a6b7b; font-size:13px; margin:0 0 24px; }
        .datos { width:100%; border-collapse:collapse; margin-bottom:22px; font-size:13px; }
        .datos td { padding:6px 8px; border:1px solid #d7dee6; }
        .datos td:first-child { background:#eaf1f8; font-weight:600; width:32%; }
        table.docs { width:100%; border-collapse:collapse; font-size:13px; }
        table.docs th { background:#1f4e79; color:#fff; text-align:left; padding:8px; }
        table.docs td { border:1px solid #d7dee6; padding:8px; }
        td.chk { text-align:center; width:40px; font-size:16px; }
        .firma { margin-top:60px; display:flex; justify-content:space-between; font-size:12px; color:#5a6b7b; }
        .firma div { width:45%; border-top:1px solid #1c2733; padding-top:6px; text-align:center; }
        .nota { margin-top:30px; font-size:11px; color:#5a6b7b; }
      </style></head><body>
      <h1>Constancia de Documentación de Alerta</h1>
      <p class="sub">ProCompliance AML Suite · Guía para Negocios</p>
      <table class="datos">
        <tr><td>Cliente</td><td>${escapeHtml(nombre)}</td></tr>
        <tr><td>Identificación</td><td>${escapeHtml(ident)}</td></tr>
        <tr><td>Tipo de servicio</td><td>${escapeHtml(servicio.servicio)}</td></tr>
        <tr><td>Detalle de la transacción</td><td>${escapeHtml(trans.detalle)}</td></tr>
        <tr><td>Monto</td><td>${escapeHtml(monto)}</td></tr>
        <tr><td>Fecha</td><td>${escapeHtml(fecha)}</td></tr>
      </table>
      <table class="docs">
        <thead><tr><th style="width:40px">✔</th><th>Documentación que debe presentar el cliente</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
      <div class="firma">
        <div>Firma del cliente</div>
        <div>Firma del oficial / negocio</div>
      </div>
      <p class="nota">Documento generado como apoyo para la gestión de alertas. La documentación aplicable puede variar según la política interna y la normativa vigente.</p>
      </body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  /* ---------------- Buscador global ---------------- */
  function onBuscar() {
    const q = $buscador.value.trim();
    if (q && !servicioActivo) {
      // Autoselecciona el primer servicio con coincidencias
      const match = data.find((s) =>
        s.transacciones.some(
          (t) =>
            normalizar(t.detalle).includes(normalizar(q)) ||
            t.documentos.some((d) => normalizar(d).includes(normalizar(q)))
        )
      );
      if (match) {
        servicioActivo = match.id;
        transaccionActiva = null;
        renderServicios();
      }
    }
    renderTransacciones(q);
  }

  /* ---------------- Init ---------------- */
  function init() {
    renderServicios();
    renderTransacciones("");
    renderDocumentacion();

    $buscador.addEventListener("input", onBuscar);
    $btnReset.addEventListener("click", reset);
    $btnImprimir.addEventListener("click", imprimirConstancia);
  }

  document.addEventListener("DOMContentLoaded", init);
})();

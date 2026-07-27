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
  const $btnTema = document.getElementById("btn-tema");

  /* ---------------- Utilidades ---------------- */
  function normalizar(txt) {
    return (txt || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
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

  // Normaliza un documento a { nombre, porque } (compatibilidad con strings).
  function docObj(doc) {
    return typeof doc === "string" ? { nombre: doc, porque: "" } : doc;
  }

  /* ---------------- Tema (claro / oscuro) ---------------- */
  function aplicarTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    if ($btnTema) {
      const oscuro = tema === "dark";
      $btnTema.textContent = oscuro ? "☀️" : "🌙";
      $btnTema.setAttribute(
        "aria-label",
        oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
      );
      $btnTema.title = oscuro ? "Modo claro" : "Modo oscuro";
    }
  }

  function temaInicial() {
    try {
      const guardado = localStorage.getItem("pc-tema");
      if (guardado === "light" || guardado === "dark") return guardado;
    } catch (e) {
      /* almacenamiento no disponible */
    }
    const prefiereOscuro =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefiereOscuro ? "dark" : "light";
  }

  function alternarTema() {
    const actual = document.documentElement.getAttribute("data-theme") || "light";
    const nuevo = actual === "dark" ? "light" : "dark";
    aplicarTema(nuevo);
    try {
      localStorage.setItem("pc-tema", nuevo);
    } catch (e) {
      /* ignorar */
    }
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
        return t.documentos.some((d) => normalizar(docObj(d).nombre).includes(q));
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

    const motivoHtml = trans.motivo
      ? `<div class="motivo-alerta">
           <span class="motivo-icono" aria-hidden="true">💡</span>
           <div>
             <strong>¿Por qué cierra la alerta?</strong>
             <p>${escapeHtml(trans.motivo)}</p>
           </div>
         </div>`
      : "";

    const listaHtml = trans.documentos
      .map((raw, idx) => {
        const doc = docObj(raw);
        const marcado = marcados.has(idx);
        const porqueHtml = doc.porque
          ? `<button type="button" class="doc-porque-btn" data-porque="${idx}" aria-expanded="false">¿Por qué se pide?</button>
             <p class="doc-porque" id="porque-${idx}" hidden>${escapeHtml(doc.porque)}</p>`
          : "";
        return `
          <li class="doc-item ${marcado ? "marcado" : ""}" data-idx="${idx}">
            <input type="checkbox" ${marcado ? "checked" : ""} aria-label="Marcar documento" />
            <div class="doc-cuerpo">
              <span class="doc-nombre">${escapeHtml(doc.nombre)}</span>
              ${porqueHtml}
            </div>
          </li>`;
      })
      .join("");

    $docPanel.innerHTML = `
      <div class="doc-header">
        <h3>${escapeHtml(servicio.servicio)}</h3>
        <p>${escapeHtml(trans.detalle)}</p>
      </div>
      ${motivoHtml}
      <ul class="doc-lista">${listaHtml}</ul>
    `;

    // Marcar/desmarcar al hacer clic en el item (sin interferir con el botón "por qué").
    $docPanel.querySelectorAll(".doc-item").forEach((li) => {
      li.addEventListener("click", (e) => {
        if (e.target.closest(".doc-porque-btn") || e.target.classList.contains("doc-porque")) {
          return;
        }
        const idx = Number(li.dataset.idx);
        if (e.target.tagName !== "INPUT") {
          const chk = li.querySelector("input");
          chk.checked = !chk.checked;
        }
        toggleMarcado(idx, li.querySelector("input").checked);
      });
    });

    // Desplegar / ocultar la justificación de cada documento.
    $docPanel.querySelectorAll(".doc-porque-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = btn.dataset.porque;
        const p = document.getElementById("porque-" + idx);
        const abierto = !p.hidden;
        p.hidden = abierto;
        btn.setAttribute("aria-expanded", String(!abierto));
        btn.textContent = abierto ? "¿Por qué se pide?" : "Ocultar";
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
      .map((raw, idx) => {
        const doc = docObj(raw);
        const check = marcados.has(idx) ? "☑" : "☐";
        const porque = doc.porque
          ? `<div class="porque">${escapeHtml(doc.porque)}</div>`
          : "";
        return `<tr><td class="chk">${check}</td><td><strong>${escapeHtml(
          doc.nombre
        )}</strong>${porque}</td></tr>`;
      })
      .join("");

    const motivoHtml = trans.motivo
      ? `<div class="motivo"><strong>¿Por qué cierra la alerta?</strong> ${escapeHtml(
          trans.motivo
        )}</div>`
      : "";

    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) {
      alert("Habilite las ventanas emergentes para generar la constancia.");
      return;
    }

    win.document.write(`
      <!DOCTYPE html><html lang="es"><head><meta charset="utf-8" />
      <title>Constancia de documentación</title>
      <style>
        body { font-family: "Segoe UI", Arial, sans-serif; color:#16233b; padding:40px; }
        .marca { border-top:4px solid #ffd200; padding-top:14px; }
        h1 { color:#0e2148; font-size:20px; margin:0 0 4px; }
        .sub { color:#5b6b82; font-size:13px; margin:0 0 24px; }
        .datos { width:100%; border-collapse:collapse; margin-bottom:18px; font-size:13px; }
        .datos td { padding:6px 8px; border:1px solid #dce3ed; }
        .datos td:first-child { background:#eaf0fa; font-weight:600; width:32%; }
        .motivo { background:#fff8dd; border:1px solid #ffe485; border-radius:6px; padding:10px 12px; font-size:12.5px; margin-bottom:18px; }
        table.docs { width:100%; border-collapse:collapse; font-size:13px; }
        table.docs th { background:#0e2148; color:#fff; text-align:left; padding:8px; }
        table.docs td { border:1px solid #dce3ed; padding:8px; vertical-align:top; }
        td.chk { text-align:center; width:40px; font-size:16px; }
        .porque { color:#5b6b82; font-size:11.5px; margin-top:3px; }
        .firma { margin-top:60px; display:flex; justify-content:space-between; font-size:12px; color:#5b6b82; }
        .firma div { width:45%; border-top:1px solid #16233b; padding-top:6px; text-align:center; }
        .nota { margin-top:30px; font-size:11px; color:#5b6b82; }
      </style></head><body>
      <div class="marca">
      <h1>Constancia de Documentación de Alerta</h1>
      <p class="sub">Banco Pichincha Panamá AML Suite · Guía para Negocios</p>
      </div>
      <table class="datos">
        <tr><td>Cliente</td><td>${escapeHtml(nombre)}</td></tr>
        <tr><td>Identificación</td><td>${escapeHtml(ident)}</td></tr>
        <tr><td>Tipo de servicio</td><td>${escapeHtml(servicio.servicio)}</td></tr>
        <tr><td>Detalle de la transacción</td><td>${escapeHtml(trans.detalle)}</td></tr>
        <tr><td>Monto</td><td>${escapeHtml(monto)}</td></tr>
        <tr><td>Fecha</td><td>${escapeHtml(fecha)}</td></tr>
      </table>
      ${motivoHtml}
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
      const match = data.find((s) =>
        s.transacciones.some(
          (t) =>
            normalizar(t.detalle).includes(normalizar(q)) ||
            t.documentos.some((d) => normalizar(docObj(d).nombre).includes(normalizar(q)))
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
    aplicarTema(temaInicial());
    renderServicios();
    renderTransacciones("");
    renderDocumentacion();

    $buscador.addEventListener("input", onBuscar);
    $btnReset.addEventListener("click", reset);
    $btnImprimir.addEventListener("click", imprimirConstancia);
    if ($btnTema) $btnTema.addEventListener("click", alternarTema);
  }

  document.addEventListener("DOMContentLoaded", init);
})();

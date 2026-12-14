document.addEventListener("DOMContentLoaded", () => {
  const liveRegion = document.getElementById("global-live-region");

  function announce(message) {
    if (liveRegion) {
      liveRegion.textContent = "";
      setTimeout(() => {
        liveRegion.textContent = message;
      }, 40);
    }
  }

  /* ========================================================================
     1. BOTÓN A+ EN EL HEADER (Persistente entre las 3 páginas)
     ======================================================================== */
  const fontBtn = document.getElementById("btn-font-size");
  const savedFontLarge = localStorage.getItem("mc_font_large") === "true";

  function applyFontSize(isLarge) {
    document.documentElement.classList.toggle("font-large", isLarge);
    if (fontBtn) {
      fontBtn.setAttribute("aria-pressed", String(isLarge));
      fontBtn.textContent = isLarge ? "A-" : "A+";
    }
  }

  applyFontSize(savedFontLarge);

  if (fontBtn) {
    fontBtn.addEventListener("click", () => {
      const nextState = !document.documentElement.classList.contains("font-large");
      localStorage.setItem("mc_font_large", String(nextState));
      applyFontSize(nextState);
      announce(nextState ? "Tamaño de texto aumentado." : "Tamaño de texto normal.");
    });
  }

  /* ========================================================================
     2. CONTROL DEL USUARIO: DESACTIVAR / ACTIVAR IA (Persistente)
     ======================================================================== */
  const aiToggleBtn = document.getElementById("btn-toggle-ai");
  const savedAiDisabled = localStorage.getItem("mc_ai_disabled") === "true";

  function applyAiState(isDisabled) {
    if (aiToggleBtn) {
      aiToggleBtn.setAttribute("aria-pressed", String(isDisabled));
      aiToggleBtn.textContent = isDisabled ? "Activar IA" : "Desactivar IA";
    }

    document.querySelectorAll("[data-ai-pill]").forEach((pill) => {
      pill.textContent = isDisabled ? "IA desactivada (Modo manual)" : "IA activa";
    });

    document.querySelectorAll("[data-ai-badge]").forEach((badge) => {
      badge.textContent = isDisabled ? "IA Desactivada" : "IA Activa";
    });

    document.querySelectorAll(".ai-module").forEach((moduleEl) => {
      const content = moduleEl.querySelector(".ai-content");
      const notice = moduleEl.querySelector(".ai-disabled-notice");
      if (content) content.hidden = isDisabled;
      if (notice) notice.hidden = !isDisabled;
    });
  }

  applyAiState(savedAiDisabled);

  if (aiToggleBtn) {
    aiToggleBtn.addEventListener("click", () => {
      const currentlyDisabled = localStorage.getItem("mc_ai_disabled") === "true";
      const nextDisabled = !currentlyDisabled;
      localStorage.setItem("mc_ai_disabled", String(nextDisabled));
      applyAiState(nextDisabled);
      announce(nextDisabled ? "Asistencia de IA desactivada." : "Asistencia de IA activada.");
    });
  }

  /* ========================================================================
     3. PREVENCIÓN DE ERRORES: PAGAR 1 CLIC (Deshabilita tras el primer clic)
     ======================================================================== */
  document.querySelectorAll(".js-one-click-pay").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      const product = btn.dataset.product || "Producto";
      const price = btn.dataset.price || "";

      // Deshabilitación inmediata para impedir doble cobro
      btn.disabled = true;
      btn.textContent = "Procesando cobro único...";

      setTimeout(() => {
        btn.textContent = `Pagado (${price} · Cobro único verificado)`;
        btn.setAttribute("aria-label", `${product} pagado por ${price}. Botón bloqueado para evitar doble cobro.`);
        announce(`Pago único confirmado para ${product} por ${price}. Botón deshabilitado para evitar doble cobro.`);
      }, 650);
    });
  });

  /* ========================================================================
     4. TRANSPARENCIA IA: BOTONES "VER POR QUÉ"
     ======================================================================== */
  document.querySelectorAll(".js-why-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });

  /* ========================================================================
     5. BUSCADOR Y FILTROS INSTANTÁNEOS EN EL HERO
     ======================================================================== */
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const filterSelect = document.getElementById("filter-select");
  const cards = Array.from(document.querySelectorAll("#cards-container .card"));
  const emptyMsg = document.getElementById("search-empty-msg");

  function filterCards() {
    if (!cards.length) return;
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const filterValue = filterSelect ? filterSelect.value : "todos";
    let visibleCount = 0;

    cards.forEach((card) => {
      const title = (card.dataset.title || "").toLowerCase();
      const tags = (card.dataset.tags || "").toLowerCase();
      const matchesQuery = !query || title.includes(query);
      const matchesFilter = filterValue === "todos" || tags.includes(filterValue);
      const show = matchesQuery && matchesFilter;

      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyMsg) {
      emptyMsg.hidden = visibleCount > 0;
    }
  }

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      filterCards();
      announce("Resultados de búsqueda actualizados.");
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", filterCards);
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", filterCards);
  }

  /* ========================================================================
     6. INTERFAZ EMERGENTE (adultos.html): BÚSQUEDA POR VOZ SIMULADA EDITABLE
     ======================================================================== */
  const voiceBtn = document.getElementById("btn-voice-search");
  const voiceStatus = document.getElementById("voice-status");
  const sampleVoicePhrases = [
    "hervidor eléctrico seguro",
    "zapatillas cómodas antideslizantes",
    "lámpara de mesa luz cálida"
  ];
  let voiceIndex = 0;

  if (voiceBtn && searchInput) {
    voiceBtn.addEventListener("click", () => {
      voiceBtn.classList.add("is-listening");
      voiceBtn.textContent = "🎤 Escuchando...";
      if (voiceStatus) {
        voiceStatus.textContent = "Escuchando tu voz... espera un segundo.";
      }

      setTimeout(() => {
        const phrase = sampleVoicePhrases[voiceIndex % sampleVoicePhrases.length];
        voiceIndex += 1;

        // Inserta el texto en el campo editable SIN ejecutar búsqueda automática
        searchInput.value = phrase;
        searchInput.focus();
        searchInput.setSelectionRange(phrase.length, phrase.length);

        voiceBtn.classList.remove("is-listening");
        voiceBtn.textContent = "🎤 Voz";

        if (voiceStatus) {
          voiceStatus.textContent = `Texto dictado: "${phrase}". Puedes editarlo antes de presionar "Buscar".`;
        }
        announce(`Texto insertado por voz: ${phrase}. Puedes editarlo antes de buscar.`);
      }, 700);
    });
  }

  /* ========================================================================
     7. VOLVER ATRÁS (adultos.html)
     ======================================================================== */
  document.querySelectorAll(".js-go-back").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "./index.html";
      }
    });
  });

  /* ========================================================================
     8. PANEL DE PRIVACIDAD CON SWITCHES ON/OFF (adultos.html)
     ======================================================================== */
  const privacyFeedback = document.getElementById("privacy-feedback");

  document.querySelectorAll(".switch-btn[data-privacy-key]").forEach((switchBtn) => {
    const key = `mc_privacy_${switchBtn.dataset.privacyKey}`;
    const saved = localStorage.getItem(key);

    if (saved !== null) {
      const isChecked = saved === "true";
      switchBtn.setAttribute("aria-checked", String(isChecked));
      const label = switchBtn.querySelector(".switch-label");
      if (label) label.textContent = isChecked ? "ON" : "OFF";
    }

    switchBtn.addEventListener("click", () => {
      const isChecked = switchBtn.getAttribute("aria-checked") === "true";
      const nextChecked = !isChecked;
      switchBtn.setAttribute("aria-checked", String(nextChecked));
      localStorage.setItem(key, String(nextChecked));

      const label = switchBtn.querySelector(".switch-label");
      if (label) label.textContent = nextChecked ? "ON" : "OFF";

      const msg = `Preferencia actualizada a ${nextChecked ? "ON (Activado)" : "OFF (Desactivado)"}.`;
      if (privacyFeedback) privacyFeedback.textContent = msg;
      announce(msg);
    });
  });

  /* ========================================================================
     9. COMPARADOR IA Y DEVOLUCIÓN 1 PASO (index.html)
     ======================================================================== */
  const btnReturn = document.getElementById("btn-easy-return");
  const returnFeedback = document.getElementById("return-feedback");

  if (btnReturn && returnFeedback) {
    btnReturn.addEventListener("click", () => {
      btnReturn.disabled = true;
      btnReturn.textContent = "Devolución solicitada";
      returnFeedback.textContent = "Listo: generamos tu etiqueta gratuita y recogida a domicilio para mañana.";
      announce("Devolución en un paso iniciada correctamente.");
    });
  }

  const btnAdjustCriteria = document.getElementById("btn-adjust-criteria");
  const criteriaPanel = document.getElementById("criteria-panel");
  const aiCriteriaSelect = document.getElementById("ai-criteria-select");
  const comparatorSummary = document.getElementById("comparator-summary");

  if (btnAdjustCriteria && criteriaPanel) {
    btnAdjustCriteria.addEventListener("click", () => {
      const isExpanded = btnAdjustCriteria.getAttribute("aria-expanded") === "true";
      btnAdjustCriteria.setAttribute("aria-expanded", String(!isExpanded));
      criteriaPanel.hidden = isExpanded;
    });
  }

  if (aiCriteriaSelect && comparatorSummary) {
    const summaries = {
      rapidez: "Prioridad Entrega rápida: <strong>Teclado Ergonómico ($89.00)</strong> y <strong>Cafetera Compacta ($112.00)</strong> llegan hoy mismo.",
      precio: "Prioridad Menor precio total: <strong>Teclado Ergonómico ($89.00 envío incluido)</strong> es la opción más económica.",
      calidad: "Prioridad Menor tasa de devoluciones: <strong>Cafetera Compacta ($112.00)</strong> registra solo 1.2% de devoluciones."
    };

    aiCriteriaSelect.addEventListener("change", () => {
      comparatorSummary.innerHTML = summaries[aiCriteriaSelect.value] || summaries.rapidez;
      announce("Criterios del comparador IA actualizados.");
    });
  }

  /* ========================================================================
     10. EDICIÓN MANUAL DE STOCK Y ASISTENTE IA DE VENTAS (vendedores.html)
     ======================================================================== */
  document.querySelectorAll("[data-stock-card]").forEach((card) => {
    const editBtn = card.querySelector(".js-edit-stock-btn");
    const editor = card.querySelector(".manual-stock-editor");
    const input = card.querySelector(".stock-input");
    const saveBtn = card.querySelector(".js-save-stock");
    const valueEl = card.querySelector(".js-stock-value");
    const badgeEl = card.querySelector(".js-stock-badge");

    if (editBtn && editor) {
      editBtn.addEventListener("click", () => {
        const isOpen = editBtn.getAttribute("aria-expanded") === "true";
        editBtn.setAttribute("aria-expanded", String(!isOpen));
        editor.hidden = isOpen;
        if (!isOpen && input) input.focus();
      });
    }

    if (saveBtn && input && valueEl && badgeEl) {
      saveBtn.addEventListener("click", () => {
        const newQty = Math.max(0, parseInt(input.value, 10) || 0);
        input.value = String(newQty);
        valueEl.textContent = String(newQty);

        if (newQty <= 5) {
          badgeEl.textContent = newQty === 0 ? "Agotado: 0 uds" : `Stock bajo: ${newQty} uds`;
          badgeEl.className = "badge badge-warning js-stock-badge";
          card.dataset.tags = card.dataset.tags.includes("requisitos") ? "bajo requisitos" : "bajo";
        } else {
          badgeEl.textContent = `Stock saludable: ${newQty} uds`;
          badgeEl.className = "badge badge-secondary js-stock-badge";
          card.dataset.tags = card.dataset.tags.includes("requisitos") ? "ok requisitos" : "ok";
        }

        if (editor) editor.hidden = true;
        if (editBtn) editBtn.setAttribute("aria-expanded", "false");
        announce(`Stock actualizado manualmente a ${newQty} unidades.`);
      });
    }
  });

  const btnSellerCriteria = document.getElementById("btn-seller-criteria");
  const sellerCriteriaPanel = document.getElementById("seller-criteria-panel");
  const sellerGoalSelect = document.getElementById("seller-goal-select");
  const sellerAiInsight = document.getElementById("seller-ai-insight");

  if (btnSellerCriteria && sellerCriteriaPanel) {
    btnSellerCriteria.addEventListener("click", () => {
      const isExpanded = btnSellerCriteria.getAttribute("aria-expanded") === "true";
      btnSellerCriteria.setAttribute("aria-expanded", String(!isExpanded));
      sellerCriteriaPanel.hidden = isExpanded;
    });
  }

  if (sellerGoalSelect && sellerAiInsight) {
    const insights = {
      stock: "<p><strong>Recomendación prioritaria:</strong> Reponer al menos 10 unidades de <em>Café Orgánico de Altura 500g</em> antes del viernes para mantener tu visibilidad en búsquedas rápidas.</p>",
      requisitos: "<p><strong>Requisitos pendientes:</strong> Agrega el peso del paquete en <em>Bolso Tejido Artesanal</em> para activar la etiqueta de envío automático sin cargos sorpresa.</p>",
      margen: "<p><strong>Protección de margen:</strong> Tu precio con envío incluido en <em>Miel Pura Multifloral</em> mantiene un margen neto estimado del 28%.</p>"
    };

    sellerGoalSelect.addEventListener("change", () => {
      sellerAiInsight.innerHTML = insights[sellerGoalSelect.value] || insights.stock;
      announce("Objetivo del Asistente IA de Ventas actualizado.");
    });
  }

  /* ========================================================================
     11. MODAL DE SOPORTE HUMANO (Común en las 3 páginas)
     ======================================================================== */
  const supportModal = document.getElementById("support-modal");
  const closeModalBtn = document.getElementById("btn-close-modal");
  const requestCallBtn = document.getElementById("btn-request-call");
  const supportFeedback = document.getElementById("support-feedback");
  let lastFocusedTrigger = null;

  function openSupportModal(trigger) {
    if (!supportModal) return;
    lastFocusedTrigger = trigger;
    supportModal.hidden = false;
    if (requestCallBtn) requestCallBtn.focus();
  }

  function closeSupportModal() {
    if (!supportModal) return;
    supportModal.hidden = true;
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  }

  document.querySelectorAll(".js-human-support").forEach((btn) => {
    btn.addEventListener("click", () => openSupportModal(btn));
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeSupportModal);
  }

  if (supportModal) {
    supportModal.addEventListener("click", (event) => {
      if (event.target === supportModal) closeSupportModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && supportModal && !supportModal.hidden) {
      closeSupportModal();
    }
  });

  if (requestCallBtn && supportFeedback) {
    requestCallBtn.addEventListener("click", () => {
      requestCallBtn.disabled = true;
      requestCallBtn.textContent = "Llamada solicitada";
      supportFeedback.textContent = "Un asesor humano te llamará en menos de 2 minutos.";
      announce("Solicitud de llamada con soporte humano confirmada.");
    });
  }
});
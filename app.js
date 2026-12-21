/* Toma de datos PRL · PREVIJOB */
(function () {
  "use strict";

  const API_BASE = window.TOMA_DATOS_API || "https://toma-datos-api.onrender.com";
  const SEND_URL = "https://script.google.com/macros/s/AKfycbzo1NYxY9tIFiIuJRXkys_YnQFyjhQeXGoFljnuhf_hwM_qAyM8GTwnFRWCPEX7SJk4JA/exec";
  const SEND_KEY = "previjob-toma-datos-2026";
  const DB_NAME = "previjob-toma-datos-db";
  const DB_STORE = "state";
  const DB_KEY = "current";
  const TEC_KEY = "previjob-td-tecnico";
  const EMAIL_KEY = "previjob-td-email";
  const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

  const RISKS = [
    { code: "010", es: "Caída de personas a distinto nivel", ca: "Caiguda de persones a diferent nivell" },
    { code: "020", es: "Caída de personas al mismo nivel", ca: "Caiguda de persones al mateix nivell" },
    { code: "030", es: "Caída de objetos por desplome o derrumbamiento", ca: "Caiguda d'objectes per ensorrament o esfondrament" },
    { code: "040", es: "Caída de objetos en manipulación", ca: "Caiguda d'objectes en manipulació" },
    { code: "050", es: "Caída de objetos desprendidos", ca: "Caiguda d'objectes despresos" },
    { code: "060", es: "Pisadas sobre objetos", ca: "Trepitjades sobre objectes" },
    { code: "070", es: "Choques contra objetos inmóviles", ca: "Xocs contra objectes immòbils" },
    { code: "080", es: "Choques contra objetos móviles", ca: "Xocs contra objectes mòbils" },
    { code: "090", es: "Golpes/cortes por objetos o herramientas", ca: "Cops/talls per objectes o eines" },
    { code: "100", es: "Proyección de fragmentos o partículas", ca: "Projecció de fragments o partícules" },
    { code: "110", es: "Atrapamiento por o entre objetos", ca: "Atrapament per o entre objectes" },
    { code: "120", es: "Atrapamiento por vuelco de máquinas o vehículos", ca: "Atrapament per bolcada de màquines o vehicles" },
    { code: "130", es: "Sobreesfuerzos", ca: "Sobreesforços" },
    { code: "140", es: "Exposición a temperaturas ambientales extremas", ca: "Exposició a temperatures ambientals extremes" },
    { code: "150", es: "Contactos térmicos", ca: "Contactes tèrmics" },
    { code: "160", es: "Contactos eléctricos", ca: "Contactes elèctrics" },
    { code: "170", es: "Exposición a sustancias nocivas o tóxicas", ca: "Exposició a substàncies nocives o tòxiques" },
    { code: "180", es: "Contactos con sustancias cáusticas y/o corrosivas", ca: "Contactes amb substàncies càustiques i/o corrosives" },
    { code: "190", es: "Exposición a radiaciones", ca: "Exposició a radiacions" },
    { code: "200", es: "Explosiones", ca: "Explosions" },
    { code: "210", es: "Incendios", ca: "Incendis" },
    { code: "220", es: "Accidentes causados por seres vivos", ca: "Accidents causats per éssers vius" },
    { code: "230", es: "Atropellos o golpes con vehículos", ca: "Atropellaments o cops amb vehicles" },
    { code: "240", es: "Accidentes de tráfico", ca: "Accidents de trànsit" },
    { code: "250", es: "Exposición a contaminantes químicos", ca: "Exposició a contaminants químics" },
    { code: "260", es: "Exposición a contaminantes biológicos", ca: "Exposició a contaminants biològics" },
    { code: "270", es: "Ruido", ca: "Soroll" },
    { code: "280", es: "Vibraciones", ca: "Vibracions" },
    { code: "290", es: "Estrés térmico", ca: "Estrès tèrmic" },
    { code: "300", es: "Iluminación inadecuada", ca: "Il·luminació inadequada" },
    { code: "310", es: "Carga física / ergonomía / PVD", ca: "Càrrega física / ergonomia / PVD" }
  ];

  const I18N = {
    es: {
      appTitle: "Toma de datos · Evaluación de riesgos",
      secVisit: "Datos de empresa / visita",
      lblEmpresa: "Empresa",
      lblCentro: "Centro de trabajo",
      lblFecha: "Fecha de visita",
      lblTecnico: "Técnico PRL",
      lblContacto: "Persona de contacto / Acompañante",
      lblObs: "Observaciones generales",
      btnAdd: "Añadir hallazgo",
      barAdd: "Hallazgo",
      barDraftAll: "Redactar pendientes",
      barCopyAll: "Copiar todo",
      barWord: "Exportar Word",
      barSend: "Enviar",
      secMail: "Enviament del Word per correu",
      lblEmailDestino: "Correu electrònic de destinació",
      btnSendMail: "Enviar Word",
      btnSending: "Enviant…",
      mailHint: "Pots indicar fins a 3 correus separats per comes. L'últim correu usat es recorda automàticament.",
      needEmail: "Indica com a mínim un correu electrònic vàlid de destinació",
      badEmail: "Revisa el format dels correus (màxim 3, separats per comes)",
      offlineMailMsg: "Sense cobertura: necessites connexió per enviar per correu. Pots descarregar el Word igualment.",
      mailSentOk: (to) => "Word enviat correctament a " + to,
      mailErr: "No s'ha pogut enviar el correu",
      mailConnErr: "No s'ha pogut connectar amb el servidor de correu. Comprova la connexió i torna-ho a provar.",
      mailProbable: "L'enviament probablement s'ha realitzat, tot i que no s'ha pogut confirmar. Revisa la safata d'entrada.",
      mailSubject: (emp, fec) => "Presa de dades PRL - " + emp + (fec ? " (" + fec + ")" : ""),
      mailBody: (emp, cen, fec) => "Bon dia,\n\nAdjuntem el document Word de presa de dades per a l'avaluació de riscos corresponent a " + emp + (cen ? " (" + cen + ")" : "") + (fec ? ", visita del " + fec : "") + ".\n\nUna salutació,\nPREVIJOB Servei de Prevenció\nwww.previjob.com · 977 22 98 95",
      barSend: "Enviar",
      secMail: "Envío del Word por correo",
      lblEmailDestino: "Correo electrónico de destino",
      btnSendMail: "Enviar Word",
      btnSending: "Enviando…",
      mailHint: "Puedes indicar hasta 3 correos separados por comas. El último correo usado se recuerda automáticamente.",
      needEmail: "Indica al menos un correo electrónico válido de destino",
      badEmail: "Revisa el formato de los correos (máximo 3, separados por comas)",
      offlineMailMsg: "Sin cobertura: necesitas conexión para enviar por correo. Puedes descargar el Word igualmente.",
      mailSentOk: (to) => "Word enviado correctamente a " + to,
      mailErr: "No se pudo enviar el correo",
      mailConnErr: "No se pudo conectar con el servidor de correo. Comprueba la conexión e inténtalo de nuevo.",
      mailProbable: "El envío se ha realizado probablemente, aunque no se ha podido confirmar. Revisa la bandeja de entrada.",
      mailSubject: (emp, fec) => "Toma de datos PRL - " + emp + (fec ? " (" + fec + ")" : ""),
      mailBody: (emp, cen, fec) => "Buenos días,\n\nAdjuntamos el documento Word de toma de datos para evaluación de riesgos correspondiente a " + emp + (cen ? " (" + cen + ")" : "") + (fec ? ", visita del " + fec : "") + ".\n\nUn saludo,\nPREVIJOB Servicio de Prevención\nwww.previjob.com · 977 22 98 95",
      barNew: "Nueva visita",
      online: "En línea",
      offline: "Sin cobertura · Guardado local",
      saved: "Guardado local",
      saving: "Guardando…",
      aiReady: "IA lista",
      aiPendingKey: "IA pendiente de clave API",
      aiOffline: "IA sin conexión",
      aiChecking: "Comprobando IA…",
      pendingCount: (n) => n + " pendiente" + (n === 1 ? "" : "s") + " de redactar",
      apiNotice: "La clave de API de IA todavía no está configurada en Render (servicio toma-datos-api: ANTHROPIC_API_KEY, ANTHROPIC_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY o XAI_API_KEY). Puedes seguir tomando fotos, notas de voz, redactando manualmente, copiando y exportando a Word con normalidad.",
      findingLabel: "Hallazgo",
      deleteFinding: "Eliminar",
      confirmDeleteFinding: "¿Eliminar este hallazgo?",
      tipoLabel: "Tipo de medida",
      preventiva: "Medida preventiva",
      correctora: "Medida correctora",
      quimico: "Producto químico",
      prioridadLabel: "Prioridad (opcional)",
      prioAlta: "Alta",
      prioMedia: "Media",
      prioBaja: "Baja",
      fotoLabel: "Foto(s) del riesgo",
      fotoLabelQuimico: "Foto(s) del envase / etiqueta (frontal y pictogramas)",
      btnCamera: "Hacer foto",
      btnGallery: "Galería",
      voiceLabel: "Nota de voz y descripción",
      btnDictate: "Dictar",
      btnDictating: "Escuchando…",
      btnRecord: "Grabar nota de voz",
      btnRecording: "Detener grabación",
      notesPlaceholder: "Describe lo observado o dicta con el micrófono…",
      notesPlaceholderQuimico: "Opcional: indica cómo y dónde se usa el producto (ej. limpieza de hornos en cocina). Haz foto al frontal y a los pictogramas de la etiqueta.",
      zonaLabel: "Zona / Puesto de trabajo (opcional)",
      zonaPlaceholder: "Ej.: Almacén, Taller, Oficinas, Carga y descarga…",
      riesgoLabel: "Tipo de riesgo INSST / Prevengos (opcional)",
      riesgoNone: "— Seleccionar riesgo —",
      btnDraftOne: "Redactar con IA",
      btnDrafting: "Redactando…",
      aiResultTitle: "Medida redactada (lista para copiar)",
      medidaPlaceholder: "Pulsa «Redactar con IA» o escribe/edita aquí la medida preventiva o correctora…",
      medidaPlaceholderQuimico: "Pulsa «Redactar con IA» para analizar la etiqueta/pictogramas CLP y generar riesgos, EPI, uso seguro, vertidos y primeros auxilios…",
      riesgoSugLabel: "Riesgo sugerido por IA",
      normativaLabel: "Normativa aplicable",
      applyRisk: "Aplicar al desplegable",
      btnCopyOne: "Copiar medida",
      copied: "Copiado al portapapeles",
      nothingToCopy: "No hay texto para copiar todavía",
      needEmpresa: "Introduce el nombre de la empresa antes de exportar a Word",
      needInputForAi: "Añade al menos una foto, una nota de voz o una descripción",
      offlineAiMsg: "Sin cobertura: el hallazgo está guardado en el móvil. Podrás redactarlo con IA cuando recuperes conexión.",
      noPendingAi: "No hay hallazgos pendientes de redactar con IA",
      batchDone: (ok, fail) => fail ? "Redactados " + ok + " hallazgos (" + fail + " con error)" : "Redactados " + ok + " hallazgos con IA",
      confirmNew: "¿Iniciar una nueva visita? Se borrarán los hallazgos y fotos guardados actualmente.",
      newDone: "Nueva visita iniciada",
      wordOk: "Documento Word (.docx) descargado",
      wordErr: "Error al generar el documento Word",
      noSpeech: "Tu navegador no soporta dictado directo; usa «Grabar nota de voz» o escribe el texto.",
      noMic: "No se pudo acceder al micrófono.",
      generalZone: "General / Sin zona especificada",
      docTitle: "TOMA DE DATOS · EVALUACIÓN DE RIESGOS",
      docSummary: (t, c, p, q) => "Total hallazgos: " + t + "  ·  Medidas correctoras: " + c + "  ·  Medidas preventivas: " + p + (q ? "  ·  Productos químicos: " + q : ""),
      docTechNotes: "Notas de campo del técnico:",
      docDrafted: "Medida propuesta:",
      docNorm: "Normativa de referencia:",
      docRisk: "Riesgo:",
      docPrio: "Prioridad:",
      docPhotos: "Evidencia fotográfica:"
    },
    ca: {
      appTitle: "Presa de dades · Avaluació de riscos",
      secVisit: "Dades d'empresa / visita",
      lblEmpresa: "Empresa",
      lblCentro: "Centre de treball",
      lblFecha: "Data de visita",
      lblTecnico: "Tècnic PRL",
      lblContacto: "Persona de contacte / Acompanyant",
      lblObs: "Observacions generals",
      btnAdd: "Afegir troballa",
      barAdd: "Troballa",
      barDraftAll: "Redactar pendents",
      barCopyAll: "Copiar tot",
      barWord: "Exportar Word",
      barNew: "Nova visita",
      online: "En línia",
      offline: "Sense cobertura · Desat local",
      saved: "Desat local",
      saving: "Desant…",
      aiReady: "IA llesta",
      aiPendingKey: "IA pendent de clau API",
      aiOffline: "IA sense connexió",
      aiChecking: "Comprovant IA…",
      pendingCount: (n) => n + " pendent" + (n === 1 ? "" : "s") + " de redactar",
      apiNotice: "La clau d'API d'IA encara no està configurada a Render (servei toma-datos-api: GEMINI_API_KEY, OPENAI_API_KEY o XAI_API_KEY). Pots continuar fent fotos, notes de veu, redactant manualment, copiant i exportant a Word amb normalitat.",
      findingLabel: "Troballa",
      deleteFinding: "Eliminar",
      confirmDeleteFinding: "Vols eliminar aquesta troballa?",
      tipoLabel: "Tipus de mesura",
      preventiva: "Mesura preventiva",
      correctora: "Mesura correctora",
      quimico: "Producte químic",
      prioridadLabel: "Prioritat (opcional)",
      prioAlta: "Alta",
      prioMedia: "Mitjana",
      prioBaja: "Baixa",
      fotoLabel: "Foto(s) del risc",
      fotoLabelQuimico: "Foto(s) de l'envàs / etiqueta (frontal i pictogrames)",
      btnCamera: "Fer foto",
      btnGallery: "Galeria",
      voiceLabel: "Nota de veu i descripció",
      btnDictate: "Dictar",
      btnDictating: "Escoltant…",
      btnRecord: "Gravar nota de veu",
      btnRecording: "Aturar gravació",
      notesPlaceholder: "Descriu el que has observat o dicta amb el micròfon…",
      notesPlaceholderQuimico: "Opcional: indica com i on s'utilitza el producte (p. ex. neteja de forns a cuina). Fes foto al frontal i als pictogrames de l'etiqueta.",
      zonaLabel: "Zona / Lloc de treball (opcional)",
      zonaPlaceholder: "Ex.: Magatzem, Taller, Oficines, Càrrega i descàrrega…",
      riesgoLabel: "Tipus de risc INSST / Prevengos (opcional)",
      riesgoNone: "— Seleccionar risc —",
      btnDraftOne: "Redactar amb IA",
      btnDrafting: "Redactant…",
      aiResultTitle: "Mesura redactada (llesta per copiar)",
      medidaPlaceholder: "Prem «Redactar amb IA» o escriu/edita aquí la mesura preventiva o correctora…",
      medidaPlaceholderQuimico: "Prem «Redactar amb IA» per analitzar l'etiqueta/pictogrames CLP i generar riscos, EPI, ús segur, vessaments i primers auxilis…",
      riesgoSugLabel: "Risc suggerit per la IA",
      normativaLabel: "Normativa aplicable",
      applyRisk: "Aplicar al desplegable",
      btnCopyOne: "Copiar mesura",
      copied: "Copiat al porta-retalls",
      nothingToCopy: "Encara no hi ha text per copiar",
      needEmpresa: "Introdueix el nom de l'empresa abans d'exportar a Word",
      needInputForAi: "Afegeix com a mínim una foto, una nota de veu o una descripció",
      offlineAiMsg: "Sense cobertura: la troballa està desada al mòbil. Podràs redactar-la amb IA quan recuperis connexió.",
      noPendingAi: "No hi ha troballes pendents de redactar amb IA",
      batchDone: (ok, fail) => fail ? "Redactades " + ok + " troballes (" + fail + " amb error)" : "Redactades " + ok + " troballes amb IA",
      confirmNew: "Vols iniciar una nova visita? S'esborraran les troballes i fotos desades actualment.",
      newDone: "Nova visita iniciada",
      wordOk: "Document Word (.docx) descarregat",
      wordErr: "Error en generar el document Word",
      noSpeech: "El teu navegador no admet dictat directe; fes servir «Gravar nota de veu» o escriu el text.",
      noMic: "No s'ha pogut accedir al micròfon.",
      generalZone: "General / Sense zona especificada",
      docTitle: "PRESA DE DADES · AVALUACIÓ DE RISCOS",
      docSummary: (t, c, p, q) => "Total troballes: " + t + "  ·  Mesures correctores: " + c + "  ·  Mesures preventives: " + p + (q ? "  ·  Productes químics: " + q : ""),
      docTechNotes: "Notes de camp del tècnic:",
      docDrafted: "Mesura proposada:",
      docNorm: "Normativa de referència:",
      docRisk: "Risc:",
      docPrio: "Prioritat:",
      docPhotos: "Evidència fotogràfica:"
    }
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  const todayIso = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  };
  const fmtDate = (iso) => (iso ? iso.split("-").reverse().join("/") : "");
  const slugify = (s) =>
    String(s || "empresa")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "empresa";

  function t(key) {
    const dict = I18N[state.lang] || I18N.es;
    const val = dict[key] !== undefined ? dict[key] : (I18N.es[key] !== undefined ? I18N.es[key] : key);
    if (typeof val === "function") {
      return val.apply(null, Array.prototype.slice.call(arguments, 1));
    }
    return val;
  }

  let toastTimer = null;
  function toast(msg, ms) {
    const el = $("toast");
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.display = "none";
    }, ms || 3200);
  }

  function makeEmptyFinding() {
    return {
      id: uid(),
      tipo: "correctora",
      prioridad: "",
      zona: "",
      riesgo: "",
      texto: "",
      fotos: [],
      audioBlob: null,
      audioMime: "",
      medida: "",
      riesgoSugerido: "",
      normativa: "",
      transcripcion: ""
    };
  }

  function makeDefaultState() {
    let savedTec = "";
    let savedEmail = "";
    try {
      savedTec = localStorage.getItem(TEC_KEY) || "";
      savedEmail = localStorage.getItem(EMAIL_KEY) || "";
    } catch (_) {}
    return {
      lang: "es",
      visit: {
        empresa: "",
        centro: "",
        fecha: todayIso(),
        tecnico: savedTec,
        contacto: "",
        observaciones: "",
        emailDestino: savedEmail
      },
      findings: [makeEmptyFinding()]
    };
  }

  let state = makeDefaultState();
  let apiStatus = { checked: false, configured: false, provider: null };
  let noticeDismissed = false;
  const audioUrlMap = new Map();
  let activeSpeech = null;
  let activeSpeechId = null;
  let activeRecorder = null;
  let activeRecorderId = null;
  let activeRecorderStream = null;
  let activeRecorderChunks = [];
  const draftingIds = new Set();

  /* ---------- IndexedDB ---------- */
  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadState() {
    try {
      const db = await openDb();
      const saved = await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readonly");
        const req = tx.objectStore(DB_STORE).get(DB_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (saved && saved.visit && Array.isArray(saved.findings)) {
        state = saved;
        if (!state.findings.length) state.findings = [makeEmptyFinding()];
      }
    } catch (e) {
      console.warn("IndexedDB load error:", e);
    }
  }

  let saveTimer = null;
  function scheduleSave() {
    $("savePill").textContent = t("saving");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 250);
  }

  async function saveNow() {
    try {
      if (state.visit.tecnico) {
        try { localStorage.setItem(TEC_KEY, state.visit.tecnico); } catch (_) {}
      }
      if (state.visit.emailDestino) {
        try { localStorage.setItem(EMAIL_KEY, state.visit.emailDestino); } catch (_) {}
      }
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).put(state, DB_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      $("savePill").textContent = t("saved");
    } catch (e) {
      console.warn("IndexedDB save error:", e);
    }
  }

  /* ---------- Risk helpers ---------- */
  function riskLabel(code, lang) {
    const r = RISKS.find((x) => x.code === code);
    if (!r) return code || "";
    return r.code + " - " + (r[lang || state.lang] || r.es);
  }

  function findRiskCodeFromText(text) {
    const s = String(text || "").trim();
    const m = s.match(/\b(0[1-9]0|[1-2][0-9]0|3[01]0)\b/);
    if (m && RISKS.some((r) => r.code === m[1])) return m[1];
    const low = s.toLowerCase();
    for (const r of RISKS) {
      if (low.includes(r.es.toLowerCase()) || low.includes(r.ca.toLowerCase())) return r.code;
    }
    return "";
  }

  /* ---------- Status / API health ---------- */
  function updateStatusPills() {
    const netEl = $("netPill");
    if (navigator.onLine) {
      netEl.textContent = t("online");
      netEl.className = "pill ok";
    } else {
      netEl.textContent = t("offline");
      netEl.className = "pill offline";
    }

    const aiEl = $("aiPill");
    if (!navigator.onLine) {
      aiEl.textContent = t("aiOffline");
      aiEl.className = "pill offline";
    } else if (!apiStatus.checked) {
      aiEl.textContent = t("aiChecking");
      aiEl.className = "pill info";
    } else if (apiStatus.configured) {
      aiEl.textContent = t("aiReady") + " (" + apiStatus.provider + ")";
      aiEl.className = "pill ok";
    } else {
      aiEl.textContent = t("aiPendingKey");
      aiEl.className = "pill warn";
    }

    const pending = getPendingAiFindings().length;
    const pendEl = $("pendingPill");
    if (pending > 0) {
      pendEl.hidden = false;
      pendEl.textContent = t("pendingCount", pending);
    } else {
      pendEl.hidden = true;
    }

    const noticeEl = $("apiNotice");
    if (apiStatus.checked && !apiStatus.configured && !noticeDismissed) {
      $("apiNoticeText").textContent = t("apiNotice");
      noticeEl.hidden = false;
    } else {
      noticeEl.hidden = true;
    }
  }

  async function checkApiStatus() {
    if (!navigator.onLine) {
      updateStatusPills();
      return;
    }
    try {
      const r = await fetch(API_BASE + "/", { method: "GET" });
      if (r.ok) {
        const data = await r.json();
        apiStatus = { checked: true, configured: Boolean(data.configured), provider: data.provider || null };
      } else {
        apiStatus = { checked: true, configured: false, provider: null };
      }
    } catch (_) {
      apiStatus = { checked: true, configured: false, provider: null };
    }
    updateStatusPills();
  }

  function getPendingAiFindings() {
    return state.findings.filter(
      (f) => !String(f.medida || "").trim() && (String(f.texto || "").trim() || f.fotos.length > 0 || f.audioBlob)
    );
  }

  function updateZonasDatalist() {
    const set = new Set();
    for (const f of state.findings) {
      const z = String(f.zona || "").trim();
      if (z) set.add(z);
    }
    $("zonas-list").innerHTML = Array.from(set).map((z) => '<option value="' + esc(z) + '"></option>').join("");
  }

  /* ---------- Image compression ---------- */
  function compressImage(file, maxSide, quality) {
    const maxS = maxSide || 1280;
    const q = quality || 0.8;
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Error leyendo imagen"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Imagen no válida"));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxS || h > maxS) {
            if (w >= h) {
              h = Math.round((h * maxS) / w);
              w = maxS;
            } else {
              w = Math.round((w * maxS) / h);
              h = maxS;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", q);
          resolve({ id: uid(), dataUrl, width: w, height: h });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => {
        const res = String(r.result || "");
        const idx = res.indexOf(",");
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
  }

  /* ---------- Audio URL cache ---------- */
  function getAudioUrl(finding) {
    if (!finding.audioBlob) return "";
    const cached = audioUrlMap.get(finding.id);
    if (cached && cached.blob === finding.audioBlob) return cached.url;
    if (cached) URL.revokeObjectURL(cached.url);
    const url = URL.createObjectURL(finding.audioBlob);
    audioUrlMap.set(finding.id, { blob: finding.audioBlob, url });
    return url;
  }

  function clearAudioUrl(id) {
    const cached = audioUrlMap.get(id);
    if (cached) {
      URL.revokeObjectURL(cached.url);
      audioUrlMap.delete(id);
    }
  }

  /* ---------- Speech dictation ---------- */
  function toggleDictation(findingId) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast(t("noSpeech"), 4200);
      return;
    }
    if (activeSpeech && activeSpeechId === findingId) {
      try { activeSpeech.stop(); } catch (_) {}
      activeSpeech = null;
      activeSpeechId = null;
      renderFindings();
      return;
    }
    if (activeSpeech) {
      try { activeSpeech.stop(); } catch (_) {}
      activeSpeech = null;
      activeSpeechId = null;
    }
    const rec = new SR();
    rec.lang = state.lang === "ca" ? "ca-ES" : "es-ES";
    rec.continuous = true;
    rec.interimResults = false;
    activeSpeech = rec;
    activeSpeechId = findingId;
    rec.onresult = (ev) => {
      const f = state.findings.find((x) => x.id === findingId);
      if (!f) return;
      let chunk = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) chunk += ev.results[i][0].transcript + " ";
      }
      chunk = chunk.trim();
      if (chunk) {
        f.texto = (f.texto ? f.texto.trim() + " " : "") + chunk;
        const ta = document.querySelector('[data-texto="' + findingId + '"]');
        if (ta) ta.value = f.texto;
        scheduleSave();
        updateStatusPills();
      }
    };
    rec.onerror = () => {
      activeSpeech = null;
      activeSpeechId = null;
      renderFindings();
    };
    rec.onend = () => {
      if (activeSpeech === rec) {
        activeSpeech = null;
        activeSpeechId = null;
        renderFindings();
      }
    };
    try {
      rec.start();
      renderFindings();
    } catch (_) {
      activeSpeech = null;
      activeSpeechId = null;
      toast(t("noMic"));
    }
  }

  /* ---------- MediaRecorder voice note ---------- */
  async function toggleRecording(findingId) {
    if (activeRecorder && activeRecorderId === findingId) {
      try { activeRecorder.stop(); } catch (_) {}
      return;
    }
    if (activeRecorder) {
      try { activeRecorder.stop(); } catch (_) {}
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      toast(t("noMic"));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeCandidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      activeRecorder = recorder;
      activeRecorderId = findingId;
      activeRecorderStream = stream;
      activeRecorderChunks = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) activeRecorderChunks.push(ev.data);
      };
      recorder.onstop = () => {
        const cleanMime = (recorder.mimeType || mimeType || "audio/webm").split(";")[0];
        const blob = new Blob(activeRecorderChunks, { type: cleanMime });
        const f = state.findings.find((x) => x.id === findingId);
        if (f && blob.size > 0) {
          clearAudioUrl(findingId);
          f.audioBlob = blob;
          f.audioMime = cleanMime;
          scheduleSave();
        }
        if (activeRecorderStream) {
          activeRecorderStream.getTracks().forEach((tr) => tr.stop());
        }
        activeRecorder = null;
        activeRecorderId = null;
        activeRecorderStream = null;
        activeRecorderChunks = [];
        renderFindings();
        updateStatusPills();
      };
      recorder.start();
      renderFindings();
    } catch (_) {
      toast(t("noMic"));
    }
  }

  /* ---------- AI Drafting ---------- */
  async function draftFindingWithAi(findingId, silent) {
    const f = state.findings.find((x) => x.id === findingId);
    if (!f) return false;
    if (!String(f.texto || "").trim() && f.fotos.length === 0 && !f.audioBlob) {
      if (!silent) toast(t("needInputForAi"));
      return false;
    }
    if (!navigator.onLine) {
      if (!silent) toast(t("offlineAiMsg"), 4500);
      return false;
    }

    draftingIds.add(findingId);
    renderFindings();

    try {
      let audioPayload = null;
      if (f.audioBlob) {
        const b64 = await blobToBase64(f.audioBlob);
        audioPayload = { data: b64, mimeType: f.audioMime || f.audioBlob.type || "audio/webm" };
      }
      const payload = {
        tipo: f.tipo,
        idioma: state.lang,
        texto: f.texto || "",
        zona: f.zona || "",
        riesgo: f.riesgo ? riskLabel(f.riesgo) : "",
        prioridad: f.tipo === "correctora" ? f.prioridad : "",
        empresa: state.visit.empresa || "",
        fotos: f.fotos.slice(0, 4).map((p) => p.dataUrl),
        audio: audioPayload
      };

      const r = await fetch(API_BASE + "/api/redactar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (r.status === 503 && data.configured === false) {
          apiStatus = { checked: true, configured: false, provider: null };
          noticeDismissed = false;
          updateStatusPills();
        }
        throw new Error(data.error || ("HTTP " + r.status));
      }

      if (data.medida) f.medida = data.medida;
      if (data.riesgo_sugerido) f.riesgoSugerido = data.riesgo_sugerido;
      if (data.normativa) f.normativa = data.normativa;
      if (data.transcripcion) {
        f.transcripcion = data.transcripcion;
        if (!String(f.texto || "").trim()) {
          f.texto = data.transcripcion;
        }
      }
      if (!f.riesgo && f.riesgoSugerido) {
        const matched = findRiskCodeFromText(f.riesgoSugerido);
        if (matched) f.riesgo = matched;
      }

      apiStatus = { checked: true, configured: true, provider: data.provider || apiStatus.provider };
      scheduleSave();
      updateStatusPills();
      return true;
    } catch (e) {
      if (!silent) toast(e.message || "Error IA", 4500);
      return false;
    } finally {
      draftingIds.delete(findingId);
      renderFindings();
    }
  }

  async function draftAllPending() {
    if (!navigator.onLine) {
      toast(t("offlineAiMsg"), 4500);
      return;
    }
    const list = getPendingAiFindings();
    if (!list.length) {
      toast(t("noPendingAi"));
      return;
    }
    let ok = 0;
    let fail = 0;
    for (const f of list) {
      const success = await draftFindingWithAi(f.id, true);
      if (success) ok++;
      else fail++;
      if (!apiStatus.configured && apiStatus.checked) break;
    }
    toast(t("batchDone", ok, fail), 4000);
  }

  /* ---------- Copy helpers ---------- */
  async function copyText(text) {
    const clean = String(text || "").trim();
    if (!clean) {
      toast(t("nothingToCopy"));
      return;
    }
    try {
      await navigator.clipboard.writeText(clean);
      toast(t("copied"));
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = clean;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      toast(t("copied"));
    }
  }

  function groupFindingsByZone() {
    const groups = new Map();
    state.findings.forEach((f, idx) => {
      const key = String(f.zona || "").trim() || t("generalZone");
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ finding: f, num: idx + 1 });
    });
    return groups;
  }

  function prioLabel(p) {
    if (p === "alta") return t("prioAlta");
    if (p === "media") return t("prioMedia");
    if (p === "baja") return t("prioBaja");
    return "";
  }

  function formatAllForCopy() {
    const lines = [];
    if (state.visit.empresa) {
      lines.push(state.visit.empresa + (state.visit.centro ? " · " + state.visit.centro : "") + (state.visit.fecha ? " (" + fmtDate(state.visit.fecha) + ")" : ""));
      lines.push("");
    }
    const groups = groupFindingsByZone();
    for (const [zone, items] of groups.entries()) {
      lines.push("=== " + zone.toUpperCase() + " ===");
      for (const item of items) {
        const f = item.finding;
        const num = item.num;
        const typeStr = f.tipo === "correctora" ? t("correctora") : f.tipo === "quimico" ? t("quimico") : t("preventiva");
        const prioStr = f.tipo === "correctora" && f.prioridad ? " · " + t("docPrio") + " " + prioLabel(f.prioridad) : "";
        const riskStr = f.riesgo ? " · " + riskLabel(f.riesgo) : (f.riesgoSugerido ? " · " + f.riesgoSugerido : "");
        lines.push(num + ". [" + typeStr + prioStr + "]" + riskStr);
        const body = String(f.medida || "").trim() || String(f.texto || "").trim();
        if (body) lines.push(body);
        if (f.normativa) lines.push(t("docNorm") + " " + f.normativa);
        lines.push("");
      }
    }
    return lines.join("\n").trim();
  }

  /* ---------- Word (.docx) Export ---------- */
  function syncDomToState() {
    const mailEl = $("email_destino");
    if (mailEl) state.visit.emailDestino = mailEl.value;
    ["empresa", "centro", "fecha", "tecnico", "contacto", "observaciones"].forEach((field) => {
      const el = $(field);
      if (el) state.visit[field] = el.value;
    });
    const listEl = $("findingsList");
    if (!listEl) return;
    for (const f of state.findings) {
      const taTexto = listEl.querySelector('[data-texto="' + f.id + '"]');
      if (taTexto) f.texto = taTexto.value;
      const inZona = listEl.querySelector('[data-zona="' + f.id + '"]');
      if (inZona) f.zona = inZona.value;
      const selRiesgo = listEl.querySelector('[data-riesgo="' + f.id + '"]');
      if (selRiesgo) f.riesgo = selRiesgo.value;
      const taMedida = listEl.querySelector('[data-medida="' + f.id + '"]');
      if (taMedida) f.medida = taMedida.value;
      const inRSug = listEl.querySelector('[data-riesgo-sug="' + f.id + '"]');
      if (inRSug) f.riesgoSugerido = inRSug.value;
      const inNorm = listEl.querySelector('[data-normativa="' + f.id + '"]');
      if (inNorm) f.normativa = inNorm.value;
    }
  }

  function dataUrlToImageInfo(dataUrl) {
    const str = String(dataUrl || "");
    const commaIdx = str.indexOf(",");
    const header = commaIdx >= 0 ? str.slice(0, commaIdx).toLowerCase() : "";
    const base64 = (commaIdx >= 0 ? str.slice(commaIdx + 1) : str).replace(/\s+/g, "");
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    let type = "jpg";
    if (header.includes("image/png")) type = "png";
    else if (header.includes("image/gif")) type = "gif";
    else if (header.includes("image/bmp")) type = "bmp";
    return { bytes, type };
  }

  async function loadLogoBytes() {
    try {
      const r = await fetch("/logo-previjob.png");
      if (!r.ok) return null;
      const buf = await r.arrayBuffer();
      return new Uint8Array(buf);
    } catch (_) {
      return null;
    }
  }

  async function buildWordDocument() {
    syncDomToState();
    saveNow();

    const empInput = $("empresa");
    if (!String(state.visit.empresa || "").trim()) {
      empInput.classList.add("invalid");
      empInput.focus();
      toast(t("needEmpresa"));
      return null;
    }
    empInput.classList.remove("invalid");

    if (!window.docx) {
      toast(t("wordErr"));
      return null;
    }

    {
      const {
        Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
        WidthType, AlignmentType, BorderStyle, ShadingType, ImageRun,
        Header, Footer, PageNumber
      } = window.docx;

      const logoBytes = await loadLogoBytes();
      const total = state.findings.length;
      const corrCount = state.findings.filter((f) => f.tipo === "correctora").length;
      const quimCount = state.findings.filter((f) => f.tipo === "quimico").length;
      const prevCount = total - corrCount - quimCount;

      // A4 width = 11906 twips; margins = 900 left + 900 right => content width = 10106 twips
      const COL_KEY = 3000;
      const COL_VAL = 7106;
      const thinBorder = { style: BorderStyle.SINGLE, size: 4, color: "D1D5DB" };
      const cellBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

      const headerChildren = [];
      if (logoBytes && logoBytes.length > 100) {
        headerChildren.push(
          new Paragraph({
            children: [
              new ImageRun({
                type: "png",
                data: logoBytes,
                transformation: { width: 140, height: 42 }
              })
            ],
            spacing: { after: 80 }
          })
        );
      }

      const metaRows = [
        [t("lblEmpresa"), state.visit.empresa || "—"],
        [t("lblCentro"), state.visit.centro || "—"],
        [t("lblFecha"), fmtDate(state.visit.fecha) || "—"],
        [t("lblTecnico"), state.visit.tecnico || "—"],
        [t("lblContacto"), state.visit.contacto || "—"]
      ];
      if (String(state.visit.observaciones || "").trim()) {
        metaRows.push([t("lblObs"), state.visit.observaciones.trim()]);
      }

      const metaTable = new Table({
        width: { size: COL_KEY + COL_VAL, type: WidthType.DXA },
        columnWidths: [COL_KEY, COL_VAL],
        rows: metaRows.map((pair) =>
          new TableRow({
            children: [
              new TableCell({
                width: { size: COL_KEY, type: WidthType.DXA },
                shading: { type: ShadingType.CLEAR, fill: "F3F4F6" },
                borders: cellBorders,
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: pair[0], bold: true, size: 20, font: "Calibri", color: "1A1D23" })] })]
              }),
              new TableCell({
                width: { size: COL_VAL, type: WidthType.DXA },
                borders: cellBorders,
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                children: [new Paragraph({ children: [new TextRun({ text: pair[1], size: 20, font: "Calibri", color: "1A1D23" })] })]
              })
            ]
          })
        )
      });

      const docChildren = [
        new Paragraph({
          shading: { type: ShadingType.CLEAR, fill: "0D0D0D" },
          border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: "7AC143" } },
          spacing: { before: 0, after: 180 },
          children: [new TextRun({ text: "  " + t("docTitle"), bold: true, color: "FFFFFF", size: 28, font: "Calibri" })]
        }),
        metaTable,
        new Paragraph({
          spacing: { before: 160, after: 180 },
          children: [new TextRun({ text: t("docSummary", total, corrCount, prevCount, quimCount), bold: true, size: 20, color: "3D4450", font: "Calibri" })]
        })
      ];

      const groups = groupFindingsByZone();
      for (const [zone, items] of groups.entries()) {
        docChildren.push(
          new Paragraph({
            shading: { type: ShadingType.CLEAR, fill: "EAF7FB" },
            border: { left: { style: BorderStyle.SINGLE, size: 24, color: "4BA3C7" } },
            spacing: { before: 240, after: 140 },
            children: [new TextRun({ text: "  " + zone.toUpperCase(), bold: true, size: 24, color: "144D63", font: "Calibri" })]
          })
        );

        for (const item of items) {
          const f = item.finding;
          const num = item.num;
          const isCorr = f.tipo === "correctora";
          const isQuim = f.tipo === "quimico";
          const typeLabel = isCorr ? t("correctora").toUpperCase() : isQuim ? t("quimico").toUpperCase() : t("preventiva").toUpperCase();
          const accentHex = isCorr ? "DC2626" : isQuim ? "7C3AED" : "7AC143";
          const headerBg = isCorr ? "FEF2F2" : isQuim ? "F3E8FF" : "EEF8E6";
          const headerFg = isCorr ? "991B1B" : isQuim ? "4C1D95" : "1F4B09";

          const headerRuns = [
            new TextRun({ text: "  #" + num + " · " + typeLabel, bold: true, size: 22, color: headerFg, font: "Calibri" })
          ];
          if (isCorr && f.prioridad) {
            headerRuns.push(new TextRun({ text: "   |   " + t("docPrio") + " " + prioLabel(f.prioridad).toUpperCase(), bold: true, size: 20, color: "92400E", font: "Calibri" }));
          }

          // Render finding banner and content directly as body paragraphs (never collapses in Word Mobile / iOS QuickLook)
          docChildren.push(
            new Paragraph({
              shading: { type: ShadingType.CLEAR, fill: headerBg },
              border: {
                left: { style: BorderStyle.SINGLE, size: 24, color: accentHex },
                bottom: { style: BorderStyle.SINGLE, size: 8, color: accentHex }
              },
              spacing: { before: 160, after: 100 },
              keepNext: true,
              children: headerRuns
            })
          );

          const riskText = f.riesgo ? riskLabel(f.riesgo) : f.riesgoSugerido;
          if (riskText) {
            docChildren.push(
              new Paragraph({
                indent: { left: 140 },
                spacing: { before: 40, after: 80 },
                children: [
                  new TextRun({ text: t("docRisk") + " ", bold: true, size: 20, color: "3D4450", font: "Calibri" }),
                  new TextRun({ text: riskText, size: 20, color: "1A1D23", font: "Calibri" })
                ]
              })
            );
          }

          const draftedText = String(f.medida || "").trim();
          const techNotes = String(f.texto || "").trim();
          const mainMeasure = draftedText || techNotes;
          if (mainMeasure) {
            docChildren.push(
              new Paragraph({
                indent: { left: 140 },
                spacing: { before: 40, after: 50 },
                keepNext: true,
                children: [new TextRun({ text: t("docDrafted"), bold: true, size: 20, color: isQuim ? "4C1D95" : "144D63", font: "Calibri" })]
              })
            );
            const mLines = mainMeasure.split(/\r?\n/);
            for (let li = 0; li < mLines.length; li++) {
              const line = mLines[li].trim();
              if (!line) continue;
              const isHeading = isQuim && /^[A-ZÁÉÍÓÚÀÈÌÒÙÏÜÑÇ0-9 ,()/·-]+:$/.test(line);
              docChildren.push(
                new Paragraph({
                  indent: { left: 140 },
                  spacing: { before: isHeading ? 100 : 0, after: isHeading ? 30 : 70 },
                  keepNext: isHeading,
                  children: [
                    new TextRun({
                      text: line,
                      bold: isHeading,
                      size: isHeading ? 20 : 21,
                      color: isHeading ? "4C1D95" : "1A1D23",
                      font: "Calibri"
                    })
                  ]
                })
              );
            }
          }

          if (String(f.normativa || "").trim()) {
            docChildren.push(
              new Paragraph({
                indent: { left: 140 },
                spacing: { before: 20, after: 80 },
                children: [
                  new TextRun({ text: t("docNorm") + " ", bold: true, size: 19, color: "3D4450", font: "Calibri" }),
                  new TextRun({ text: f.normativa.trim(), italics: true, size: 19, color: "3D4450", font: "Calibri" })
                ]
              })
            );
          }

          if (techNotes && draftedText && techNotes !== draftedText) {
            docChildren.push(
              new Paragraph({
                indent: { left: 140 },
                spacing: { before: 20, after: 80 },
                children: [
                  new TextRun({ text: t("docTechNotes") + " ", bold: true, size: 18, color: "6B7280", font: "Calibri" }),
                  new TextRun({ text: techNotes, size: 18, color: "6B7280", font: "Calibri" })
                ]
              })
            );
          }

          if (f.fotos && f.fotos.length > 0) {
            docChildren.push(
              new Paragraph({
                indent: { left: 140 },
                spacing: { before: 60, after: 60 },
                keepNext: true,
                children: [new TextRun({ text: t("docPhotos"), bold: true, size: 19, color: "3D4450", font: "Calibri" })]
              })
            );
            for (const ph of f.fotos) {
              try {
                const info = dataUrlToImageInfo(ph.dataUrl);
                if (!info.bytes || info.bytes.length < 50) continue;
                const maxW = 440;
                const maxH = 320;
                let w = ph.width || 440;
                let h = ph.height || 320;
                const scale = Math.min(maxW / w, maxH / h, 1);
                w = Math.max(80, Math.round(w * scale));
                h = Math.max(60, Math.round(h * scale));
                docChildren.push(
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 40, after: 120 },
                    children: [
                      new ImageRun({
                        type: info.type,
                        data: info.bytes,
                        transformation: { width: w, height: h }
                      })
                    ]
                  })
                );
              } catch (imgErr) {
                console.error("Error incrustando foto en Word:", imgErr);
              }
            }
          }

          // Subtle bottom divider between findings
          docChildren.push(
            new Paragraph({
              border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "E5E7EB" } },
              spacing: { before: 40, after: 160 },
              children: []
            })
          );
        }
      }

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                size: { width: 11906, height: 16838 },
                margin: { top: 900, right: 900, bottom: 900, left: 900 }
              }
            },
            headers: { default: new Header({ children: headerChildren }) },
            footers: {
              default: new Footer({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({ text: "PREVIJOB, S.L. · www.previjob.com · 977 22 98 95  ·  ", size: 17, color: "6B7280", font: "Calibri" }),
                      new TextRun({ children: [PageNumber.CURRENT], size: 17, color: "6B7280", font: "Calibri" })
                    ]
                  })
                ]
              })
            },
            children: docChildren
          }
        ]
      });

      const blob = await Packer.toBlob(doc);
      const datePrefix = state.visit.fecha
        ? state.visit.fecha.slice(2, 4) + state.visit.fecha.slice(5, 7) + state.visit.fecha.slice(8, 10)
        : "sin-fecha";
      const filename = datePrefix + "_toma-datos-" + slugify(state.visit.empresa) + ".docx";

      return { blob, filename };
    }
  }

  async function exportWord() {
    const btn = $("barWord");
    btn.disabled = true;
    try {
      const built = await buildWordDocument();
      if (!built) return;
      const url = URL.createObjectURL(built.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = built.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast(t("wordOk"));
    } catch (e) {
      console.error("Word export error:", e);
      toast(t("wordErr") + (e && e.message ? ": " + e.message : ""), 4500);
    } finally {
      btn.disabled = false;
    }
  }

  async function sendWordByEmail() {
    syncDomToState();
    const mailEl = $("email_destino");
    const raw = String(state.visit.emailDestino || "").trim();
    if (!raw) {
      if (mailEl) {
        mailEl.classList.add("invalid");
        mailEl.scrollIntoView({ behavior: "smooth", block: "center" });
        mailEl.focus();
      }
      toast(t("needEmail"), 4000);
      return;
    }
    const recipients = raw.split(/[,;]+/).map((x) => x.trim()).filter(Boolean);
    if (!recipients.length || recipients.length > 3 || !recipients.every((x) => EMAIL_RE.test(x))) {
      if (mailEl) {
        mailEl.classList.add("invalid");
        mailEl.scrollIntoView({ behavior: "smooth", block: "center" });
        mailEl.focus();
      }
      toast(t("badEmail"), 4200);
      return;
    }
    if (mailEl) mailEl.classList.remove("invalid");

    if (!navigator.onLine) {
      toast(t("offlineMailMsg"), 4500);
      return;
    }

    const btn1 = $("btnSendMail");
    const btn2 = $("barSend");
    if (btn1) btn1.disabled = true;
    if (btn2) btn2.disabled = true;
    const orig1 = btn1 ? btn1.innerHTML : "";
    const orig2 = btn2 ? btn2.innerHTML : "";
    if (btn1) btn1.textContent = "⏳ " + t("btnSending");
    if (btn2) btn2.textContent = "⏳ " + t("btnSending");

    try {
      const built = await buildWordDocument();
      if (!built) return;
      const docxBase64 = await blobToBase64(built.blob);
      const fec = fmtDate(state.visit.fecha);
      const subject = t("mailSubject", state.visit.empresa.trim(), fec);
      const text = t("mailBody", state.visit.empresa.trim(), (state.visit.centro || "").trim(), fec);

      let r;
      try {
        r = await fetch(SEND_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            clave: SEND_KEY,
            to: recipients,
            docxBase64,
            filename: built.filename,
            subject,
            text
          })
        });
      } catch (_) {
        throw new Error(t("mailConnErr"));
      }
      let data = null;
      try {
        data = JSON.parse(await r.text());
      } catch (_) {}
      if (data && data.ok) {
        toast(t("mailSentOk", recipients.join(", ")), 5500);
      } else if (data && data.error) {
        throw new Error(data.error);
      } else {
        toast(t("mailProbable"), 6500);
      }
    } catch (e) {
      console.error("Send email error:", e);
      toast(t("mailErr") + (e && e.message ? ": " + e.message : ""), 5500);
    } finally {
      if (btn1) { btn1.disabled = false; btn1.innerHTML = orig1; }
      if (btn2) { btn2.disabled = false; btn2.innerHTML = orig2; }
    }
  }

  /* ---------- Render UI ---------- */
  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $("langEs").classList.toggle("active", state.lang === "es");
    $("langCa").classList.toggle("active", state.lang === "ca");
    $("savePill").textContent = t("saved");
    updateStatusPills();
  }

  function syncVisitInputs() {
    $("empresa").value = state.visit.empresa || "";
    $("centro").value = state.visit.centro || "";
    $("fecha").value = state.visit.fecha || "";
    $("tecnico").value = state.visit.tecnico || "";
    $("contacto").value = state.visit.contacto || "";
    $("observaciones").value = state.visit.observaciones || "";
    let defEmail = state.visit.emailDestino || "";
    if (!defEmail) { try { defEmail = localStorage.getItem(EMAIL_KEY) || ""; } catch (_) {} }
    state.visit.emailDestino = defEmail;
    if ($("email_destino")) $("email_destino").value = defEmail;
  }

  function renderFindings() {
    const container = $("findingsList");
    const riskOptionsHtml = (selected) => {
      let out = '<option value="">' + esc(t("riesgoNone")) + "</option>";
      for (const r of RISKS) {
        const lbl = r.code + " - " + (r[state.lang] || r.es);
        out += '<option value="' + r.code + '"' + (selected === r.code ? " selected" : "") + ">" + esc(lbl) + "</option>";
      }
      return out;
    };

    container.innerHTML = state.findings
      .map((f, idx) => {
        const isCorr = f.tipo === "correctora";
        const isQuim = f.tipo === "quimico";
        const isPrev = !isCorr && !isQuim;
        const isDictating = activeSpeechId === f.id;
        const isRecording = activeRecorderId === f.id;
        const isDrafting = draftingIds.has(f.id);
        const audioUrl = getAudioUrl(f);

        const photosHtml = f.fotos.length
          ? '<div class="photos">' + f.fotos.map((ph) =>
              '<div class="ph"><img src="' + ph.dataUrl + '" data-preview="' + ph.dataUrl + '" alt="Foto riesgo" />' +
              '<button type="button" data-del-photo="' + f.id + "|" + ph.id + '" aria-label="Eliminar foto">×</button></div>'
            ).join("") + "</div>"
          : "";

        const audioHtml = audioUrl
          ? '<div class="audio-box"><audio controls src="' + audioUrl + '"></audio><button type="button" class="sm danger" data-del-audio="' + f.id + '">🗑️</button></div>'
          : "";

        const prioHtml = isCorr
          ? '<div><label class="f">' + esc(t("prioridadLabel")) + '</label><div class="seg three" style="margin-top:.25rem">' +
            '<button type="button" class="' + (f.prioridad === "alta" ? "active-prio" : "") + '" data-prio="' + f.id + '|alta">' + esc(t("prioAlta")) + "</button>" +
            '<button type="button" class="' + (f.prioridad === "media" ? "active-prio" : "") + '" data-prio="' + f.id + '|media">' + esc(t("prioMedia")) + "</button>" +
            '<button type="button" class="' + (f.prioridad === "baja" ? "active-prio" : "") + '" data-prio="' + f.id + '|baja">' + esc(t("prioBaja")) + "</button>" +
            "</div></div>"
          : "";

        const applyCode = !f.riesgo && f.riesgoSugerido ? findRiskCodeFromText(f.riesgoSugerido) : "";
        const metaHtml = (f.riesgoSugerido || f.normativa)
          ? '<div class="ai-meta"><label class="f">' + esc(t("riesgoSugLabel")) +
            (applyCode ? ' <button type="button" class="hint-apply" data-apply-risk="' + f.id + "|" + applyCode + '">(' + esc(t("applyRisk")) + ")</button>" : "") +
            '<input type="text" data-riesgo-sug="' + f.id + '" value="' + esc(f.riesgoSugerido) + '" /></label>' +
            '<label class="f">' + esc(t("normativaLabel")) + '<input type="text" data-normativa="' + f.id + '" value="' + esc(f.normativa) + '" /></label></div>'
          : "";

        const cardCls = isCorr ? "is-correctora" : isQuim ? "is-quimico" : "";
        const badgeCls = isCorr ? "corr" : isQuim ? "quim" : "prev";
        const badgeTxt = isCorr ? t("correctora") : isQuim ? t("quimico") : t("preventiva");
        const isTall = isQuim || String(f.medida || "").split("\n").length > 4;
        return '<article class="finding-card ' + cardCls + '" data-card="' + f.id + '">' +
          '<div class="finding-hd"><div class="finding-title"><span>' + esc(t("findingLabel")) + " #" + (idx + 1) + "</span>" +
          '<span class="badge ' + badgeCls + '">' + esc(badgeTxt) + "</span>" +
          (isCorr && f.prioridad ? '<span class="badge prio">' + esc(prioLabel(f.prioridad)) + "</span>" : "") +
          "</div>" +
          (state.findings.length > 1 ? '<button type="button" data-del-finding="' + f.id + '">✕ ' + esc(t("deleteFinding")) + "</button>" : "") +
          "</div>" +
          '<div class="finding-body">' +
          '<div><label class="f">' + esc(isQuim ? t("fotoLabelQuimico") : t("fotoLabel")) + '</label><div class="photo-actions" style="margin-top:.25rem">' +
          '<button type="button" data-cam="' + f.id + '">📷 ' + esc(t("btnCamera")) + "</button>" +
          '<button type="button" data-gal="' + f.id + '">🖼️ ' + esc(t("btnGallery")) + "</button>" +
          '<input type="file" accept="image/*" capture="environment" data-cam-input="' + f.id + '" hidden />' +
          '<input type="file" accept="image/*" multiple data-gal-input="' + f.id + '" hidden />' +
          "</div>" + photosHtml + "</div>" +
          '<div><label class="f">' + esc(t("tipoLabel")) + '</label><div class="seg three three-tipo" style="margin-top:.25rem">' +
          '<button type="button" class="' + (isPrev ? "active-prev" : "") + '" data-tipo="' + f.id + '|preventiva">✓ ' + esc(t("preventiva")) + "</button>" +
          '<button type="button" class="' + (isCorr ? "active-corr" : "") + '" data-tipo="' + f.id + '|correctora">⚠ ' + esc(t("correctora")) + "</button>" +
          '<button type="button" class="' + (isQuim ? "active-quim" : "") + '" data-tipo="' + f.id + '|quimico">🧪 ' + esc(t("quimico")) + "</button>" +
          "</div></div>" +
          prioHtml +
          '<div><label class="f">' + esc(t("voiceLabel")) + '</label><div class="voice-row" style="margin-top:.25rem">' +
          '<button type="button" class="mic ' + (isDictating ? "on" : "") + '" data-dictate="' + f.id + '">🎤 ' + esc(isDictating ? t("btnDictating") : t("btnDictate")) + "</button>" +
          '<button type="button" class="rec ' + (isRecording ? "on" : "") + '" data-record="' + f.id + '">' + (isRecording ? "⏹ " : "🔴 ") + esc(isRecording ? t("btnRecording") : t("btnRecord")) + "</button>" +
          "</div>" + audioHtml +
          '<textarea data-texto="' + f.id + '" placeholder="' + esc(isQuim ? t("notesPlaceholderQuimico") : t("notesPlaceholder")) + '">' + esc(f.texto) + "</textarea></div>" +
          '<div class="grid"><label class="f">' + esc(t("zonaLabel")) + '<input type="text" list="zonas-list" data-zona="' + f.id + '" value="' + esc(f.zona) + '" placeholder="' + esc(t("zonaPlaceholder")) + '" /></label>' +
          '<label class="f">' + esc(t("riesgoLabel")) + '<select data-riesgo="' + f.id + '">' + riskOptionsHtml(f.riesgo) + "</select></label></div>" +
          '<div class="ai-box"><div class="ai-box-hd"><strong>' + esc(t("aiResultTitle")) + '</strong><div style="display:flex;gap:.4rem;flex-wrap:wrap">' +
          '<button type="button" class="sm ai-btn" data-draft="' + f.id + '"' + (isDrafting ? " disabled" : "") + ">✨ " + esc(isDrafting ? t("btnDrafting") : t("btnDraftOne")) + "</button>" +
          '<button type="button" class="sm copy-btn" data-copy="' + f.id + '">📋 ' + esc(t("btnCopyOne")) + "</button>" +
          "</div></div>" +
          '<textarea class="' + (isTall ? "tall" : "") + '" data-medida="' + f.id + '" placeholder="' + esc(isQuim ? t("medidaPlaceholderQuimico") : t("medidaPlaceholder")) + '">' + esc(f.medida) + "</textarea>" +
          metaHtml + "</div></div></article>";
      })
      .join("");

    updateZonasDatalist();
    updateStatusPills();
  }

  /* ---------- Event Delegation ---------- */
  function bindEvents() {
    $("langEs").onclick = () => {
      state.lang = "es";
      applyStaticI18n();
      renderFindings();
      scheduleSave();
    };
    $("langCa").onclick = () => {
      state.lang = "ca";
      applyStaticI18n();
      renderFindings();
      scheduleSave();
    };
    $("dismissNotice").onclick = () => {
      noticeDismissed = true;
      updateStatusPills();
    };

    ["empresa", "centro", "fecha", "tecnico", "contacto", "observaciones"].forEach((field) => {
      $(field).addEventListener("input", (e) => {
        state.visit[field] = e.target.value;
        if (field === "empresa") e.target.classList.remove("invalid");
        scheduleSave();
      });
    });

    const addNewFinding = () => {
      const lastZone = state.findings.length ? state.findings[state.findings.length - 1].zona : "";
      const nf = makeEmptyFinding();
      nf.zona = lastZone || "";
      state.findings.push(nf);
      renderFindings();
      scheduleSave();
      const el = document.querySelector('[data-card="' + nf.id + '"]');
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    $("btnAddFinding").onclick = addNewFinding;
    $("barAdd").onclick = addNewFinding;
    $("barDraftAll").onclick = draftAllPending;
    $("barCopyAll").onclick = () => copyText(formatAllForCopy());
    $("barWord").onclick = exportWord;
    if ($("barSend")) $("barSend").onclick = sendWordByEmail;
    if ($("btnSendMail")) $("btnSendMail").onclick = sendWordByEmail;
    if ($("email_destino")) {
      $("email_destino").addEventListener("input", (e) => {
        state.visit.emailDestino = e.target.value;
        e.target.classList.remove("invalid");
        scheduleSave();
      });
    }
    $("barNew").onclick = async () => {
      if (!confirm(t("confirmNew"))) return;
      for (const id of audioUrlMap.keys()) clearAudioUrl(id);
      const lang = state.lang;
      state = makeDefaultState();
      state.lang = lang;
      syncVisitInputs();
      renderFindings();
      await saveNow();
      toast(t("newDone"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const listEl = $("findingsList");

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button, img");
      if (!btn) return;

      if (btn.dataset.preview) {
        $("lightboxImg").src = btn.dataset.preview;
        $("lightbox").hidden = false;
        return;
      }
      if (btn.dataset.cam) {
        const inp = listEl.querySelector('[data-cam-input="' + btn.dataset.cam + '"]');
        if (inp) inp.click();
        return;
      }
      if (btn.dataset.gal) {
        const inp = listEl.querySelector('[data-gal-input="' + btn.dataset.gal + '"]');
        if (inp) inp.click();
        return;
      }
      if (btn.dataset.delPhoto) {
        const parts = btn.dataset.delPhoto.split("|");
        const f = state.findings.find((x) => x.id === parts[0]);
        if (f) {
          f.fotos = f.fotos.filter((p) => p.id !== parts[1]);
          renderFindings();
          scheduleSave();
        }
        return;
      }
      if (btn.dataset.delAudio) {
        const f = state.findings.find((x) => x.id === btn.dataset.delAudio);
        if (f) {
          clearAudioUrl(f.id);
          f.audioBlob = null;
          f.audioMime = "";
          renderFindings();
          scheduleSave();
        }
        return;
      }
      if (btn.dataset.delFinding) {
        if (!confirm(t("confirmDeleteFinding"))) return;
        clearAudioUrl(btn.dataset.delFinding);
        state.findings = state.findings.filter((x) => x.id !== btn.dataset.delFinding);
        if (!state.findings.length) state.findings.push(makeEmptyFinding());
        renderFindings();
        scheduleSave();
        return;
      }
      if (btn.dataset.tipo) {
        const parts = btn.dataset.tipo.split("|");
        const f = state.findings.find((x) => x.id === parts[0]);
        if (f) {
          f.tipo = parts[1];
          if (parts[1] !== "correctora") f.prioridad = "";
          renderFindings();
          scheduleSave();
        }
        return;
      }
      if (btn.dataset.prio) {
        const parts = btn.dataset.prio.split("|");
        const f = state.findings.find((x) => x.id === parts[0]);
        if (f) {
          f.prioridad = f.prioridad === parts[1] ? "" : parts[1];
          renderFindings();
          scheduleSave();
        }
        return;
      }
      if (btn.dataset.dictate) {
        toggleDictation(btn.dataset.dictate);
        return;
      }
      if (btn.dataset.record) {
        toggleRecording(btn.dataset.record);
        return;
      }
      if (btn.dataset.draft) {
        draftFindingWithAi(btn.dataset.draft, false);
        return;
      }
      if (btn.dataset.copy) {
        const f = state.findings.find((x) => x.id === btn.dataset.copy);
        if (f) copyText(String(f.medida || "").trim() || String(f.texto || "").trim());
        return;
      }
      if (btn.dataset.applyRisk) {
        const parts = btn.dataset.applyRisk.split("|");
        const f = state.findings.find((x) => x.id === parts[0]);
        if (f) {
          f.riesgo = parts[1];
          renderFindings();
          scheduleSave();
        }
      }
    });

    listEl.addEventListener("input", (e) => {
      const el = e.target;
      if (el.dataset.texto) {
        const f = state.findings.find((x) => x.id === el.dataset.texto);
        if (f) { f.texto = el.value; scheduleSave(); updateStatusPills(); }
      } else if (el.dataset.zona) {
        const f = state.findings.find((x) => x.id === el.dataset.zona);
        if (f) { f.zona = el.value; updateZonasDatalist(); scheduleSave(); }
      } else if (el.dataset.medida) {
        const f = state.findings.find((x) => x.id === el.dataset.medida);
        if (f) { f.medida = el.value; scheduleSave(); updateStatusPills(); }
      } else if (el.dataset.riesgoSug) {
        const f = state.findings.find((x) => x.id === el.dataset.riesgoSug);
        if (f) { f.riesgoSugerido = el.value; scheduleSave(); }
      } else if (el.dataset.normativa) {
        const f = state.findings.find((x) => x.id === el.dataset.normativa);
        if (f) { f.normativa = el.value; scheduleSave(); }
      }
    });

    listEl.addEventListener("change", async (e) => {
      const el = e.target;
      if (el.dataset.riesgo) {
        const f = state.findings.find((x) => x.id === el.dataset.riesgo);
        if (f) { f.riesgo = el.value; scheduleSave(); }
        return;
      }
      const fid = el.dataset.camInput || el.dataset.galInput;
      if (fid && el.files && el.files.length) {
        const f = state.findings.find((x) => x.id === fid);
        if (f) {
          for (const file of Array.from(el.files)) {
            if (f.fotos.length >= 6) break;
            try {
              const compressed = await compressImage(file);
              f.fotos.push(compressed);
            } catch (err) {
              console.warn("Image compress error:", err);
            }
          }
          el.value = "";
          renderFindings();
          scheduleSave();
        }
      }
    });

    $("lightboxClose").onclick = () => { $("lightbox").hidden = true; };
    $("lightbox").onclick = (e) => { if (e.target === $("lightbox")) $("lightbox").hidden = true; };

    window.addEventListener("online", () => {
      updateStatusPills();
      checkApiStatus();
    });
    window.addEventListener("offline", updateStatusPills);
  }

  /* ---------- Init ---------- */
  async function init() {
    await loadState();
    syncVisitInputs();
    applyStaticI18n();
    renderFindings();
    bindEvents();
    checkApiStatus();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }

  init();
})();

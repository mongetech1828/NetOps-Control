import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";

const FORMULARIO_VACIO = {
  tipo_caso_id: "",
  origen_id: "",
  referencia_tipo_id: "",
  referencia_valor: "",
  observacion_apertura: "",
  usuario_principal_id: "",
  usuarios_apoyo_ids: [],
  plataformas_ids: []
};

const estilos = {
  pagina: {
    boxSizing: "border-box",
    minHeight: "100%",
    padding: 24,
    borderRadius: 16,
    background: "#f1f5f9",
    color: "#1f2937",
    textAlign: "left"
  },
  encabezado: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    flexWrap: "wrap",
    marginBottom: 20,
    padding: "20px 24px",
    borderRadius: 12,
    background: "linear-gradient(120deg, #1e3a5f, #0f172a)",
    color: "#fff"
  },
  titulo: {
    margin: 0,
    color: "#fff",
    fontSize: 28,
    fontWeight: 700
  },
  botonPrincipal: {
    padding: "10px 16px",
    border: 0,
    borderRadius: 8,
    background: "#2563eb",
    color: "#fff",
    font: "inherit",
    fontWeight: 700,
    cursor: "pointer"
  },
  botonSecundario: {
    padding: "9px 13px",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    background: "#fff",
    color: "#1f2937",
    font: "inherit",
    cursor: "pointer"
  },
  botonDetallePrincipal: {
    boxSizing: "border-box",
    minHeight: 36,
    padding: "7px 14px",
    border: 0,
    borderRadius: 7,
    background: "#2563eb",
    color: "#fff",
    font: "inherit",
    fontSize: 14,
    fontWeight: 650,
    lineHeight: 1.2,
    cursor: "pointer"
  },
  botonDetalleSecundario: {
    boxSizing: "border-box",
    minHeight: 36,
    padding: "7px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: 7,
    background: "#fff",
    color: "#1f2937",
    font: "inherit",
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 1.2,
    cursor: "pointer"
  },
  chipDetalle: {
    display: "inline-flex",
    alignItems: "center",
    maxWidth: "100%",
    padding: "4px 9px",
    border: "1px solid #cbd5e1",
    borderRadius: 999,
    background: "#f8fafc",
    color: "#334155",
    fontSize: 12,
    lineHeight: 1.35,
    overflowWrap: "anywhere"
  },
  panel: {
    padding: 18,
    border: "1px solid #cbd5e1",
    borderRadius: 12,
    background: "#fff",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.05)"
  },
  tablaContenedor: {
    width: "100%",
    overflowX: "auto"
  },
  tabla: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 850
  },
  th: {
    padding: "12px 10px",
    borderBottom: "2px solid #cbd5e1",
    color: "#334155",
    fontSize: 13,
    textAlign: "left",
    whiteSpace: "nowrap"
  },
  td: {
    padding: "13px 10px",
    borderBottom: "1px solid #e2e8f0",
    verticalAlign: "top",
    fontSize: 14
  },
  etiqueta: {
    display: "block",
    marginBottom: 5,
    color: "#334155",
    fontSize: 14,
    fontWeight: 650
  },
  campo: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: 40,
    padding: "8px 10px",
    border: "1px solid #cbd5e1",
    borderRadius: 7,
    background: "#fff",
    color: "#1f2937",
    font: "inherit"
  },
  grupoCampo: {
    marginBottom: 14
  }
};

function SelectorPlataformas({
  titulo,
  idPrefix,
  plataformas,
  seleccionadas,
  busqueda,
  onBusquedaChange,
  onToggle,
  disabled = false
}) {
  const idsSeleccionados = [...new Set(seleccionadas.map(String))];
  const plataformasPorId = new Map(
    plataformas.map((plataforma) => [String(plataforma.id), plataforma])
  );
  const termino = busqueda.trim().toLocaleLowerCase("es");
  const idsDisponibles = new Set();
  const resultados = plataformas
    .filter((plataforma) => {
      const id = String(plataforma.id);
      if (idsDisponibles.has(id)) return false;
      idsDisponibles.add(id);
      return String(plataforma.nombre || "")
        .toLocaleLowerCase("es")
        .includes(termino);
    })
    .sort((a, b) =>
      String(a.nombre || "").localeCompare(
        String(b.nombre || ""),
        "es",
        { sensitivity: "base" }
      )
    );

  return (
    <div style={estilos.grupoCampo}>
      <div style={estilos.etiqueta}>{titulo}</div>
      <div
        role="group"
        aria-label={`${titulo} seleccionadas`}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 7,
          minHeight: 38,
          marginBottom: 10
        }}
      >
        {idsSeleccionados.map((id) => {
          const nombre = plataformasPorId.get(id)?.nombre || `Plataforma ${id}`;
          return (
            <span
              key={id}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                maxWidth: "100%",
                padding: "4px 7px 4px 10px",
                border: "1px solid #bfdbfe",
                borderRadius: 999,
                background: "#eff6ff",
                color: "#1e3a5f",
                fontSize: 13
              }}
            >
              <span style={{ overflowWrap: "anywhere" }}>{nombre}</span>
              <button
                type="button"
                aria-label={`Quitar plataforma ${nombre}`}
                onClick={() => onToggle(id)}
                disabled={disabled}
                style={{
                  padding: "0 2px",
                  border: 0,
                  background: "transparent",
                  color: "#1e3a5f",
                  font: "inherit",
                  fontSize: 18,
                  lineHeight: 1,
                  cursor: disabled ? "not-allowed" : "pointer"
                }}
              >
                ×
              </button>
            </span>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 6,
          marginBottom: 6
        }}
      >
        <label
          htmlFor={`${idPrefix}-busqueda`}
          style={{ ...estilos.etiqueta, margin: 0 }}
        >
          Buscar plataforma
        </label>
        <span
          role="status"
          aria-live="polite"
          style={{ color: "#64748b", fontSize: 13 }}
        >
          {idsSeleccionados.length} seleccionadas
        </span>
      </div>
      <input
        id={`${idPrefix}-busqueda`}
        type="search"
        value={busqueda}
        onChange={(evento) => onBusquedaChange(evento.target.value)}
        placeholder="Escriba un nombre..."
        style={estilos.campo}
        disabled={disabled}
      />
      <ul
        aria-label={`${titulo} disponibles`}
        style={{
          maxHeight: 180,
          overflowY: "auto",
          margin: "8px 0 0",
          padding: 0,
          border: "1px solid #cbd5e1",
          borderRadius: 8,
          listStyle: "none"
        }}
      >
        {resultados.length > 0 ? (
          resultados.map((plataforma) => {
            const id = String(plataforma.id);
            const seleccionado = idsSeleccionados.includes(id);
            return (
              <li key={id}>
                <label
                  htmlFor={`${idPrefix}-plataforma-${id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 10px",
                    borderBottom: "1px solid #e2e8f0",
                    background: seleccionado ? "#eff6ff" : "#fff",
                    cursor: disabled ? "not-allowed" : "pointer"
                  }}
                >
                  <input
                    id={`${idPrefix}-plataforma-${id}`}
                    type="checkbox"
                    checked={seleccionado}
                    onChange={() => onToggle(id)}
                    disabled={disabled}
                  />
                  <span style={{ overflowWrap: "anywhere" }}>
                    {plataforma.nombre}
                  </span>
                </label>
              </li>
            );
          })
        ) : (
          <li style={{ padding: 10, color: "#64748b", fontSize: 13 }}>
            No hay plataformas que coincidan con la búsqueda.
          </li>
        )}
      </ul>
    </div>
  );
}

function SelectorUsuarios({
  titulo,
  idPrefix,
  usuarios,
  seleccionadas,
  busqueda,
  onBusquedaChange,
  onToggle,
  onRemove,
  multiple = false,
  required = false,
  disabled = false
}) {
  const idsSeleccionados = [...new Set(seleccionadas.map(String))];
  const usuariosPorId = new Map(
    usuarios.map((usuario) => [String(usuario.id), usuario])
  );
  const termino = busqueda.trim().toLocaleLowerCase("es");
  const idsDisponibles = new Set();
  const resultados = usuarios
    .filter((usuario) => {
      const id = String(usuario.id);
      if (idsDisponibles.has(id)) return false;
      idsDisponibles.add(id);
      return String(usuario.nombre || "")
        .toLocaleLowerCase("es")
        .includes(termino);
    })
    .sort((a, b) =>
      String(a.nombre || a.correo || `Usuario ${a.id}`).localeCompare(
        String(b.nombre || b.correo || `Usuario ${b.id}`),
        "es",
        { sensitivity: "base" }
      )
    );

  return (
    <div style={estilos.grupoCampo}>
      <div style={estilos.etiqueta}>{titulo}</div>
      <div
        role="group"
        aria-label={`${titulo} seleccionados`}
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 7,
          minHeight: 38,
          marginBottom: 10
        }}
      >
        {idsSeleccionados.length === 0 ? (
          <span style={{ color: "#64748b", fontSize: 13 }}>
            {multiple
              ? "No hay usuarios de apoyo seleccionados."
              : "No hay responsable principal seleccionado."}
          </span>
        ) : (
          idsSeleccionados.map((id) => {
            const nombre = usuariosPorId.get(id)?.nombre
              || usuariosPorId.get(id)?.correo
              || `Usuario ${id}`;
            return (
              <span
                key={id}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  maxWidth: "100%",
                  padding: "4px 7px 4px 10px",
                  border: "1px solid #bfdbfe",
                  borderRadius: 999,
                  background: "#eff6ff",
                  color: "#1e3a5f",
                  fontSize: 13
                }}
              >
                <span style={{ overflowWrap: "anywhere" }}>{nombre}</span>
                <button
                  type="button"
                  aria-label={
                    multiple
                      ? `Quitar a ${nombre} de usuarios de apoyo`
                      : `Quitar a ${nombre} como responsable principal`
                  }
                  onClick={() => onRemove(id)}
                  disabled={disabled}
                  style={{
                    padding: "0 2px",
                    border: 0,
                    background: "transparent",
                    color: "#1e3a5f",
                    font: "inherit",
                    fontSize: 18,
                    lineHeight: 1,
                    cursor: disabled ? "not-allowed" : "pointer"
                  }}
                >
                  ×
                </button>
              </span>
            );
          })
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 8
        }}
      >
        <label
          htmlFor={`${idPrefix}-busqueda`}
          style={{ ...estilos.etiqueta, margin: 0 }}
        >
          Buscar por nombre
        </label>
        <span
          role="status"
          aria-live="polite"
          style={{ color: "#64748b", fontSize: 13 }}
        >
          {multiple
            ? `${idsSeleccionados.length} seleccionados`
            : idsSeleccionados.length === 1
              ? "1 responsable seleccionado"
              : "Sin responsable seleccionado"}
        </span>
      </div>
      <input
        id={`${idPrefix}-busqueda`}
        type="search"
        value={busqueda}
        onChange={(evento) => onBusquedaChange(evento.target.value)}
        placeholder="Escriba un nombre..."
        style={estilos.campo}
        disabled={disabled}
      />
      <ul
        role={multiple ? "group" : "radiogroup"}
        aria-label={`${titulo} disponibles`}
        aria-required={required ? "true" : undefined}
        style={{
          maxHeight: 180,
          overflowY: "auto",
          margin: "8px 0 0",
          padding: 0,
          border: "1px solid #cbd5e1",
          borderRadius: 8,
          listStyle: "none"
        }}
      >
        {resultados.length > 0 ? (
          resultados.map((usuario) => {
            const id = String(usuario.id);
            const nombre = usuario.nombre
              || usuario.correo
              || `Usuario ${usuario.id}`;
            const seleccionado = idsSeleccionados.includes(id);
            return (
              <li key={id}>
                <label
                  htmlFor={`${idPrefix}-usuario-${id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 10px",
                    borderBottom: "1px solid #e2e8f0",
                    background: seleccionado ? "#eff6ff" : "#fff",
                    cursor: disabled ? "not-allowed" : "pointer"
                  }}
                >
                  <input
                    id={`${idPrefix}-usuario-${id}`}
                    type={multiple ? "checkbox" : "radio"}
                    name={`${idPrefix}-seleccion`}
                    checked={seleccionado}
                    onChange={() => onToggle(id)}
                    disabled={disabled}
                  />
                  <span style={{ overflowWrap: "anywhere" }}>{nombre}</span>
                </label>
              </li>
            );
          })
        ) : (
          <li style={{ padding: 10, color: "#64748b", fontSize: 13 }}>
            {usuarios.length === 0
              ? "No hay usuarios activos disponibles."
              : "No hay usuarios que coincidan con la búsqueda."}
          </li>
        )}
      </ul>
    </div>
  );
}

function clasificarMovimiento(movimiento) {
  const normalizar = (valor) =>
    String(valor || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("es");
  const accion = normalizar(movimiento.accion);
  const detalle = normalizar(movimiento.detalle);
  const cambioAFinalizado =
    accion.includes("cambio de estado")
    && /\bfinalizad[oa]\b/.test(detalle)
    && /(?:\ba\b|\bhacia\b|estado).{0,40}\bfinalizad[oa]\b/.test(detalle);

  if (accion.includes("reapertura") || accion.includes("reabrir")) {
    return { nombre: "Reapertura", color: "#0f766e", fondo: "#f0fdfa" };
  }
  if (cambioAFinalizado || accion.includes("finalizacion")) {
    return { nombre: "Finalización", color: "#b91c1c", fondo: "#fef2f2" };
  }
  if (accion.includes("creacion")) {
    return { nombre: "Creación", color: "#1d4ed8", fondo: "#eff6ff" };
  }
  if (accion.includes("apoyo")) {
    return { nombre: "Asignación de apoyo", color: "#6d28d9", fondo: "#f5f3ff" };
  }
  if (accion.includes("intervencion")) {
    return { nombre: "Intervención", color: "#15803d", fondo: "#f0fdf4" };
  }
  if (accion.includes("plataforma")) {
    return {
      nombre: "Actualización de plataformas",
      color: "#4338ca",
      fondo: "#eef2ff"
    };
  }
  if (accion.includes("estado") || accion.includes("cambio")) {
    return { nombre: "Cambio de estado", color: "#c2410c", fondo: "#fff7ed" };
  }
  return { nombre: "Otra acción", color: "#475569", fondo: "#f1f5f9" };
}

function compararMovimientos(a, b) {
  const fechaA = a.fecha ? new Date(a.fecha).getTime() : Number.NaN;
  const fechaB = b.fecha ? new Date(b.fecha).getTime() : Number.NaN;
  const fechaValidaA = Number.isFinite(fechaA);
  const fechaValidaB = Number.isFinite(fechaB);

  if (fechaValidaA && fechaValidaB && fechaA !== fechaB) {
    return fechaA - fechaB;
  }
  if (fechaValidaA !== fechaValidaB) return fechaValidaA ? -1 : 1;

  const idA = String(a.id ?? "");
  const idB = String(b.id ?? "");
  const idNumericoA = Number(idA);
  const idNumericoB = Number(idB);
  if (
    idA
    && idB
    && Number.isFinite(idNumericoA)
    && Number.isFinite(idNumericoB)
  ) {
    return idNumericoA - idNumericoB;
  }
  return idA.localeCompare(idB, "es", { numeric: true });
}

function obtenerColoresEstadoDetalle(estado) {
  const estadoNormalizado = String(estado || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");

  if (estadoNormalizado.includes("finalizado")) {
    return { fondo: "#dcfce7", color: "#166534" };
  }
  if (estadoNormalizado.includes("canalizado")) {
    return { fondo: "#ede9fe", color: "#6d28d9" };
  }
  if (estadoNormalizado.includes("proceso")) {
    return { fondo: "#ffedd5", color: "#9a3412" };
  }
  if (estadoNormalizado.includes("abierto")) {
    return { fondo: "#dbeafe", color: "#1d4ed8" };
  }
  return { fondo: "#f1f5f9", color: "#475569" };
}

function mostrarFecha(fecha) {
  if (!fecha) return "—";
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return "—";
  return valor.toLocaleString("es-CR", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

function obtenerIdsAsignados(caso) {
  let ids = caso.agentes_ids ?? caso.usuarios_ids ?? [];
  if (typeof ids === "string") {
    try {
      ids = JSON.parse(ids);
    } catch {
      ids = [];
    }
  }
  return Array.isArray(ids) ? ids : [];
}

function obtenerLista(valor) {
  if (Array.isArray(valor)) return valor;
  if (typeof valor === "string") {
    try {
      const lista = JSON.parse(valor);
      return Array.isArray(lista) ? lista : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizarIdUsuario(valor) {
  const id = String(valor ?? "").trim();
  if (/^[1-9]\d*$/.test(id)) return id;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return id;
  }
  return null;
}

async function consultarCasos() {
  const respuesta = await fetch("/api/aprovisionamiento");
  if (!respuesta.ok) {
    throw new Error(`No se pudieron cargar los casos (${respuesta.status}).`);
  }

  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    throw new Error("La respuesta de Aprovisionamiento no es una lista.");
  }
  return datos;
}

async function consultarCatalogo(url, nombreCatalogo) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    throw new Error(
      `No se pudo cargar el catálogo de ${nombreCatalogo} (${respuesta.status}).`
    );
  }

  const datos = await respuesta.json();
  if (
    !Array.isArray(datos)
    || datos.some((fila) => fila.id === undefined || typeof fila.nombre !== "string")
  ) {
    throw new Error(`El catálogo de ${nombreCatalogo} tiene un formato inválido.`);
  }
  return datos;
}

function Aprovisionamiento() {
  const [casos, setCasos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [tiposCaso, setTiposCaso] = useState([]);
  const [origenes, setOrigenes] = useState([]);
  const [referencias, setReferencias] = useState([]);
  const [plataformas, setPlataformas] = useState([]);
  const [estados, setEstados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [actualizandoEstado, setActualizandoEstado] = useState(false);
  const [guardandoIntervencion, setGuardandoIntervencion] = useState(false);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState("");
  const [errorCatalogos, setErrorCatalogos] = useState("");
  const [errorUsuarios, setErrorUsuarios] = useState("");
  const [busquedaResponsableCreacion, setBusquedaResponsableCreacion] = useState("");
  const [busquedaApoyosCreacion, setBusquedaApoyosCreacion] = useState("");
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [mostrarDetalle, setMostrarDetalle] = useState(false);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [casoDetalle, setCasoDetalle] = useState(null);
  const [historialDetalle, setHistorialDetalle] = useState([]);
  const [errorDetalle, setErrorDetalle] = useState("");
  const [errorHistorial, setErrorHistorial] = useState("");
  const [errorGestion, setErrorGestion] = useState("");
  const [estadoSeleccionado, setEstadoSeleccionado] = useState("");
  const [solucionAplicada, setSolucionAplicada] = useState("");
  const [observacionIntervencion, setObservacionIntervencion] = useState("");
  const [apoyosSeleccionados, setApoyosSeleccionados] = useState([]);
  const [busquedaApoyosDetalle, setBusquedaApoyosDetalle] = useState("");
  const [guardandoApoyos, setGuardandoApoyos] = useState(false);
  const [editandoApoyos, setEditandoApoyos] = useState(false);
  const [plataformasDetalleSeleccionadas, setPlataformasDetalleSeleccionadas] = useState([]);
  const [busquedaPlataformas, setBusquedaPlataformas] = useState("");
  const [guardandoPlataformas, setGuardandoPlataformas] = useState(false);
  const [editandoPlataformas, setEditandoPlataformas] = useState(false);
  const detalleSolicitudId = useRef(0);
  
  // Control de reapertura de casos finalizados.
  const [mostrarReapertura, setMostrarReapertura] = useState(false);
  const [justificacionReapertura, setJustificacionReapertura] = useState("");
  const [reabriendoCaso, setReabriendoCaso] = useState(false);

  const cargarCasos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      setCasos(await consultarCasos());
    } catch (errorCarga) {
      console.error("Error cargando casos de Aprovisionamiento:", errorCarga);
      setError(errorCarga.message || "No se pudieron cargar los casos.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    async function cargarDatosIniciales() {
      try {
        const datos = await consultarCasos();
        if (activo) setCasos(datos);
      } catch (errorCarga) {
        console.error("Error cargando casos de Aprovisionamiento:", errorCarga);
        if (activo) {
          setError(errorCarga.message || "No se pudieron cargar los casos.");
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarDatosIniciales();

    async function cargarCatalogos() {
      try {
        const [
          tipos,
          listaOrigenes,
          listaReferencias,
          listaPlataformas,
          listaEstados
        ] =
          await Promise.all([
            consultarCatalogo(
              "/api/aprovisionamiento/catalogos/tipos-caso",
              "tipos de caso"
            ),
            consultarCatalogo(
              "/api/aprovisionamiento/catalogos/origenes",
              "orígenes"
            ),
            consultarCatalogo(
              "/api/aprovisionamiento/catalogos/referencias",
              "referencias"
            ),
            consultarCatalogo(
              "/api/aprovisionamiento/catalogos/plataformas",
              "plataformas"
            ),
            consultarCatalogo(
              "/api/aprovisionamiento/catalogos/estados",
              "estados"
            )
          ]);

        if (activo) {
          setTiposCaso(tipos);
          setOrigenes(listaOrigenes);
          setReferencias(listaReferencias);
          setPlataformas(listaPlataformas);
          setEstados(listaEstados);
          setErrorCatalogos("");
        }
      } catch (errorCarga) {
        console.error("Error cargando catálogos de Aprovisionamiento:", errorCarga);
        if (activo) {
          const mensaje =
            errorCarga.message || "No se pudieron cargar los catálogos.";
          setErrorCatalogos(mensaje);
          setError(mensaje);
        }
      }
    }

    cargarCatalogos();

    async function cargarUsuarios() {
      try {
        const respuesta = await fetch("/api/perfiles");
        if (!respuesta.ok) {
          throw new Error(`No se pudieron cargar los usuarios (${respuesta.status}).`);
        }
        const datos = await respuesta.json();
        if (!Array.isArray(datos)) {
          throw new Error("La respuesta de usuarios no es una lista.");
        }
        if (activo) {
          setUsuarios(datos.filter((usuario) => usuario.activo !== false));
        }
      } catch (errorCarga) {
        console.error("Error cargando usuarios para Aprovisionamiento:", errorCarga);
        if (activo) {
          setErrorUsuarios(errorCarga.message || "No se pudieron cargar usuarios.");
        }
      }
    }

    cargarUsuarios();

    return () => {
      activo = false;
    };
  }, []);

  const usuariosPorId = useMemo(
    () => new Map(usuarios.map((usuario) => [String(usuario.id), usuario])),
    [usuarios]
  );
  const usuariosActivosUnicos = [...new Map(
    usuarios
      .filter((usuario) => usuario.id !== undefined && usuario.id !== null && usuario.id !== "")
      .map((usuario) => [String(usuario.id), usuario])
  ).values()].sort((a, b) =>
    String(a.nombre || a.correo || `Usuario ${a.id}`).localeCompare(
      String(b.nombre || b.correo || `Usuario ${b.id}`),
      "es",
      { sensitivity: "base" }
    )
  );
  const usuarioPrincipalIdCaso = casoDetalle
    ? obtenerUsuarioPrincipalId(casoDetalle)
    : null;
  const usuariosApoyoDisponibles = usuariosActivosUnicos.filter(
    (usuario) => String(usuario.id) !== String(usuarioPrincipalIdCaso)
  );
  const usuariosApoyoCreacion = usuariosActivosUnicos.filter(
    (usuario) => String(usuario.id) !== formulario.usuario_principal_id
  );
  const nombresCatalogos = useMemo(() => ({
    tiposCaso: new Map(tiposCaso.map((tipo) => [String(tipo.id), tipo.nombre])),
    origenes: new Map(origenes.map((origen) => [String(origen.id), origen.nombre])),
    referencias: new Map(
      referencias.map((referencia) => [String(referencia.id), referencia.nombre])
    ),
    plataformas: new Map(
      plataformas.map((plataforma) => [String(plataforma.id), plataforma.nombre])
    ),
    estados: new Map(
      estados.map((estado) => [String(estado.id), estado.nombre])
    )
  }), [tiposCaso, origenes, referencias, plataformas, estados]);

  const casosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino) return casos;

    return casos.filter((caso) => {
      const texto = [
        caso.numero_caso,
        caso.tipo_caso,
        caso.origen,
        caso.referencia_tipo,
        caso.referencia_valor,
        caso.estado
      ].filter(Boolean).join(" ").toLocaleLowerCase("es");
      return texto.includes(termino);
    });
  }, [busqueda, casos]);
  const casosPendientes = casos.filter((caso) => {
    const estado =
      caso.estado
      || caso.estado_nombre
      || nombresCatalogos.estados.get(String(caso.estado_id));
    return estado !== "Finalizado";
  }).length;

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  }

  function cambiarPlataformaFormulario(plataformaId) {
    const id = String(plataformaId);
    setFormulario((actual) => {
      const seleccionadas = [...new Set(actual.plataformas_ids.map(String))];
      return {
        ...actual,
        plataformas_ids: seleccionadas.includes(id)
          ? seleccionadas.filter((seleccionada) => seleccionada !== id)
          : [...seleccionadas, id]
      };
    });
  }

  function cambiarResponsableCreacion(usuarioId) {
    const id = String(usuarioId);
    setFormulario((actual) => ({
      ...actual,
      usuario_principal_id: id,
      usuarios_apoyo_ids: [...new Set(actual.usuarios_apoyo_ids.map(String))]
        .filter((apoyoId) => apoyoId !== id)
    }));
  }

  function quitarResponsableCreacion(usuarioId) {
    setFormulario((actual) => (
      String(actual.usuario_principal_id) === String(usuarioId)
        ? { ...actual, usuario_principal_id: "" }
        : actual
    ));
  }

  function cambiarApoyoCreacion(usuarioId) {
    const id = String(usuarioId);
    setFormulario((actual) => {
      const seleccionados = [...new Set(actual.usuarios_apoyo_ids.map(String))]
        .filter((apoyoId) => apoyoId !== String(actual.usuario_principal_id));
      if (id === String(actual.usuario_principal_id)) {
        return { ...actual, usuarios_apoyo_ids: seleccionados };
      }
      return {
        ...actual,
        usuarios_apoyo_ids: seleccionados.includes(id)
          ? seleccionados.filter((apoyoId) => apoyoId !== id)
          : [...seleccionados, id]
      };
    });
  }

  function quitarApoyoCreacion(usuarioId) {
    const id = String(usuarioId);
    setFormulario((actual) => ({
      ...actual,
      usuarios_apoyo_ids: [...new Set(actual.usuarios_apoyo_ids.map(String))]
        .filter((apoyoId) =>
          apoyoId !== id && apoyoId !== String(actual.usuario_principal_id)
        )
    }));
  }

  function abrirModal() {
    setFormulario(FORMULARIO_VACIO);
    setBusquedaResponsableCreacion("");
    setBusquedaApoyosCreacion("");
    setBusquedaPlataformas("");
    setError(errorCatalogos);
    setMostrarModal(true);
  }

  function cerrarModal() {
    if (guardando) return;
    setMostrarModal(false);
    setFormulario(FORMULARIO_VACIO);
    setBusquedaResponsableCreacion("");
    setBusquedaApoyosCreacion("");
    setBusquedaPlataformas("");
  }

  async function crearCaso(evento) {
    evento.preventDefault();
    setError("");

    if (!formulario.tipo_caso_id || !formulario.origen_id) {
      setError("Seleccione el tipo de caso y el origen.");
      return;
    }
    if (!formulario.observacion_apertura.trim()) {
      setError("Ingrese la observación de apertura.");
      return;
    }
    if (!formulario.usuario_principal_id) {
      setError("Seleccione el usuario principal del caso.");
      return;
    }

    console.log("Formulario:", formulario);

    setGuardando(true);
    try {
      const usuarioActual = JSON.parse(
        localStorage.getItem("usuario") || "null"
      );

      if (!usuarioActual?.id) {
        throw new Error(
          "No se pudo identificar al usuario conectado. Inicie sesión nuevamente."
        );
      }

      const respuesta = await fetch("/api/aprovisionamiento", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario_id: usuarioActual.id,
          tipo_caso_id: Number(formulario.tipo_caso_id),
          origen_id: Number(formulario.origen_id),
          referencia_tipo_id: formulario.referencia_tipo_id
            ? Number(formulario.referencia_tipo_id)
            : null,
          referencia_valor: formulario.referencia_valor.trim() || null,
          observacion_apertura: formulario.observacion_apertura.trim(),
          usuario_principal_id: formulario.usuario_principal_id,
          usuarios_apoyo_ids: formulario.usuarios_apoyo_ids,
          plataformas_ids: formulario.plataformas_ids.map(Number)
        })
      });

      if (!respuesta.ok) {
        const respuestaError = await respuesta.json().catch(() => ({}));
        throw new Error(
          respuestaError.error || `No se pudo crear el caso (${respuesta.status}).`
        );
      }

      setMostrarModal(false);
      setFormulario(FORMULARIO_VACIO);
      await cargarCasos();
    } catch (errorGuardado) {
      console.error("Error creando caso de Aprovisionamiento:", errorGuardado);
      setError(errorGuardado.message || "No se pudo crear el caso.");
    } finally {
      setGuardando(false);
    }
  }

  function nombreUsuario(id) {
    const usuario = usuariosPorId.get(String(id));
    return usuario?.nombre || `Usuario ${id}`;
  }

  function nombreCatalogo(catalogo, id) {
    if (id === undefined || id === null || id === "") return "—";
    return catalogo.get(String(id)) || String(id);
  }

  async function abrirDetalleCaso(casoId) {
    const solicitudId = ++detalleSolicitudId.current;
    setMostrarDetalle(true);
    setCargandoDetalle(true);
    setCasoDetalle(null);
    setBusquedaApoyosDetalle("");
    setEditandoApoyos(false);
    setPlataformasDetalleSeleccionadas([]);
    setBusquedaPlataformas("");
    setEditandoPlataformas(false);
    setHistorialDetalle([]);
    setErrorDetalle("");
    setErrorHistorial("");
    setErrorGestion("");
    setObservacionIntervencion("");

    const [resultadoCaso, resultadoHistorial] = await Promise.allSettled([
      fetch(`/api/aprovisionamiento/${casoId}`).then(async (respuesta) => {
        if (!respuesta.ok) {
          throw new Error(`No se pudo cargar el caso (${respuesta.status}).`);
        }
        return respuesta.json();
      }),
      fetch(`/api/aprovisionamiento/${casoId}/historial`).then(async (respuesta) => {
        if (!respuesta.ok) {
          throw new Error(`No se pudo cargar el historial (${respuesta.status}).`);
        }
        const datos = await respuesta.json();
        if (!Array.isArray(datos)) {
          throw new Error("La respuesta del historial no es una lista.");
        }
        return datos;
      })
    ]);

    if (solicitudId !== detalleSolicitudId.current) return;

    if (resultadoCaso.status === "fulfilled") {
      setCasoDetalle(resultadoCaso.value);
      setEstadoSeleccionado(
        resultadoCaso.value.estado_id === undefined
          ? ""
          : String(resultadoCaso.value.estado_id)
      );
      setSolucionAplicada(resultadoCaso.value.solucion_aplicada || "");
      setApoyosSeleccionados(obtenerApoyosAsignadosDetalle(resultadoCaso.value));
      const plataformasIds = obtenerPlataformasDetalle(resultadoCaso.value)
        .filter((id) => id !== undefined && id !== null && id !== "")
        .map(String);
      setPlataformasDetalleSeleccionadas([...new Set(plataformasIds)]);
    } else {
      console.error("Error cargando detalle del caso:", resultadoCaso.reason);
      setErrorDetalle(
        resultadoCaso.reason.message || "No se pudo cargar el detalle del caso."
      );
    }

    if (resultadoHistorial.status === "fulfilled") {
      setHistorialDetalle(resultadoHistorial.value);
    } else {
      console.error("Error cargando historial del caso:", resultadoHistorial.reason);
      setErrorHistorial(
        resultadoHistorial.reason.message || "No se pudo cargar el historial."
      );
    }

    setCargandoDetalle(false);
  }

  function obtenerUsuarioSesion() {
    try {
      const usuario = JSON.parse(localStorage.getItem("usuario") || "null");
      const datosSesion = [
        usuario,
        usuario?.usuario,
        usuario?.perfil,
        usuario?.user,
        usuario?.data
      ].filter((dato) => dato && typeof dato === "object");
      const camposId = ["id", "usuario_id", "id_usuario", "perfil_id", "user_id"];

      for (const datos of datosSesion) {
        for (const campo of camposId) {
          const id = normalizarIdUsuario(datos[campo]);
          if (id) {
            return id;
          }
        }
      }

      const identidadesSesion = [
        usuario?.correo,
        usuario?.email,
        usuario?.username,
        usuario?.login,
        usuario?.nombre_usuario,
        typeof usuario?.usuario === "string" ? usuario.usuario : null,
        usuario?.nombre
      ]
        .filter((identidad) => typeof identidad === "string" && identidad.trim())
        .map((identidad) => identidad.trim().toLocaleLowerCase("es"));

      const perfilesCoincidentes = usuarios.filter((perfil) => {
        const identidadesPerfil = [
          perfil.correo,
          perfil.email,
          perfil.username,
          perfil.login,
          perfil.nombre_usuario,
          perfil.nombre
        ]
          .filter((identidad) => typeof identidad === "string" && identidad.trim())
          .map((identidad) => identidad.trim().toLocaleLowerCase("es"));

        return identidadesSesion.some((identidad) =>
          identidadesPerfil.includes(identidad)
        );
      });

      if (perfilesCoincidentes.length === 1) {
        const idPerfil = normalizarIdUsuario(perfilesCoincidentes[0].id);
        if (idPerfil) {
          return idPerfil;
        }
      }

      throw new Error(
        "No se pudo asociar la sesión con un perfil de usuario. Verifique que el login incluya un ID o una identidad que coincida de forma única con /api/perfiles."
      );
    } catch (errorSesion) {
      if (errorSesion instanceof SyntaxError) {
        throw new Error(
          "No se pudo leer el usuario conectado. Inicie sesión nuevamente.",
          { cause: errorSesion }
        );
      }
      throw errorSesion;
    }
  }

  async function actualizarEstadoCaso(evento) {
    evento.preventDefault();
    setErrorGestion("");

    if (!casoDetalle?.id || !estadoSeleccionado) {
      setErrorGestion("Seleccione un estado para actualizar el caso.");
      return;
    }
    const seleccionaFinalizado = estados.some(
      (estado) =>
        String(estado.id) === String(estadoSeleccionado)
        && estado.nombre === "Finalizado"
    );
    const solucion = solucionAplicada.trim();

    if (seleccionaFinalizado && !solucion) {
      setErrorGestion(
        "Debe indicar la solución aplicada para finalizar el caso."
      );
      return;
    }

    const mismoEstado =
      String(casoDetalle.estado_id) === String(estadoSeleccionado);
    const mismaSolucion =
      solucion === String(casoDetalle.solucion_aplicada || "").trim();
    if (mismoEstado && (!seleccionaFinalizado || mismaSolucion)) {
      setErrorGestion("El estado seleccionado ya está aplicado.");
      return;
    }

    setActualizandoEstado(true);
    try {
      const usuarioId = obtenerUsuarioSesion();
      const respuesta = await fetch(
        `/api/aprovisionamiento/${casoDetalle.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            estado_id: Number(estadoSeleccionado),
            usuario_id: usuarioId,
            ...(seleccionaFinalizado
              ? { solucion_aplicada: solucion }
              : {})
          })
        }
      );

      if (!respuesta.ok) {
        const respuestaError = await respuesta.json().catch(() => ({}));
        throw new Error(
          respuestaError.error
            || `No se pudo actualizar el estado (${respuesta.status}).`
        );
      }

      await Promise.all([
        abrirDetalleCaso(casoDetalle.id),
        cargarCasos()
      ]);
    } catch (errorActualizacion) {
      console.error("Error actualizando estado del caso:", errorActualizacion);
      setErrorGestion(
        errorActualizacion.message || "No se pudo actualizar el estado."
      );
    } finally {
      setActualizandoEstado(false);
    }
  }

  async function registrarIntervencion(evento) {
    evento.preventDefault();
    setErrorGestion("");

    const observacion = observacionIntervencion.trim();
    if (!casoDetalle?.id || !observacion) {
      setErrorGestion("Escriba una observación para registrar la intervención.");
      return;
    }

    setGuardandoIntervencion(true);
    try {
      const usuarioId = obtenerUsuarioSesion();
      const respuesta = await fetch(
        `/api/aprovisionamiento/${casoDetalle.id}/intervenciones`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            usuario_id: usuarioId,
            observacion
          })
        }
      );

      if (!respuesta.ok) {
        const respuestaError = await respuesta.json().catch(() => ({}));
        throw new Error(
          respuestaError.error
            || `No se pudo registrar la intervención (${respuesta.status}).`
        );
      }

      setObservacionIntervencion("");
      await abrirDetalleCaso(casoDetalle.id);
    } catch (errorIntervencion) {
      console.error("Error registrando intervención del caso:", errorIntervencion);
      setErrorGestion(
        errorIntervencion.message || "No se pudo registrar la intervención."
      );
    } finally {
      setGuardandoIntervencion(false);
    }
  }

  function obtenerUsuarioPrincipalId(caso) {
    const asignacionPrincipal = obtenerAsignacionesDetalle(caso).find(
      (asignacion) => asignacion.es_principal ?? asignacion.esPrincipal
    );
    return asignacionPrincipal?.usuario_id
      ?? asignacionPrincipal?.usuarioId
      ?? caso.usuario_principal_id
      ?? caso.agente_principal_id
      ?? null;
  }

  function esResponsablePrincipal(caso) {
    try {
      const actorId = obtenerUsuarioSesion();
      const usuarioPrincipalId = obtenerUsuarioPrincipalId(caso);
      return usuarioPrincipalId !== null
        && String(actorId) === String(usuarioPrincipalId);
    } catch {
      return false;
    }
  }

  function puedeEditarPlataformasCaso(caso) {
    if (!caso || String(caso.estado_id) === "4") return false;
    if (esResponsablePrincipal(caso)) return true;
    try {
      return caso.creado_por !== undefined
        && caso.creado_por !== null
        && String(caso.creado_por) === String(obtenerUsuarioSesion());
    } catch {
      return false;
    }
  }

  function cambiarPlataformaDetalle(plataformaId) {
    const id = String(plataformaId);
    setPlataformasDetalleSeleccionadas((actuales) => {
      const seleccionadas = [...new Set(actuales.map(String))];
      return seleccionadas.includes(id)
        ? seleccionadas.filter((seleccionada) => seleccionada !== id)
        : [...seleccionadas, id];
    });
    setErrorGestion("");
  }

  async function guardarPlataformasCaso(evento) {
    evento.preventDefault();
    setErrorGestion("");

    if (!casoDetalle?.id) {
      setErrorGestion("No se pudo identificar el caso.");
      return;
    }

    if (!puedeEditarPlataformasCaso(casoDetalle)) {
      setErrorGestion(
        "Solo el creador o el responsable principal pueden modificar las plataformas."
      );
      return;
    }

    setGuardandoPlataformas(true);
    try {
      const usuarioGuardado = JSON.parse(
        localStorage.getItem("usuario") || "{}"
      );
      const token = usuarioGuardado.token;
      if (!token) {
        throw new Error(
          "No se encontró una sesión válida. Inicie sesión nuevamente."
        );
      }

      const casoId = casoDetalle.id;
      const respuesta = await fetch(
        `/api/aprovisionamiento/${casoId}/plataformas`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            plataformas_ids: plataformasDetalleSeleccionadas.map(Number)
          })
        }
      );

      if (!respuesta.ok) {
        const respuestaError = await respuesta.json().catch(() => ({}));
        throw new Error(
          respuestaError.error
            || `No se pudieron actualizar las plataformas (${respuesta.status}).`
        );
      }

      setEditandoPlataformas(false);
      await Promise.all([
        abrirDetalleCaso(casoId),
        cargarCasos()
      ]);
    } catch (errorPlataformas) {
      console.error("Error actualizando plataformas del caso:", errorPlataformas);
      setErrorGestion(
        errorPlataformas.message || "No se pudieron actualizar las plataformas."
      );
    } finally {
      setGuardandoPlataformas(false);
    }
  }

  async function guardarApoyosCaso(evento) {
    evento.preventDefault();
    setErrorGestion("");

    if (!casoDetalle?.id) {
      setErrorGestion("No se pudo identificar el caso.");
      return;
    }

    if (!esResponsablePrincipal(casoDetalle)) {
      setErrorGestion(
        "Solo el responsable principal del caso puede asignar usuarios de apoyo."
      );
      return;
    }

    const usuarioPrincipalId = obtenerUsuarioPrincipalId(casoDetalle);
    if (apoyosSeleccionados.some(
      (usuarioId) => String(usuarioId) === String(usuarioPrincipalId)
    )) {
      setErrorGestion("El responsable principal no puede asignarse también como apoyo.");
      return;
    }

    setGuardandoApoyos(true);
    try {
      const usuarioId = obtenerUsuarioSesion();
      const respuesta = await fetch(
        `/api/aprovisionamiento/${casoDetalle.id}/apoyos`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            usuario_id: usuarioId,
            usuarios_apoyo_ids: apoyosSeleccionados,
            usuarios_apoyo_nombres: apoyosSeleccionados.map(
              (id) => usuariosPorId.get(String(id))?.nombre || `Usuario ${id}`
            )
          })
        }
      );

      if (!respuesta.ok) {
        const respuestaError = await respuesta.json().catch(() => ({}));
        throw new Error(
          respuestaError.error
            || `No se pudieron actualizar los apoyos (${respuesta.status}).`
        );
      }

      setEditandoApoyos(false);
      await Promise.all([
        abrirDetalleCaso(casoDetalle.id),
        cargarCasos()
      ]);
    } catch (errorApoyos) {
      console.error("Error actualizando apoyos del caso:", errorApoyos);
      setErrorGestion(
        errorApoyos.message || "No se pudieron actualizar los usuarios de apoyo."
      );
    } finally {
      setGuardandoApoyos(false);
    }
  }

  async function reabrirCaso(evento) {
    evento.preventDefault();
    setErrorGestion("");

    if (!casoDetalle?.id) {
      setErrorGestion("No se pudo identificar el caso.");
      return;
    }

    if (String(casoDetalle.estado_id) !== "4") {
      setErrorGestion("Solo se pueden reabrir casos finalizados.");
      return;
    }

    if (!esResponsablePrincipal(casoDetalle)) {
      setErrorGestion(
        "Solo el responsable principal puede reabrir este caso."
      );
      return;
    }

    const justificacion = justificacionReapertura.trim();

    if (!justificacion) {
      setErrorGestion(
        "Debe indicar una justificación para reabrir el caso."
      );
      return;
    }

    setReabriendoCaso(true);

    try {
      const usuarioGuardado = JSON.parse(
        localStorage.getItem("usuario") || "{}"
      );

      const token = usuarioGuardado.token;

      if (!token) {
        throw new Error(
          "No se encontró una sesión válida. Inicie sesión nuevamente."
        );
      }

      const respuesta = await fetch(
        `/api/aprovisionamiento/${casoDetalle.id}/reabrir`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            justificacion
          })
        }
      );

      if (!respuesta.ok) {
        const respuestaError = await respuesta.json().catch(() => ({}));

        throw new Error(
          respuestaError.error ||
          `No se pudo reabrir el caso (${respuesta.status}).`
        );
      }

      setMostrarReapertura(false);
      setJustificacionReapertura("");

      await Promise.all([
        abrirDetalleCaso(casoDetalle.id),
        cargarCasos()
      ]);

    } catch (errorReapertura) {
      console.error("Error reabriendo caso:", errorReapertura);

      setErrorGestion(
        errorReapertura.message || "No se pudo reabrir el caso."
      );
    } finally {
      setReabriendoCaso(false);
    }
  }

  function cerrarDetalleCaso() {
    detalleSolicitudId.current += 1;
    setMostrarDetalle(false);
    setCasoDetalle(null);
    setCargandoDetalle(false);
    setBusquedaApoyosDetalle("");
    setApoyosSeleccionados([]);
    setEditandoApoyos(false);
    setPlataformasDetalleSeleccionadas([]);
    setBusquedaPlataformas("");
    setEditandoPlataformas(false);
    setHistorialDetalle([]);

    // Limpiar el formulario de reapertura.
    setMostrarReapertura(false);
    setJustificacionReapertura("");

    // Limpiar mensajes anteriores.
    setErrorGestion("");
    setErrorDetalle("");
    setErrorHistorial("");
  }

  function obtenerAsignacionesDetalle(caso) {
    const filas = obtenerLista(caso.asignaciones);
    if (filas.length > 0) {
      return filas;
    }

    const principalId = caso.usuario_principal_id ?? caso.agente_principal_id;
    const idsApoyo = obtenerIdsAsignados(caso).filter(
      (id) => String(id) !== String(principalId)
    );
    return [
      ...(principalId
        ? [{ usuario_id: principalId, es_principal: true }]
        : []),
      ...idsApoyo.map((usuarioId) => ({
        usuario_id: usuarioId,
        es_principal: false
      }))
    ];
  }

  function obtenerApoyosAsignadosDetalle(caso) {
    const usuarioPrincipalId = obtenerUsuarioPrincipalId(caso);
    const idsIncluidos = new Set();

    return obtenerAsignacionesDetalle(caso)
      .filter((asignacion, indice) => {
        const usuarioId = asignacion.usuario_id
          ?? asignacion.usuarioId
          ?? asignacion.id;
        const esPrincipal = asignacion.es_principal
          ?? asignacion.esPrincipal
          ?? indice === 0;
        if (
          esPrincipal
          || usuarioId === undefined
          || usuarioId === null
          || String(usuarioId) === String(usuarioPrincipalId)
          || idsIncluidos.has(String(usuarioId))
        ) {
          return false;
        }
        idsIncluidos.add(String(usuarioId));
        return true;
      })
      .map((asignacion) =>
        String(asignacion.usuario_id ?? asignacion.usuarioId ?? asignacion.id)
      );
  }

  function iniciarEdicionApoyos() {
    setApoyosSeleccionados(obtenerApoyosAsignadosDetalle(casoDetalle));
    setBusquedaApoyosDetalle("");
    setErrorGestion("");
    setEditandoApoyos(true);
  }

  function cancelarEdicionApoyos() {
    setApoyosSeleccionados(obtenerApoyosAsignadosDetalle(casoDetalle));
    setBusquedaApoyosDetalle("");
    setErrorGestion("");
    setEditandoApoyos(false);
  }

  function obtenerPlataformasDetalle(caso) {
    const ids = obtenerLista(caso.plataformas_ids);
    if (ids.length > 0) return ids;
    return obtenerLista(caso.plataformas).map((plataforma) =>
      typeof plataforma === "object" ? plataforma.id : plataforma
    );
  }

  function iniciarEdicionPlataformas() {
    const ids = obtenerPlataformasDetalle(casoDetalle)
      .filter((id) => id !== undefined && id !== null && id !== "")
      .map(String);
    setPlataformasDetalleSeleccionadas([...new Set(ids)]);
    setBusquedaPlataformas("");
    setErrorGestion("");
    setEditandoPlataformas(true);
  }

  function cancelarEdicionPlataformas() {
    const ids = obtenerPlataformasDetalle(casoDetalle)
      .filter((id) => id !== undefined && id !== null && id !== "")
      .map(String);
    setPlataformasDetalleSeleccionadas([...new Set(ids)]);
    setBusquedaPlataformas("");
    setErrorGestion("");
    setEditandoPlataformas(false);
  }

  function obtenerUsuariosTabla(caso) {
    const asignaciones = obtenerLista(caso.asignaciones);
    const principalAsignado = asignaciones.find(
      (asignacion) => asignacion.es_principal ?? asignacion.esPrincipal
    );
    const principalId = principalAsignado?.usuario_id
      ?? principalAsignado?.usuarioId
      ?? caso.usuario_principal_id
      ?? caso.agente_principal_id
      ?? obtenerIdsAsignados(caso)[0];

    let apoyosIds;
    if (asignaciones.length > 0) {
      apoyosIds = asignaciones
        .filter((asignacion) => !(asignacion.es_principal ?? asignacion.esPrincipal))
        .map((asignacion) => asignacion.usuario_id ?? asignacion.usuarioId ?? asignacion.id);
    } else {
      const listaApoyos = obtenerLista(
        caso.usuarios_apoyo_ids ?? caso.agentes_apoyo_ids
      );
      apoyosIds = listaApoyos.length > 0
        ? listaApoyos
        : obtenerIdsAsignados(caso).filter(
          (id) => String(id) !== String(principalId)
        );
    }

    return {
      principal: principalId
        ? nombreUsuario(principalId)
        : "—",
      apoyos: apoyosIds.length > 0
        ? apoyosIds.map((id) => nombreUsuario(id)).join(", ")
        : "—"
    };
  }

  function exportarCasosExcel() {
    try {
      const filas = casosFiltrados.map((caso) => {
        const usuariosCaso = obtenerUsuariosTabla(caso);
        return {
          Número: caso.numero_caso || `Caso ${caso.id}`,
          "Tipo de caso":
            caso.tipo_caso || caso.tipo_caso_nombre || caso.tipo_caso_id || "—",
          Origen: caso.origen || caso.origen_nombre || caso.origen_id || "—",
          Referencia: [
            caso.referencia_tipo || caso.referencia_tipo_id || "—",
            caso.referencia_valor
          ].filter(Boolean).join(" · "),
          Estado:
            caso.estado || caso.estado_nombre || caso.estado_id || "—",
          "Responsable principal": usuariosCaso.principal,
          "Usuarios de apoyo": usuariosCaso.apoyos,
          Apertura: mostrarFecha(caso.fecha_apertura),
          Cierre: mostrarFecha(caso.fecha_cierre)
        };
      });

      const hoja = XLSX.utils.json_to_sheet(filas);
      hoja["!cols"] = [
        { wch: 16 },
        { wch: 30 },
        { wch: 22 },
        { wch: 28 },
        { wch: 20 },
        { wch: 28 },
        { wch: 44 },
        { wch: 22 },
        { wch: 22 }
      ];

      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, "Casos");
      const hoy = new Date();
      const fecha = [
        hoy.getFullYear(),
        String(hoy.getMonth() + 1).padStart(2, "0"),
        String(hoy.getDate()).padStart(2, "0")
      ].join("-");
      XLSX.writeFile(libro, `Aprovisionamiento_${fecha}.xlsx`);
    } catch (errorExportacion) {
      console.error("Error exportando casos de Aprovisionamiento:", errorExportacion);
      setError("No se pudo exportar la lista de casos a Excel.");
    }
  }

  function cambiarApoyoSeleccionado(usuarioId) {
    const id = String(usuarioId);
    setApoyosSeleccionados((actuales) => {
      const unicos = [...new Set(actuales.map(String))];
      return unicos.includes(id)
        ? unicos.filter((seleccionado) => seleccionado !== id)
        : [...unicos, id];
    });
    setErrorGestion("");
  }

  const puedeEditarApoyos = Boolean(
    casoDetalle
    && String(casoDetalle.estado_id) !== "4"
    && esResponsablePrincipal(casoDetalle)
  );
  const puedeEditarPlataformas = Boolean(
    casoDetalle && puedeEditarPlataformasCaso(casoDetalle)
  );
  const plataformasAsignadasDetalle = casoDetalle
    ? [...new Set(
      obtenerPlataformasDetalle(casoDetalle)
        .filter((id) => id !== undefined && id !== null && id !== "")
        .map(String)
    )]
    : [];
  const asignacionesDetalle = casoDetalle
    ? obtenerAsignacionesDetalle(casoDetalle)
    : [];
  const asignacionPrincipalDetalle = asignacionesDetalle.find(
    (asignacion) => asignacion.es_principal ?? asignacion.esPrincipal
  ) || asignacionesDetalle[0];
  const usuarioPrincipalDetalleId = asignacionPrincipalDetalle?.usuario_id
    ?? asignacionPrincipalDetalle?.usuarioId
    ?? asignacionPrincipalDetalle?.id
    ?? casoDetalle?.usuario_principal_id
    ?? casoDetalle?.agente_principal_id;
  const nombreResponsableDetalle = asignacionPrincipalDetalle?.nombre
    || (usuarioPrincipalDetalleId
      ? nombreUsuario(usuarioPrincipalDetalleId)
      : "—");
  const apoyosAsignadosDetalle = casoDetalle
    ? obtenerApoyosAsignadosDetalle(casoDetalle)
    : [];
  const nombresAsignadosPorId = new Map(
    asignacionesDetalle.map((asignacion) => {
      const usuarioId = asignacion.usuario_id
        ?? asignacion.usuarioId
        ?? asignacion.id;
      return [
        String(usuarioId),
        asignacion.nombre || nombreUsuario(usuarioId)
      ];
    })
  );
  const estadoDetalleNombre = casoDetalle
    ? casoDetalle.estado
      || casoDetalle.estado_nombre
      || nombreCatalogo(nombresCatalogos.estados, casoDetalle.estado_id)
    : "";
  const coloresEstadoDetalle = obtenerColoresEstadoDetalle(estadoDetalleNombre);
  const historialOrdenado = [...historialDetalle].sort(compararMovimientos);

  return (
    <section style={estilos.pagina}>
      <header style={estilos.encabezado}>
        <div>
          <h1 style={estilos.titulo}>Aprovisionamiento</h1>
          <p style={{ marginTop: 6, color: "#dbeafe" }}>
            Casos abiertos y en gestión
          </p>
        </div>
        <button
          type="button"
          style={estilos.botonPrincipal}
          onClick={abrirModal}
        >
          + Nuevo Caso
        </button>
      </header>

      <div style={{ ...estilos.panel, marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap"
          }}
        >
          <div>
            <strong>{casos.length}</strong>
            <span> casos registrados · </span>
            <strong>{casosPendientes}</strong>
            <span> pendientes</span>
          </div>
          <div
            style={{
              display: "flex",
              gap: 8,
              flex: "1 1 320px",
              maxWidth: 760,
              flexWrap: "wrap"
            }}
          >
            <input
              type="search"
              aria-label="Buscar casos"
              placeholder="Buscar por número, tipo, origen o estado"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              style={{ ...estilos.campo, flex: "1 1 260px" }}
            />
            <button
              type="button"
              style={estilos.botonSecundario}
              onClick={exportarCasosExcel}
              disabled={casosFiltrados.length === 0}
            >
              Exportar Excel
            </button>
            <button
              type="button"
              style={estilos.botonSecundario}
              onClick={cargarCasos}
              disabled={cargando}
            >
              {cargando ? "Cargando..." : "Actualizar"}
            </button>
          </div>
        </div>
      </div>

      {error && !mostrarModal && (
        <div
          role="alert"
          style={{
            marginBottom: 16,
            padding: 9,
            border: "1px solid #fecaca",
            borderRadius: 8,
            background: "#fef2f2",
            color: "#991b1b"
          }}
        >
          {error}
        </div>
      )}

      <div style={estilos.panel}>
        {cargando && casos.length === 0 ? (
          <p role="status">Cargando casos...</p>
        ) : error && casos.length === 0 ? (
          <p>No fue posible mostrar los casos. Use “Actualizar” para intentar de nuevo.</p>
        ) : casosFiltrados.length === 0 ? (
          <p>{busqueda ? "No hay casos que coincidan con la búsqueda." : "Aún no hay casos registrados."}</p>
        ) : (
          <div style={estilos.tablaContenedor}>
            <table style={estilos.tabla}>
              <thead>
                <tr>
                  <th style={estilos.th}>Número</th>
                  <th style={estilos.th}>Tipo de caso</th>
                  <th style={estilos.th}>Origen</th>
                  <th style={estilos.th}>Referencia</th>
                  <th style={estilos.th}>Estado</th>
                  <th style={estilos.th}>Responsable principal</th>
                  <th style={estilos.th}>Usuarios de apoyo</th>
                  <th style={estilos.th}>Apertura</th>
                  <th style={estilos.th}>Cierre</th>
                </tr>
              </thead>
              <tbody>
                {casosFiltrados.map((caso) => (
                  <tr key={caso.id}>
                    <td style={{ ...estilos.td, fontWeight: 700, whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        onClick={() => abrirDetalleCaso(caso.id)}
                        style={{
                          padding: 0,
                          border: 0,
                          background: "transparent",
                          color: "#1d4ed8",
                          font: "inherit",
                          fontWeight: 700,
                          textDecoration: "underline",
                          cursor: "pointer"
                        }}
                        aria-label={`Ver detalle del caso ${caso.numero_caso || caso.id}`}
                      >
                        {caso.numero_caso || `Caso ${caso.id}`}
                      </button>
                    </td>
                    <td style={estilos.td}>
                      {caso.tipo_caso || caso.tipo_caso_nombre || caso.tipo_caso_id || "—"}
                    </td>
                    <td style={estilos.td}>
                      {caso.origen || caso.origen_nombre || caso.origen_id || "—"}
                    </td>
                    <td style={estilos.td}>
                      {caso.referencia_tipo || caso.referencia_tipo_id || "—"}
                      {caso.referencia_valor ? ` · ${caso.referencia_valor}` : ""}
                    </td>
                    <td style={estilos.td}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "4px 9px",
                          borderRadius: 999,
                          background: caso.estado === "Finalizado" ? "#dcfce7" : "#dbeafe",
                          color: caso.estado === "Finalizado" ? "#166534" : "#1e40af",
                          fontSize: 12,
                          fontWeight: 700,
                          whiteSpace: "nowrap"
                        }}
                      >
                        {caso.estado || caso.estado_nombre || caso.estado_id || "—"}
                      </span>
                    </td>
                    <td style={{ ...estilos.td, minWidth: 170 }}>
                      {obtenerUsuariosTabla(caso).principal}
                    </td>
                    <td style={{ ...estilos.td, minWidth: 190 }}>
                      {obtenerUsuariosTabla(caso).apoyos}
                    </td>
                    <td style={{ ...estilos.td, whiteSpace: "nowrap" }}>
                      {mostrarFecha(caso.fecha_apertura)}
                    </td>
                    <td style={{ ...estilos.td, whiteSpace: "nowrap" }}>
                      {mostrarFecha(caso.fecha_cierre)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {mostrarDetalle && (
        <div
          className="modal-overlay"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) cerrarDetalleCaso();
          }}
        >
          <section
            className="modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="aprovisionamiento-detalle-title"
            style={{
              boxSizing: "border-box",
              width: "min(1080px, 96vw)",
              maxWidth: 1080,
              maxHeight: "calc(100vh - 24px)",
              padding: 16,
              overflowX: "hidden",
              overflowY: "auto",
              overscrollBehavior: "contain",
              textAlign: "left"
            }}
          >
            <div
              style={{
                position: "sticky",
                top: 0,
                zIndex: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "8px 16px",
                margin: "-16px -16px 12px",
                padding: "10px 16px",
                borderBottom: "1px solid #e2e8f0",
                background: "#fff"
              }}
            >
              <div style={{ minWidth: 0, flex: "1 1 260px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 8
                  }}
                >
                  <h2
                    id="aprovisionamiento-detalle-title"
                    style={{
                      margin: 0,
                      color: "#1e3a5f",
                      fontSize: 21,
                      fontWeight: 750,
                      letterSpacing: "-0.3px"
                    }}
                  >
                    {casoDetalle?.numero_caso || "Detalle del caso"}
                  </h2>
                  {casoDetalle && (
                    <span
                      style={{
                        padding: "3px 9px",
                        borderRadius: 999,
                        background: coloresEstadoDetalle.fondo,
                        color: coloresEstadoDetalle.color,
                        fontSize: 12,
                        fontWeight: 700,
                        lineHeight: 1.4
                      }}
                    >
                      {estadoDetalleNombre}
                    </span>
                  )}
                  {casoDetalle?.reabierto && (
                    <span
                      style={{
                        padding: "3px 9px",
                        borderRadius: 999,
                        background: "#ccfbf1",
                        color: "#0f766e",
                        fontSize: 12,
                        fontWeight: 700,
                        lineHeight: 1.4
                      }}
                    >
                      Reabierto
                    </span>
                  )}
                </div>
                {casoDetalle && (
                  <div style={{ marginTop: 4, color: "#475569", fontSize: 13 }}>
                    Responsable principal:{" "}
                    <strong style={{ color: "#1f2937" }}>
                      {nombreResponsableDetalle}
                    </strong>
                  </div>
                )}
              </div>
              <button
                type="button"
                style={estilos.botonDetalleSecundario}
                onClick={cerrarDetalleCaso}
              >
                Cerrar
              </button>
            </div>

            {cargandoDetalle && <p role="status">Cargando detalle del caso...</p>}

            {errorDetalle && (
              <div
                role="alert"
                style={{
                  marginBottom: 14,
                  padding: 12,
                  borderRadius: 8,
                  background: "#fef2f2",
                  color: "#991b1b"
                }}
              >
                {errorDetalle}
              </div>
            )}

            {casoDetalle && (
              <>
                <section style={{ ...estilos.panel, padding: 14, marginBottom: 10 }}>
                  <h3 style={{ margin: "0 0 10px", color: "#1e3a5f", fontSize: 15 }}>
                    Información general
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                      gap: "8px 10px"
                    }}
                  >
                    <div>
                      <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>Tipo</div>
                      <div style={{ fontSize: 14, overflowWrap: "anywhere" }}>
                        {casoDetalle.tipo_caso
                          || nombreCatalogo(nombresCatalogos.tiposCaso, casoDetalle.tipo_caso_id)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>Origen</div>
                      <div style={{ fontSize: 14, overflowWrap: "anywhere" }}>
                        {casoDetalle.origen
                          || nombreCatalogo(nombresCatalogos.origenes, casoDetalle.origen_id)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>Referencia</div>
                      <div style={{ fontSize: 14, overflowWrap: "anywhere" }}>
                        {casoDetalle.referencia_tipo
                          || nombreCatalogo(
                            nombresCatalogos.referencias,
                            casoDetalle.referencia_tipo_id
                          )}
                        {casoDetalle.referencia_valor
                          ? ` · ${casoDetalle.referencia_valor}`
                          : ""}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>
                        Fecha de apertura
                      </div>
                      <div style={{ fontSize: 14 }}>{mostrarFecha(casoDetalle.fecha_apertura)}</div>
                    </div>
                    <div>
                      <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>
                        Fecha de cierre
                      </div>
                      <div style={{ fontSize: 14 }}>{mostrarFecha(casoDetalle.fecha_cierre)}</div>
                    </div>
                    <div>
                      <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>
                        Creado por
                      </div>
                      <div style={{ fontSize: 14, overflowWrap: "anywhere" }}>
                        {casoDetalle.creado_por
                          ? nombreUsuario(casoDetalle.creado_por)
                          : "—"}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>Activo</div>
                      <div style={{ fontSize: 14 }}>
                        {casoDetalle.activo === undefined
                          ? "—"
                          : casoDetalle.activo
                            ? "Sí"
                            : "No"}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>
                      Observación de apertura
                    </div>
                    <p
                      style={{
                        marginTop: 3,
                        fontSize: 13,
                        lineHeight: 1.45,
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere"
                      }}
                    >
                      {casoDetalle.observacion_apertura || "—"}
                    </p>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <div style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>
                      Solución aplicada
                    </div>
                    <p
                      style={{
                        marginTop: 3,
                        fontSize: 13,
                        lineHeight: 1.45,
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere"
                      }}
                    >
                      {casoDetalle.solucion_aplicada || "—"}
                    </p>
                  </div>
                </section>

                <section style={{ ...estilos.panel, padding: 14, marginBottom: 10 }}>
                  <h3 style={{ margin: "0 0 8px", color: "#1e3a5f", fontSize: 15 }}>
                    Responsable y usuarios de apoyo
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 8
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 7 }}>
                      <span style={{ color: "#64748b", fontSize: 12, fontWeight: 650 }}>
                        Responsable principal
                      </span>
                      <span
                        style={{
                          ...estilos.chipDetalle,
                          borderColor: "#bfdbfe",
                          background: "#eff6ff",
                          color: "#1e3a5f",
                          fontWeight: 650
                        }}
                      >
                        {nombreResponsableDetalle}
                      </span>
                    </div>
                    {puedeEditarApoyos && !editandoApoyos && (
                      <button
                        type="button"
                        style={estilos.botonDetalleSecundario}
                        onClick={iniciarEdicionApoyos}
                      >
                        Editar apoyos
                      </button>
                    )}
                  </div>
                  {!editandoApoyos && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 6,
                        marginTop: 8
                      }}
                    >
                      <span style={{ color: "#64748b", fontSize: 12, fontWeight: 650 }}>
                        Usuarios de apoyo
                      </span>
                      {apoyosAsignadosDetalle.length > 0
                        ? apoyosAsignadosDetalle.map((usuarioId) => (
                          <span key={usuarioId} style={estilos.chipDetalle}>
                            {nombresAsignadosPorId.get(usuarioId) || nombreUsuario(usuarioId)}
                          </span>
                        ))
                        : <span style={{ color: "#64748b", fontSize: 13 }}>Ninguno asignado</span>}
                    </div>
                  )}
                  {puedeEditarApoyos && editandoApoyos && (
                    <form
                      onSubmit={guardarApoyosCaso}
                      style={{ marginTop: 10 }}
                    >
                      <SelectorUsuarios
                        titulo="Usuarios de apoyo"
                        idPrefix="detalle-apoyos"
                        usuarios={usuariosApoyoDisponibles}
                        seleccionadas={apoyosSeleccionados}
                        busqueda={busquedaApoyosDetalle}
                        onBusquedaChange={setBusquedaApoyosDetalle}
                        onToggle={cambiarApoyoSeleccionado}
                        onRemove={cambiarApoyoSeleccionado}
                        multiple
                        disabled={guardandoApoyos}
                      />
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        <button
                          type="button"
                          style={estilos.botonDetalleSecundario}
                          onClick={cancelarEdicionApoyos}
                          disabled={guardandoApoyos}
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          style={{
                            ...estilos.botonDetallePrincipal,
                            opacity: guardandoApoyos ? 0.7 : 1
                          }}
                          disabled={
                            guardandoApoyos
                            || actualizandoEstado
                            || guardandoIntervencion
                          }
                        >
                          {guardandoApoyos ? "Guardando..." : "Guardar apoyos"}
                        </button>
                      </div>
                    </form>
                  )}
                </section>

                <section style={{ ...estilos.panel, padding: 14, marginBottom: 10 }}>
                  <h3 style={{ margin: "0 0 8px", color: "#1e3a5f", fontSize: 15 }}>
                    Plataformas asociadas
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 8
                    }}
                  >
                    <div
                      role="group"
                      aria-label="Plataformas asociadas"
                      style={{ display: "flex", flexWrap: "wrap", gap: 6, minWidth: 0 }}
                    >
                      {!editandoPlataformas && (
                        plataformasAsignadasDetalle.length > 0
                          ? plataformasAsignadasDetalle.map((plataformaId) => (
                            <span
                              key={plataformaId}
                              style={{
                                ...estilos.chipDetalle,
                                borderColor: "#c7d2fe",
                                background: "#eef2ff",
                                color: "#3730a3"
                              }}
                            >
                              {nombreCatalogo(nombresCatalogos.plataformas, plataformaId)}
                            </span>
                          ))
                          : <span style={{ color: "#64748b", fontSize: 13 }}>Ninguna asociada</span>
                      )}
                    </div>
                    {puedeEditarPlataformas && !editandoPlataformas && (
                      <button
                        type="button"
                        style={estilos.botonDetalleSecundario}
                        onClick={iniciarEdicionPlataformas}
                      >
                        Editar plataformas
                      </button>
                    )}
                  </div>
                  {puedeEditarPlataformas && editandoPlataformas && (
                    <form
                      onSubmit={guardarPlataformasCaso}
                      style={{ marginTop: 10 }}
                    >
                      <SelectorPlataformas
                        titulo="Plataformas asociadas"
                        idPrefix="detalle-plataformas"
                        plataformas={plataformas}
                        seleccionadas={plataformasDetalleSeleccionadas}
                        busqueda={busquedaPlataformas}
                        onBusquedaChange={setBusquedaPlataformas}
                        onToggle={cambiarPlataformaDetalle}
                        disabled={guardandoPlataformas}
                      />
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                        <button
                          type="button"
                          style={estilos.botonDetalleSecundario}
                          onClick={cancelarEdicionPlataformas}
                          disabled={guardandoPlataformas}
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          style={{
                            ...estilos.botonDetallePrincipal,
                            opacity: guardandoPlataformas ? 0.7 : 1
                          }}
                          disabled={
                            guardandoPlataformas
                            || guardandoApoyos
                            || actualizandoEstado
                            || guardandoIntervencion
                          }
                        >
                          {guardandoPlataformas
                            ? "Guardando..."
                            : "Guardar plataformas"}
                        </button>
                      </div>
                    </form>
                  )}
                </section>

                <section style={{ ...estilos.panel, padding: 14, marginBottom: 10 }}>
                  <h3 style={{ margin: "0 0 10px", color: "#1e3a5f", fontSize: 15 }}>
                    Gestión del caso
                  </h3>

                  {errorGestion && (
                    <div
                      role="alert"
                      style={{
                        marginBottom: 10,
                        padding: 8,
                        borderRadius: 7,
                        background: "#fef2f2",
                        color: "#991b1b"
                      }}
                    >
                      {errorGestion}
                    </div>
                  )}

                  {String(casoDetalle.estado_id) !== "4" ? (
                    <>

                      <form
                        onSubmit={actualizarEstadoCaso}
                        style={{ marginBottom: 12 }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-end",
                            gap: 8,
                            flexWrap: "wrap",
                            marginBottom: 8
                          }}
                        >
                          <div style={{ ...estilos.grupoCampo, flex: "1 1 240px", marginBottom: 0 }}>
                            <label
                              htmlFor="estado-caso"
                              style={{ ...estilos.etiqueta, marginBottom: 3, fontSize: 13 }}
                            >
                              Estado
                            </label>
                            <select
                              id="estado-caso"
                              value={estadoSeleccionado}
                              onChange={(evento) => {
                                setEstadoSeleccionado(evento.target.value);
                                setErrorGestion("");
                              }}
                              style={{ ...estilos.campo, minHeight: 36, padding: "6px 9px", fontSize: 14 }}
                              required
                            >
                              <option value="">Seleccione un estado</option>
                              {estados.map((estado) => (
                                <option key={estado.id} value={estado.id}>
                                  {estado.nombre}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {estados.some(
                          (estado) =>
                            String(estado.id) === String(estadoSeleccionado)
                            && estado.nombre === "Finalizado"
                        ) && (
                          <div style={{ ...estilos.grupoCampo, marginBottom: 10 }}>
                            <label
                              htmlFor="solucion-aplicada-caso"
                              style={{ ...estilos.etiqueta, marginBottom: 3, fontSize: 13 }}
                            >
                              Solución aplicada *
                            </label>
                            <textarea
                              id="solucion-aplicada-caso"
                              value={solucionAplicada}
                              onChange={(evento) => {
                                setSolucionAplicada(evento.target.value);
                                setErrorGestion("");
                              }}
                              style={{
                                ...estilos.campo,
                                minHeight: 76,
                                resize: "vertical"
                              }}
                              maxLength={5000}
                              placeholder="Describa la solución aplicada para resolver el caso..."
                              required
                            />
                          </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                          <button
                            type="submit"
                            style={{
                              ...estilos.botonDetallePrincipal,
                              opacity: actualizandoEstado ? 0.7 : 1
                            }}
                            disabled={
                              actualizandoEstado
                              || guardandoIntervencion
                              || !estadoSeleccionado
                              || estados.length === 0
                            }
                          >
                            {actualizandoEstado ? "Actualizando..." : "Actualizar estado"}
                          </button>
                        </div>
                      </form>

                      <form onSubmit={registrarIntervencion}>
                        <div style={{ ...estilos.grupoCampo, marginBottom: 8 }}>
                          <label
                            htmlFor="intervencion-caso"
                            style={{ ...estilos.etiqueta, marginBottom: 3, fontSize: 13 }}
                          >
                            Registrar intervención
                          </label>
                          <textarea
                            id="intervencion-caso"
                            value={observacionIntervencion}
                            onChange={(evento) => setObservacionIntervencion(evento.target.value)}
                            style={{
                              ...estilos.campo,
                              minHeight: 76,
                              resize: "vertical"
                            }}
                            maxLength={5000}
                            placeholder="Describa la gestión realizada..."
                            required
                          />
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                          <button
                            type="submit"
                            style={{
                              ...estilos.botonDetallePrincipal,
                              opacity: guardandoIntervencion ? 0.7 : 1
                            }}
                            disabled={
                              guardandoIntervencion
                              || actualizandoEstado
                              || !observacionIntervencion.trim()
                            }
                          >
                            {guardandoIntervencion
                              ? "Registrando..."
                              : "Guardar intervención"}
                          </button>
                        </div>
                      </form>

                    </>

                  ) : (

                  <div>
                    <div
                      style={{
                        padding: 12,
                        borderRadius: 8,
                        background: "#f1f5f9",
                        border: "1px solid #cbd5e1",
                        marginBottom: 12
                      }}
                    >
                      <strong style={{ color: "#334155" }}>
                        Caso finalizado
                      </strong>

                      <p style={{ margin: "5px 0 0", color: "#475569", fontSize: 13, lineHeight: 1.45 }}>
                        Este caso se encuentra cerrado. No se permiten cambios de estado,
                        intervenciones ni modificaciones de usuarios de apoyo o plataformas
                        hasta que sea reabierto.
                      </p>
                    </div>

                    {esResponsablePrincipal(casoDetalle) ? (
                      <>
                        {!mostrarReapertura ? (
                          <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              style={estilos.botonDetallePrincipal}
                              onClick={() => {
                                setMostrarReapertura(true);
                                setErrorGestion("");
                              }}
                            >
                              Reabrir caso
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={reabrirCaso}>
                            <div style={{ ...estilos.grupoCampo, marginBottom: 10 }}>
                              <label
                                htmlFor="justificacion-reapertura"
                                style={{ ...estilos.etiqueta, marginBottom: 3, fontSize: 13 }}
                              >
                                Justificación de reapertura *
                              </label>

                              <textarea
                                id="justificacion-reapertura"
                                value={justificacionReapertura}
                                onChange={(evento) =>
                                  setJustificacionReapertura(evento.target.value)
                                }
                                style={{
                                  ...estilos.campo,
                                  minHeight: 76,
                                  resize: "vertical"
                                }}
                                maxLength={5000}
                                placeholder="Explique por qué es necesario reabrir el caso..."
                                required
                              />
                            </div>

                            <div
                              style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: 8
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setMostrarReapertura(false);
                                  setJustificacionReapertura("");
                                  setErrorGestion("");
                                }}
                                disabled={reabriendoCaso}
                                style={estilos.botonDetalleSecundario}
                              >
                                Cancelar
                              </button>

                              <button
                                type="submit"
                                style={estilos.botonDetallePrincipal}
                                disabled={
                                  reabriendoCaso
                                  || !justificacionReapertura.trim()
                                }
                              >
                                {reabriendoCaso
                                  ? "Reabriendo..."
                                  : "Confirmar reapertura"}
                              </button>
                            </div>
                          </form>
                        )}
                      </>
                    ) : (
                      <p style={{ color: "#64748b", fontSize: 14 }}>
                        Únicamente el responsable principal puede reabrir este caso.
                      </p>
                    )}
                  </div>
                )}
                </section>

                <section style={{ ...estilos.panel, padding: 14 }}>
                  <h3 style={{ margin: "0 0 8px", color: "#1e3a5f", fontSize: 15 }}>
                    Historial de movimientos
                  </h3>
                  {errorHistorial ? (
                    <p role="alert" style={{ color: "#991b1b" }}>{errorHistorial}</p>
                  ) : historialOrdenado.length === 0 ? (
                    <p>No hay movimientos registrados para este caso.</p>
                  ) : (
                    <ol
                      aria-label="Movimientos del caso en orden cronológico"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        margin: 0,
                        padding: 0,
                        listStyle: "none"
                      }}
                    >
                      {historialOrdenado.map((movimiento, indice) => {
                        const tipo = clasificarMovimiento(movimiento);
                        return (
                          <li
                            key={movimiento.id ?? `${movimiento.fecha}-${indice}`}
                            style={{
                              position: "relative",
                              display: "grid",
                              gridTemplateColumns: "16px minmax(0, 1fr)",
                              gap: 8,
                              minWidth: 0,
                              paddingBottom: indice < historialOrdenado.length - 1 ? 8 : 0
                            }}
                          >
                            {indice < historialOrdenado.length - 1 && (
                              <span
                                aria-hidden="true"
                                style={{
                                  position: "absolute",
                                  top: 12,
                                  bottom: -1,
                                  left: 6,
                                  width: 2,
                                  background: "#cbd5e1"
                                }}
                              />
                            )}
                            <span
                              aria-hidden="true"
                              style={{
                                position: "relative",
                                zIndex: 1,
                                width: 12,
                                height: 12,
                                marginTop: 4,
                                border: `2px solid ${tipo.color}`,
                                borderRadius: "50%",
                                background: "#fff"
                              }}
                            />
                            <article
                              style={{
                                minWidth: 0,
                                padding: 9,
                                border: "1px solid #e2e8f0",
                                borderLeft: `3px solid ${tipo.color}`,
                                borderRadius: 8,
                                background: "#fff"
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  flexWrap: "wrap",
                                  gap: 6,
                                  marginBottom: 6
                                }}
                              >
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    padding: "2px 7px",
                                    borderRadius: 999,
                                    background: tipo.fondo,
                                    color: tipo.color,
                                    fontSize: 12,
                                    fontWeight: 700
                                  }}
                                >
                                  {tipo.nombre}
                                </span>
                                <time
                                  dateTime={movimiento.fecha || undefined}
                                  style={{ color: "#475569", fontSize: 12 }}
                                >
                                  {mostrarFecha(movimiento.fecha)}
                                </time>
                              </div>
                              {tipo.nombre === "Finalización" && movimiento.accion && (
                                <p style={{ margin: "0 0 4px", color: "#64748b", fontSize: 12 }}>
                                  Acción registrada: {movimiento.accion}
                                </p>
                              )}
                              <p style={{ margin: "0 0 4px", color: "#334155", fontSize: 13 }}>
                                <strong>Usuario:</strong>{" "}
                                {movimiento.usuario_id
                                  ? nombreUsuario(movimiento.usuario_id)
                                  : "—"}
                              </p>
                              <p
                                style={{
                                  margin: 0,
                                  color: "#1f2937",
                                  fontSize: 13,
                                  lineHeight: 1.45,
                                  whiteSpace: "pre-wrap",
                                  overflowWrap: "anywhere"
                                }}
                              >
                                {movimiento.detalle || "—"}
                              </p>
                            </article>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              </>
            )}
          </section>
        </div>
      )}

      {mostrarModal && (
        <div
          className="modal-overlay"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) cerrarModal();
          }}
        >
          <section
            className="modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="aprovisionamiento-modal-title"
            style={{ maxWidth: 760, width: "min(760px, 94vw)", textAlign: "left" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 18
              }}
            >
              <h2 id="aprovisionamiento-modal-title" style={{ margin: 0 }}>
                Crear caso
              </h2>
              <button
                type="button"
                aria-label="Cerrar modal"
                style={estilos.botonSecundario}
                onClick={cerrarModal}
                disabled={guardando}
              >
                Cerrar
              </button>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  marginBottom: 14,
                  padding: 10,
                  borderRadius: 7,
                  background: "#fef2f2",
                  color: "#991b1b"
                }}
              >
                {error}
              </div>
            )}

            {errorUsuarios && (
              <div
                role="alert"
                style={{
                  marginBottom: 14,
                  padding: 10,
                  borderRadius: 7,
                  background: "#fff7ed",
                  color: "#9a3412"
                }}
              >
                {errorUsuarios} No se puede asignar el caso hasta cargar los usuarios.
              </div>
            )}

            <form onSubmit={crearCaso}>
              <section style={{ marginBottom: 18 }}>
                <h3 style={{ margin: "0 0 12px", color: "#334155", fontSize: 16 }}>
                  Información del caso
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                    gap: "0 16px"
                  }}
                >
                  <div style={estilos.grupoCampo}>
                    <label htmlFor="tipo-caso" style={estilos.etiqueta}>Tipo de caso *</label>
                    <select
                      id="tipo-caso"
                      name="tipo_caso_id"
                      value={formulario.tipo_caso_id}
                      onChange={cambiarCampo}
                      style={estilos.campo}
                      required
                    >
                      <option value="">Seleccione un tipo</option>
                      {tiposCaso.map((tipo) => (
                        <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div style={estilos.grupoCampo}>
                    <label htmlFor="origen-caso" style={estilos.etiqueta}>Origen *</label>
                    <select
                      id="origen-caso"
                      name="origen_id"
                      value={formulario.origen_id}
                      onChange={cambiarCampo}
                      style={estilos.campo}
                      required
                    >
                      <option value="">Seleccione un origen</option>
                      {origenes.map((origen) => (
                        <option key={origen.id} value={origen.id}>{origen.nombre}</option>
                      ))}
                    </select>
                  </div>

                  <div style={estilos.grupoCampo}>
                    <label htmlFor="referencia-tipo" style={estilos.etiqueta}>Tipo de referencia</label>
                    <select
                      id="referencia-tipo"
                      name="referencia_tipo_id"
                      value={formulario.referencia_tipo_id}
                      onChange={cambiarCampo}
                      style={estilos.campo}
                    >
                      <option value="">Sin referencia</option>
                      {referencias.map((referencia) => (
                        <option key={referencia.id} value={referencia.id}>
                          {referencia.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={estilos.grupoCampo}>
                    <label htmlFor="referencia-valor" style={estilos.etiqueta}>
                      Número o valor de referencia
                    </label>
                    <input
                      id="referencia-valor"
                      name="referencia_valor"
                      value={formulario.referencia_valor}
                      onChange={cambiarCampo}
                      style={estilos.campo}
                      maxLength={150}
                    />
                  </div>
                </div>
              </section>

              <section style={{ marginBottom: 18 }}>
                <h3 style={{ margin: "0 0 12px", color: "#334155", fontSize: 16 }}>
                  Equipo asignado
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                    gap: "0 16px"
                  }}
                >
                  <SelectorUsuarios
                    titulo="Usuario principal *"
                    idPrefix="crear-responsable"
                    usuarios={usuariosActivosUnicos}
                    seleccionadas={
                      formulario.usuario_principal_id
                        ? [formulario.usuario_principal_id]
                        : []
                    }
                    busqueda={busquedaResponsableCreacion}
                    onBusquedaChange={setBusquedaResponsableCreacion}
                    onToggle={cambiarResponsableCreacion}
                    onRemove={quitarResponsableCreacion}
                    required
                    disabled={usuarios.length === 0}
                  />
                  <SelectorUsuarios
                    titulo="Usuarios de apoyo"
                    idPrefix="crear-apoyos"
                    usuarios={usuariosApoyoCreacion}
                    seleccionadas={formulario.usuarios_apoyo_ids}
                    busqueda={busquedaApoyosCreacion}
                    onBusquedaChange={setBusquedaApoyosCreacion}
                    onToggle={cambiarApoyoCreacion}
                    onRemove={quitarApoyoCreacion}
                    multiple
                    disabled={usuarios.length === 0}
                  />
                </div>
              </section>

              <section style={{ marginBottom: 18 }}>
                <h3 style={{ margin: "0 0 12px", color: "#334155", fontSize: 16 }}>
                  Plataformas asociadas
                </h3>
                <SelectorPlataformas
                  titulo="Buscar y seleccionar plataformas"
                  idPrefix="crear-plataformas"
                  plataformas={plataformas}
                  seleccionadas={formulario.plataformas_ids}
                  busqueda={busquedaPlataformas}
                  onBusquedaChange={setBusquedaPlataformas}
                  onToggle={cambiarPlataformaFormulario}
                />
              </section>

              <section style={{ marginBottom: 18 }}>
                <h3 style={{ margin: "0 0 12px", color: "#334155", fontSize: 16 }}>
                  Observación de apertura
                </h3>
                <div style={estilos.grupoCampo}>
                  <label htmlFor="observacion-apertura" style={estilos.etiqueta}>
                    Observación de apertura *
                  </label>
                  <textarea
                    id="observacion-apertura"
                    name="observacion_apertura"
                    value={formulario.observacion_apertura}
                    onChange={cambiarCampo}
                    style={{ ...estilos.campo, minHeight: 100, resize: "vertical" }}
                    maxLength={5000}
                    required
                  />
                </div>
              </section>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 20
                }}
              >
                <button
                  type="button"
                  style={estilos.botonSecundario}
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    ...estilos.botonPrincipal,
                    opacity: guardando ? 0.7 : 1
                  }}
                  disabled={guardando || usuarios.length === 0}
                >
                  {guardando ? "Creando..." : "Crear Caso"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default Aprovisionamiento;

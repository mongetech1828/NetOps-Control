import { useCallback, useEffect, useMemo, useState } from "react";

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
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState("");
  const [errorCatalogos, setErrorCatalogos] = useState("");
  const [errorUsuarios, setErrorUsuarios] = useState("");
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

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
        const [tipos, listaOrigenes, listaReferencias, listaPlataformas] =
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
            )
          ]);

        if (activo) {
          setTiposCaso(tipos);
          setOrigenes(listaOrigenes);
          setReferencias(listaReferencias);
          setPlataformas(listaPlataformas);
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
        console.log("Usuarios:", usuarios);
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

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  }

  function cambiarLista(evento, nombre) {
    const seleccionados = Array.from(
      evento.target.selectedOptions,
      (opcion) => opcion.value
    );
    setFormulario((actual) => ({ ...actual, [nombre]: seleccionados }));
  }

  function abrirModal() {
    setFormulario(FORMULARIO_VACIO);
    setError(errorCatalogos);
    setMostrarModal(true);
  }

  function cerrarModal() {
    if (guardando) return;
    setMostrarModal(false);
    setFormulario(FORMULARIO_VACIO);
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

  function mostrarUsuariosCaso(caso) {
    const principalId = caso.usuario_principal_id
      ?? caso.agente_principal_id
      ?? obtenerIdsAsignados(caso)[0];
    const ids = obtenerIdsAsignados(caso);
    const apoyos = ids.filter((id) => String(id) !== String(principalId));
    const nombres = [
      principalId ? `Principal: ${nombreUsuario(principalId)}` : null,
      ...apoyos.map((id) => nombreUsuario(id))
    ].filter(Boolean);
    return nombres.length ? nombres.join(", ") : "—";
  }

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
            <strong>{casosFiltrados.length}</strong>
            <span> casos</span>
          </div>
          <div style={{ display: "flex", gap: 8, flex: "1 1 320px", maxWidth: 560 }}>
            <input
              type="search"
              aria-label="Buscar casos"
              placeholder="Buscar por número, tipo, origen o estado"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              style={estilos.campo}
            />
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
            padding: 12,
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
                  <th style={estilos.th}>Usuarios asignados</th>
                  <th style={estilos.th}>Apertura</th>
                </tr>
              </thead>
              <tbody>
                {casosFiltrados.map((caso) => (
                  <tr key={caso.id}>
                    <td style={{ ...estilos.td, fontWeight: 700, whiteSpace: "nowrap" }}>
                      {caso.numero_caso || `Caso ${caso.id}`}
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
                    <td style={{ ...estilos.td, minWidth: 190 }}>
                      {mostrarUsuariosCaso(caso)}
                    </td>
                    <td style={{ ...estilos.td, whiteSpace: "nowrap" }}>
                      {mostrarFecha(caso.fecha_apertura)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
                  <label htmlFor="referencia-valor" style={estilos.etiqueta}>Número o valor de referencia</label>
                  <input
                    id="referencia-valor"
                    name="referencia_valor"
                    value={formulario.referencia_valor}
                    onChange={cambiarCampo}
                    style={estilos.campo}
                    maxLength={150}
                  />
                </div>

                <div style={estilos.grupoCampo}>
                  <label htmlFor="usuario-principal" style={estilos.etiqueta}>Usuario principal *</label>
                  <select
                    id="usuario-principal"
                    name="usuario_principal_id"
                    value={formulario.usuario_principal_id}
                    onChange={cambiarCampo}
                    style={estilos.campo}
                    required
                    disabled={usuarios.length === 0}
                  >
                    <option value="">
                      {usuarios.length ? "Seleccione un usuario" : "Usuarios no disponibles"}
                    </option>
                    {usuarios.map((usuario) => (
                      <option key={usuario.id} value={usuario.id}>
                        {usuario.nombre || usuario.correo || `Usuario ${usuario.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={estilos.grupoCampo}>
                  <label htmlFor="usuarios-apoyo" style={estilos.etiqueta}>Usuarios de apoyo</label>
                  <select
                    id="usuarios-apoyo"
                    multiple
                    value={formulario.usuarios_apoyo_ids}
                    onChange={(evento) => cambiarLista(evento, "usuarios_apoyo_ids")}
                    style={{ ...estilos.campo, minHeight: 88 }}
                    disabled={usuarios.length === 0}
                  >
                    {usuarios
                      .filter((usuario) => String(usuario.id) !== formulario.usuario_principal_id)
                      .map((usuario) => (
                        <option key={usuario.id} value={usuario.id}>
                          {usuario.nombre || usuario.correo || `Usuario ${usuario.id}`}
                        </option>
                      ))}
                  </select>
                  <small style={{ color: "#64748b" }}>
                    Mantenga Ctrl (Windows) o Cmd (Mac) para elegir varios.
                  </small>
                </div>
              </div>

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

              <div style={estilos.grupoCampo}>
                <label htmlFor="plataformas-caso" style={estilos.etiqueta}>Plataformas relacionadas</label>
                <select
                  id="plataformas-caso"
                  multiple
                  value={formulario.plataformas_ids}
                  onChange={(evento) => cambiarLista(evento, "plataformas_ids")}
                  style={{ ...estilos.campo, minHeight: 100 }}
                >
                  {plataformas.map((plataforma) => (
                    <option key={plataforma.id} value={plataforma.id}>
                      {plataforma.nombre}
                    </option>
                  ))}
                </select>
                <small style={{ color: "#64748b" }}>
                  Selección múltiple: Ctrl (Windows) o Cmd (Mac).
                </small>
              </div>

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

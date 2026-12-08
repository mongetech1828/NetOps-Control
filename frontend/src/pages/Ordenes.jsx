import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import HistorialOrdenModal from "../components/HistorialOrdenModal";
import * as XLSX from "xlsx";
import { crearFechaLocal, diasRestantes } from "../utils/fechas";

function Ordenes() {

  const [ordenes, setOrdenes] = useState([]);
  const [actualizandoOrdenes, setActualizandoOrdenes] = useState(false);
  const [filtroOST, setFiltroOST] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [filtroLinea, setFiltroLinea] = useState("");
  const [filtroEvento, setFiltroEvento] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroPeriodoCompromiso, setFiltroPeriodoCompromiso] = useState("");
  const [estados, setEstados] = useState([]);
  const [tiposServicio, setTiposServicio] = useState([]);
  const [transporte, setTransporte] = useState([]);
  const [ordenEditando, setOrdenEditando] = useState(null);
  const [historialOrden, setHistorialOrden] = useState([]);
  const [ordenHistorial, setOrdenHistorial] = useState(null); 
  const [mostrarHistorialOrden, setMostrarHistorialOrden] = useState(false);
  const [reingresoPendiente, setReingresoPendiente] = useState(null);
  const [estadoReingreso, setEstadoReingreso] = useState("");
  const [filtroDashboard, setFiltroDashboard] = useState("");
  const [tecnicos, setTecnicos] = useState([]);
  const [
    tecnicosSeleccionados,
    setTecnicosSeleccionados
  ] = useState([]);
  const [mostrarTecnicos, setMostrarTecnicos] = useState(false);  
  const formularioVacio ={
    tipo_registro: "OST",
    numero_ost: "",
    numero_linea: "",
    cliente: "",
    evento_agil: "",
    tipo_servicio_id: "",
    transporte_id: "",
    estado_id: "",
    fecha_recepcion: "",
    observaciones: "",
    ivc: "",
    uc: "",
    fo: "",
    crc: ""
  };
  const [formData, setFormData] = useState(formularioVacio);
  const prioridadCalculada = calcularPrioridad();

  useEffect(() => {
    cargarOrdenes();
    cargarEstados();
    cargarTiposServicio();
    cargarTransporte();
    cargarTecnicos();
  }, []);

  // Función para formatear la fecha en formato YYYY-MM-DD
  function formatearFechaDB(fecha) {

    const anio = fecha.getFullYear();

    const mes = String(
      fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
      fecha.getDate()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
  }

  // Función para formatear la fecha y hora en formato YYYY-MM-DD HH:MM:SS
  function formatearFechaHoraDB(fecha) {

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    const horas = String(
      fecha.getHours()
    ).padStart(2, "0");
    const minutos = String(
      fecha.getMinutes()
    ).padStart(2, "0");
    const segundos = String(
      fecha.getSeconds()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia} ${horas}:${minutos}:${segundos}`;
  }

  function formatearFechaHoraInput(fechaTexto) {

    if (!fechaTexto) {
      return "";
    }

    const fecha = new Date(fechaTexto);
    const anio = fecha.getFullYear();

    const mes = String(
      fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
      fecha.getDate()
    ).padStart(2, "0");

    const horas = String(
      fecha.getHours()
    ).padStart(2, "0");

    const minutos = String(
      fecha.getMinutes()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}T${horas}:${minutos}`;
  }

  function formatearFechaCompromiso(fechaTexto) {
    if (!fechaTexto) {
      return "-";
    }

    const fecha = new Date(fechaTexto);
    if (Number.isNaN(fecha.getTime())) {
      return "-";
    }

    return fecha.toLocaleString(
      "es-CR",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }
    );
  }

  function crearDiaLocalCompromiso(fechaTexto) {
    if (!fechaTexto) return null;

    const fecha = new Date(fechaTexto);
    if (Number.isNaN(fecha.getTime())) return null;

    return new Date(
      fecha.getFullYear(),
      fecha.getMonth(),
      fecha.getDate()
    );
  }

  async function notificarGuardadoParcial(mensaje) {
    await cargarOrdenes();
    setMostrarFormulario(false);
    setFormData(formularioVacio);
    setOrdenEditando(null);
    setTecnicosSeleccionados([]);
    alert(mensaje);
  }

  // Función para guardar una orden (crear o actualizar)
  async function guardarOrden() {

    if (!formData.numero_ost) {alert("Debe indicar el número OST");
      return;
    }
    if (!/^\d{8}$/.test(formData.numero_ost)) {
      alert("El número de OST debe contener exactamente 8 dígitos.");
      return;
    }
    if (!/^\d{8}$/.test(formData.numero_linea)) {
      alert("El número de LINEA debe contener exactamente 8 dígitos.");
      return;
    }
    if (!formData.cliente.trim()) {
      alert("Debe indicar el Cliente");
      return;
    }
    if (!formData.tipo_servicio_id) {alert("Debe indicar el Tipo de Servicio");
      return;
    }
    if (!formData.transporte_id) {alert("Debe indicar el trasnporte");
      return;
    }
    if (!formData.estado_id) {alert("Debe indicar el estado");
      return;
    }
    
    const responseOrdenes = await fetch("/api/ordenes");

    if (!responseOrdenes.ok) {
      alert("No fue posible verificar si el número OST ya existe.");
      return;
    }

    const ordenes = await responseOrdenes.json();

    const ordenesCoincidentes = ordenes.filter(
      orden => orden.numero_ost === formData.numero_ost
    );

    if (ordenesCoincidentes.some(({ id }) => String(id) !== String(ordenEditando))) {
      alert("La OST ya existe. Utilice Editar o Reingresar.");
      return;
    }
    
    const { prioridad, puntaje } = calcularPrioridad();

    let fechaMaxima = null;    

    if (!ordenEditando) {
      if (!formData.fecha_recepcion) {
        alert("Debe indicar la fecha de recepción.");
        return;
      }

      const diasSLA = obtenerDiasSLA(prioridad);

      fechaMaxima = sumarDiasHabiles(
        formData.fecha_recepcion,
        diasSLA
      );

      if (!fechaMaxima) {
        alert("La fecha de recepción no es válida.");
        return;
      }
    }

    // Historial getUser
    const usuarioActual = 
      JSON.parse(localStorage.getItem("usuario"));
    if (!usuarioActual) {
      console.error("ERROR OBTENIENDO USUARIO PARA HISTORIAL:");
      alert("No se pudo identificar al usuario para guardar el historial.");
      return;
    }

    if (ordenEditando) {
      const responseOrdenes = await fetch("/api/ordenes");

      if (!responseOrdenes.ok) {
        alert("No se pudo consultar la orden.");
        return;
      }

      const ordenes = await responseOrdenes.json();

      const ordenActual = ordenes.find(
        o => String(o.id) === String(ordenEditando)
      );

      if (!ordenActual) {
        alert("No se encontró la orden que intenta actualizar.");
        return;
      }

      const prioridadCalculada = calcularPrioridad();

      const diasPorPrioridad = {
        ALTA: 2,
        MEDIA: 4,
        BAJA: 6
      };

      const diasSLA =
        diasPorPrioridad[
          prioridadCalculada.prioridad
        ] || 4;

      const fechaMaxima = sumarDiasHabiles(
        new Date(ordenActual.fecha_recepcion),
        diasSLA
      );

      const response = await fetch(
        `/api/ordenes/${ordenEditando}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            numero_ost: formData.numero_ost,
            numero_linea: formData.numero_linea,
            evento_agil: formData.evento_agil,
            cliente: formData.cliente.trim(),
            tipo_servicio_id: formData.tipo_servicio_id,
            transporte_id: formData.transporte_id,
            estado_id: formData.estado_id,
            observaciones: formData.observaciones,
            ivc: formData.ivc,
            uc: formData.uc,
            fo: formData.fo,
            crc: formData.crc,
            prioridad_calculada: prioridadCalculada.prioridad,
            puntaje_prioridad: prioridadCalculada.puntaje,
            fecha_compromiso_cliente: formData.fecha_compromiso_cliente || null,
            fecha_recepcion: ordenActual.fecha_recepcion,
            fecha_maxima_atencion: formatearFechaDB(fechaMaxima),
            cantidad_reingresos: ordenActual.cantidad_reingresos,
            fecha_ultimo_reingreso: ordenActual.fecha_ultimo_reingreso,
            motivo_reingreso: ordenActual.motivo_reingreso
          })
        }
      );

      if (!response.ok) {
        alert("No se pudo actualizar la orden.");
        return;
      }

      const fechaCompromisoAnteriorInput =
        formatearFechaHoraInput(
          ordenActual.fecha_compromiso_cliente
        );
      const fechaCompromisoNuevaInput =
        formData.fecha_compromiso_cliente || "";

      if (
        fechaCompromisoAnteriorInput !==
        fechaCompromisoNuevaInput
      ) {
        const fechaCompromisoAnterior =
          ordenActual.fecha_compromiso_cliente
            ? formatearFechaCompromiso(
                ordenActual.fecha_compromiso_cliente
              )
            : "sin fecha";
        const fechaCompromisoNueva =
          formData.fecha_compromiso_cliente
            ? formatearFechaCompromiso(
                formData.fecha_compromiso_cliente
              )
            : "sin fecha";
        try {
          const responseHistorialCompromiso = await fetch(
            "/api/historial-orden",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                orden_id: Number(ordenEditando),
                usuario_id: usuarioActual.id,
                comentario:
                  `Fecha compromiso cliente modificada de "${fechaCompromisoAnterior}" a "${fechaCompromisoNueva}" por ${usuarioActual.nombre}`
              })
            }
          );
          if (!responseHistorialCompromiso.ok) {
            throw new Error(
              `La API respondió ${responseHistorialCompromiso.status}.`
            );
          }
        } catch (errorHistorial) {
          console.error(
            "ERROR GUARDANDO HISTORIAL DE FECHA COMPROMISO CLIENTE:",
            errorHistorial
          );
          alert(
            "La orden se actualizó, pero no se pudo registrar el cambio de fecha compromiso en el historial."
          );
        }
      }

      const responseTecnicos = await fetch(
        `/api/orden-tecnicos/${ordenEditando}`
      );

      if (!responseTecnicos.ok) {
        alert(
          "No se pudieron consultar los técnicos actuales."
        );
        return;
      }

      const tecnicosActuales =
        await responseTecnicos.json();

      const idsActuales = tecnicosActuales.map(({ tecnico_id }) => Number(tecnico_id));
      const idsSeleccionados = tecnicosSeleccionados.map(Number);
      const agregados = idsSeleccionados.filter(id => !idsActuales.includes(id));
      const removidos = idsActuales.filter(id => !idsSeleccionados.includes(id));

      const responseAsignacion = await fetch(
        `/api/orden-tecnicos/${ordenEditando}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            tecnicos: tecnicosSeleccionados
          })
        }
      );

      if (!responseAsignacion.ok) {

        alert(
          "No se pudieron actualizar los técnicos asignados."
        );

        return;
      }

      const idsTecnicosModificados = [
        ...agregados,
        ...removidos
      ];

      const movimientos = [];

      if (
        Number(ordenActual.estado_id) !==
        Number(formData.estado_id)
      ) {

        const estadoAnterior =
          estados.find(
            estado =>
              Number(estado.id) ===
              Number(ordenActual.estado_id)
          );

        const estadoNuevo =
          estados.find(
            estado =>
              Number(estado.id) ===
              Number(formData.estado_id)
          );

        movimientos.push({
          orden_id: Number(ordenEditando),
          usuario_id: usuarioActual.id,
          estado_anterior: Number(
            ordenActual.estado_id
          ),
          estado_nuevo: Number(
            formData.estado_id
          ),
          comentario:
            `Cambio de estado de "${estadoAnterior?.nombre || ordenActual.estado_id}" a "${estadoNuevo?.nombre || formData.estado_id}" por ${usuarioActual.nombre}`
        });
      }

      if (idsTecnicosModificados.length > 0) {

        const responseTecnicosNombres =
          await fetch("/api/tecnicos");

        if (!responseTecnicosNombres.ok) {

          console.error(
            "ERROR CONSULTANDO NOMBRES DE TÉCNICOS"
          );

          await notificarGuardadoParcial(
            "La orden y sus técnicos se actualizaron, pero no se pudo completar el historial."
          );

          return;
        }

        const tecnicosCatalogo =
          await responseTecnicosNombres.json();

        const nombresPorId = new Map(
          tecnicosCatalogo.map(
            tecnico => [
              Number(tecnico.id),
              tecnico.nombre
            ]
          )
        );

        if (agregados.length > 0) {

          movimientos.push({
            orden_id: Number(ordenEditando),
            usuario_id: usuarioActual.id,
            comentario:
              `Técnico(s) asignado(s): ${
                agregados
                  .map(id =>
                    nombresPorId.get(id) || id
                  )
                  .join(", ")
              } por ${usuarioActual.nombre}`
          });
        }

        if (removidos.length > 0) {

          movimientos.push({
            orden_id: Number(ordenEditando),
            usuario_id: usuarioActual.id,
            comentario:
              `Técnico(s) removido(s): ${
                removidos
                  .map(id =>
                    nombresPorId.get(id) || id
                  )
                  .join(", ")
              } por ${usuarioActual.nombre}`
          });
        }
      }

      if (movimientos.length > 0) {

        for (const movimiento of movimientos) {

          const responseHistorial =
            await fetch(
              "/api/historial-orden",
              {
                method: "POST",
                headers: {
                  "Content-Type":
                    "application/json"
                },
                body: JSON.stringify(
                  movimiento
                )
              }
            );

          if (!responseHistorial.ok) {

            console.error(
              "ERROR GUARDANDO HISTORIAL"
            );
          }
        }
      }

    } else {

      // Crear nueva orden
      const response = await fetch(
        "/api/ordenes",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            tipo_registro: formData.tipo_registro,
            numero_ost: formData.numero_ost,
            numero_linea: formData.numero_linea,
            evento_agil: formData.evento_agil,
            cliente: formData.cliente.trim(),
            tipo_servicio_id: formData.tipo_servicio_id,
            transporte_id: formData.transporte_id,
            estado_id: formData.estado_id,
            observaciones: formData.observaciones,
            fecha_recepcion: formData.fecha_recepcion,
            fecha_maxima_atencion: formatearFechaDB(fechaMaxima),
            ivc: formData.ivc,
            uc: formData.uc,
            fo: formData.fo,
            crc: formData.crc,
            prioridad_calculada: prioridadCalculada.prioridad,
            puntaje_prioridad: prioridadCalculada.puntaje,
            fecha_compromiso_cliente: formData.fecha_compromiso_cliente || null
          })
        }
      );

      if (!response.ok) {

        const errorData = await response.json();

        console.error(
          "ERROR CREANDO ORDEN:",
          errorData
        );

        alert("No se pudo crear la orden.");

        return;
      }

      const data = await response.json();

      const usuarioActual = JSON.parse(
        localStorage.getItem("usuario")
      );

      // HISTORIAL DE CREACIÓN
      if (usuarioActual?.id) {

        const responseHistorialCreacion =
          await fetch(
            "/api/historial-orden",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json"
              },
              body: JSON.stringify({
                orden_id: data.id,
                usuario_id: usuarioActual.id,
                estado_anterior: null,
                estado_nuevo: Number(
                  formData.estado_id
                ),
                comentario:
                  `Creación de OST ${formData.numero_ost} por ${usuarioActual.nombre}`
              })
            }
          );

        if (!responseHistorialCreacion.ok) {

          console.error(
            "ERROR GUARDANDO HISTORIAL DE CREACIÓN"
          );
        }
      }

      if (
        usuarioActual?.id &&
        formData.fecha_compromiso_cliente
      ) {
        try {
          const responseHistorialCompromiso = await fetch(
            "/api/historial-orden",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                orden_id: data.id,
                usuario_id: usuarioActual.id,
                comentario:
                  `Fecha compromiso cliente establecida en "${formatearFechaCompromiso(formData.fecha_compromiso_cliente)}" por ${usuarioActual.nombre}`
              })
            }
          );
          if (!responseHistorialCompromiso.ok) {
            throw new Error(
              `La API respondió ${responseHistorialCompromiso.status}.`
            );
          }
        } catch (errorHistorial) {
          console.error(
            "ERROR GUARDANDO HISTORIAL DE FECHA COMPROMISO CLIENTE:",
            errorHistorial
          );
          alert(
            "La orden se creó, pero no se pudo registrar la fecha compromiso en el historial."
          );
        }
      }
      

      // ASIGNACIÓN DE TÉCNICOS
      if (tecnicosSeleccionados.length > 0) {

        const responseTecnicos = await fetch(
          `/api/orden-tecnicos/${data.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
              tecnicos:
                tecnicosSeleccionados
            })
          }
        );

        if (!responseTecnicos.ok) {

          console.error(
            "ERROR ASIGNANDO TÉCNICOS A LA ORDEN"
          );

          await notificarGuardadoParcial(
            "La orden se creó, pero no se pudieron guardar los técnicos asignados."
          );

          return;
        }

        // HISTORIAL DE TÉCNICOS
        if (usuarioActual?.id) {

          const nombresTecnicos =
            tecnicos
              .filter(
                t =>
                  tecnicosSeleccionados.includes(
                    String(t.id)
                  ) ||
                  tecnicosSeleccionados.includes(
                    t.id
                  )
              )
              .map(
                t => t.nombre
              )
              .join(", ");

          const responseHistorialTecnicos =
            await fetch(
              "/api/historial-orden",
              {
                method: "POST",
                headers: {
                  "Content-Type":
                    "application/json"
                },
                body: JSON.stringify({
                  orden_id: data.id,
                  usuario_id: usuarioActual.id,
                  comentario:
                    `Técnico(s) asignado(s): ${nombresTecnicos} por ${usuarioActual.nombre}`
                })
              }
            );

          if (!responseHistorialTecnicos.ok) {

            console.error(
              "ERROR GUARDANDO HISTORIAL DE TÉCNICOS"
            );
          }
        }

      }

    }

    await cargarOrdenes();
    setMostrarFormulario(false);
    setFormData(formularioVacio);
    setOrdenEditando(null);
    setTecnicosSeleccionados([]);

  }

  // Función para cargar las órdenes desde la base de datos
  async function cargarOrdenes() {

    try {      

      const response =
        await fetch("/api/ordenes");

      const data =
        await response.json();

      const ordenesOrdenadas =
        [...(data || [])].sort((a, b) => {

          const prioridad =
            obtenerPrioridadEstadoOrden(a.estado) -
            obtenerPrioridadEstadoOrden(b.estado);

          if (prioridad !== 0) {
            return prioridad;
          }

          return (
            new Date(b.fecha_recepcion) -
            new Date(a.fecha_recepcion)
          );

        });

      setOrdenes(ordenesOrdenadas);

    } catch (error) {

      console.error(
        "ERROR CARGANDO ÓRDENES:",
        error
      );

      alert(
        "No se pudieron cargar las órdenes."
      );

    }

  }

  async function actualizarOrdenes() {
    if (actualizandoOrdenes) return;

    setActualizandoOrdenes(true);
    try {
      await cargarOrdenes();
    } finally {
      setActualizandoOrdenes(false);
    }
  }

  // Función para editar una orden existente
  async function editarOrden(orden) {

    setOrdenEditando(orden.id);

    setFormData({
      tipo_registro: orden.tipo_registro || "OST",
      numero_ost: orden.numero_ost || "",
      numero_linea: orden.numero_linea || "",
      evento_agil: orden.evento_agil || "",
      cliente: orden.cliente || "",
      tipo_servicio_id: String(orden.tipo_servicio_id || ""),
      transporte_id: String(orden.transporte_id || ""),
      observaciones: orden.observaciones || "",
      estado_id: String(orden.estado_id || ""),
      fecha_recepcion: orden.fecha_recepcion?.split("T")[0] || "",
      ivc: orden.ivc || "",
      uc: orden.uc || "",
      fo: orden.fo || "",
      crc: orden.crc || "",
      fecha_compromiso_cliente:
        formatearFechaHoraInput(
          orden.fecha_compromiso_cliente
        )
    });

    try {

      const response = await fetch(
        `/api/orden-tecnicos/${orden.id}`
      );

      if (response.ok) {

        const tecnicos = await response.json();

        setTecnicosSeleccionados(
          tecnicos.map(
            t => String(t.tecnico_id)
          )
        );

      } else {

        setTecnicosSeleccionados([]);

      }

    } catch (error) {

      console.error(
        "Error cargando técnicos:",
        error
      );

      setTecnicosSeleccionados([]);

    }

    setMostrarFormulario(true);
  }

  // Función para reingresar una orden
  async function reingresarOrden(orden) {
    const motivo = window.prompt(`Ingrese el motivo del reingreso OST ${orden.numero_ost}`);

    if (!motivo) {
      return;
    }

    const fechaRecepcion = new Date();

    const diasPorPrioridad = {
      ALTA: 2,
      MEDIA: 4,
      BAJA: 6
    };

    const diasSLA =
      diasPorPrioridad[
        orden.prioridad_calculada?.toUpperCase()
      ] || 4;

    const fechaMaxima = sumarDiasHabiles(
      fechaRecepcion,
      diasSLA
    );

    if (!fechaMaxima) {
      alert("No se pudo calcular la fecha máxima de atención.");
      return;
    }
    const confirmar = window.confirm(`¿Está seguro de reingresar la OST: ${orden.numero_ost}?`);

    if (!confirmar) {
      return;
    }

    setEstadoReingreso("");
    setReingresoPendiente({ orden, motivo });
  }

  async function confirmarReingreso() {
    if (
      !reingresoPendiente ||
      !estadoReingreso ||
      !estados.some(
        estado => String(estado.id) === String(estadoReingreso)
      ) ||
      String(estadoReingreso) === String(reingresoPendiente.orden.estado_id)
    ) {
      alert("Debe seleccionar un estado diferente al estado actual.");
      return;
    }

    const { orden, motivo } = reingresoPendiente;
    const estadoNuevoNombre =
      estados.find(
        estado => String(estado.id) === String(estadoReingreso)
      )?.nombre || estadoReingreso;
    const fechaRecepcion = new Date();
    const diasPorPrioridad = {
      ALTA: 2,
      MEDIA: 4,
      BAJA: 6
    };
    const diasSLA =
      diasPorPrioridad[
        orden.prioridad_calculada?.toUpperCase()
      ] || 4;
    const fechaMaxima = sumarDiasHabiles(
      fechaRecepcion,
      diasSLA
    );

    if (!fechaMaxima) {
      alert("No se pudo calcular la fecha máxima de atención.");
      return;
    }

    const response = await fetch(
      `/api/ordenes/${orden.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({

          numero_ost: orden.numero_ost,
          numero_linea: orden.numero_linea,
          cliente: orden.cliente,
          tipo_servicio_id: orden.tipo_servicio_id,
          transporte_id: orden.transporte_id,
          estado_id: estadoReingreso,
          observaciones: orden.observaciones,
          evento_agil: orden.evento_agil,
          ivc: orden.ivc,
          uc: orden.uc,
          fo: orden.fo,
          crc: orden.crc,
          prioridad_calculada: orden.prioridad_calculada,
          puntaje_prioridad: orden.puntaje_prioridad,
          fecha_recepcion: formatearFechaDB(fechaRecepcion),
          fecha_maxima_atencion: formatearFechaDB(fechaMaxima),
          fecha_compromiso_cliente: orden.fecha_compromiso_cliente || null,
          cantidad_reingresos:
            (orden.cantidad_reingresos || 0) + 1,
          fecha_ultimo_reingreso:
            formatearFechaHoraDB(new Date()),
          motivo_reingreso: motivo

        })
      }
    );

    if (!response.ok) {
      console.error("ERROR ACTUALIZANDO FECHAS DE REINGRESO:");
      alert("No se pudo reingresar la orden.");
      return;
    }

    setReingresoPendiente(null);
    setEstadoReingreso("");

    const usuarioActual = JSON.parse(localStorage.getItem("usuario"));
    if (!usuarioActual) {

      console.error("ERROR OBTENIENDO USUARIO PARA HISTORIAL:");

      alert("La orden se reingresó, pero no se pudo identificar al usuario para guardar el historial.");
      await cargarOrdenes();
      return;
    }

    const responseHistorial = await fetch(
      "/api/historial-orden",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          orden_id: orden.id,
          usuario_id: usuarioActual.id,
          estado_anterior: orden.estado_id,
          estado_nuevo: estadoReingreso,
          comentario: `OST ${orden.numero_ost} reingresada. Estado cambiado de ${orden.estado || orden.estado_id} a ${estadoNuevoNombre}. Motivo: ${motivo}. Reingreso #${(orden.cantidad_reingresos || 0) + 1}`
        })
      }
    );

    if (!responseHistorial.ok) {
      console.error("ERROR GUARDANDO HISTORIAL DE REINGRESO:");
      alert("La orden se reingresó, pero no se pudo guardar el movimiento en el historial.");
    }

    await cargarOrdenes();

  }

  // Función para ver el historial de movimientos de una orden
  async function verHistorial(orden) {

    try {
      const response = await fetch(
        `/api/historial-orden/${orden.id}`
      );

      if (!response.ok) {
        alert(
          "No se pudo consultar el historial."
        );

        return;
      }      

      const data = await response.json();

      setHistorialOrden(data);
      setOrdenHistorial(orden);
      setMostrarHistorialOrden(true);

    } catch (error) {

      console.error(
        "ERROR CONSULTANDO HISTORIAL:",
        error
      );

    }

  }
  
  // Función para cargar los estados desde la base de datos
  async function cargarEstados() {

    try {

      const response =
        await fetch("/api/estados");

      const data =
        await response.json();

      setEstados(data || []);

    } catch (error) {

      console.error(
        "ERROR CARGANDO ESTADOS:",
        error
      );

    }

  }

  // Función para cargar los tipos de servicio desde la base de datos
  async function cargarTiposServicio() {

    try {

      const response =
        await fetch("/api/tipo-servicio");

      const data =
        await response.json();

      setTiposServicio(data || []);

    } catch (error) {

      console.error(
        "ERROR CARGANDO TIPOS DE SERVICIO:",
        error
      );

    }

  }

  // Función para cargar el transporte desde la base de datos
  async function cargarTransporte() {

    try {

      const response =
        await fetch("/api/transporte");

      const data =
        await response.json();

      setTransporte(data || []);

    } catch (error) {

      console.error(
        "ERROR CARGANDO TRANSPORTES:",
        error
      );

    }

  }

  // Función para cargar los técnicos desde la base de datos
  async function cargarTecnicos() {

    try {

      const response =
        await fetch("/api/tecnicos");

      const data =
        await response.json();

      setTecnicos(data || []);

    } catch (error) {

      console.error(
        "ERROR CARGANDO TÉCNICOS:",
        error
      );

    }

  }

  // Función para sumar días hábiles a una fecha
  function sumarDiasHabiles(fecha, diasHabiles) {
    const resultado = crearFechaLocal(fecha);
    if (!resultado) return null;

    let diasAgregados = 0;

    while (diasAgregados < diasHabiles) {
      resultado.setDate(resultado.getDate() + 1);
      // Simular días hábiles (omitir fines de semana)
      const diasSemana = resultado.getDay();
      if (diasSemana !== 0 && diasSemana !== 6) {
        diasAgregados++;
      }
    }

    return resultado;
  }

  // Obtener la fecha objetivo para calcular los días restantes
  function obtenerFechaObjetivo(orden) {
    return (
      orden.fecha_compromiso_cliente ||
      orden.fecha_maxima_atencion
    );
  }

  // Función para obtener el puntaje según el nivel
  function obtenerPuntaje(
    nivel
  ) {
    switch (nivel) {
      case "ALTO":
        return 3;
      case "MEDIO":
        return 2;
      case "BAJO":
        return 1;
      default:
        return 0;
    }
  }

  // Función para calcular la prioridad y el puntaje total
  function calcularPrioridad() {
    const puntaje =
      (obtenerPuntaje(formData.ivc) * 0.40) +
      (obtenerPuntaje(formData.uc) * 0.30) +
      (obtenerPuntaje(formData.fo) * 0.15) +
      (obtenerPuntaje(formData.crc) * 0.15);
    let prioridad = "BAJA";
    if (puntaje >= 2.5) {
      prioridad = "ALTA";
    }
    else if (puntaje >= 1.5) {
      prioridad = "MEDIA";
    }

    return {
      prioridad,
      puntaje:
        Number(
          puntaje.toFixed(2)
        )
    };
  }

  function obtenerDiasSLA(prioridad) {
    switch (prioridad) {
      case "ALTA":
        return 2;

      case "MEDIA":
        return 4;

      case "BAJA":
        return 6;

      default:
        return 4;
    }
  }

  // Función para obtener el texto y color según la prioridad
  function estadoPrioridad(
    prioridad
  ) {
    if (prioridad === "ALTA") {
      return {
        texto: "🔴 Alta",
        color: "#dc2626"
      };
    }
    if (prioridad === "MEDIA") {
      return {
        texto: "🟡 Media",
        color: "#eab308"
      };
    }
    return {
      texto: "🟢 Baja",
      color: "#16a34a"
    };
  }

  function obtenerOrdenesFiltradas() {
    return ordenes
      .filter((orden) =>
        String(orden.numero_ost || "")
          .toLowerCase()
          .includes(filtroOST.toLowerCase())
      )
      .filter((orden) =>
        String(orden.numero_linea || "")
          .toLowerCase()
          .includes(filtroLinea.toLowerCase())
      )
      .filter((orden) =>
        String(orden.evento_agil || "")
          .toLowerCase()
          .includes(filtroEvento.toLowerCase())
      )
      .filter((orden) => !filtroEstado || orden.estado === filtroEstado)
      .filter((orden) => {
        if (!filtroPeriodoCompromiso) return true;

        const fechaCompromiso = crearDiaLocalCompromiso(
          orden.fecha_compromiso_cliente
        );
        const hoy = crearFechaLocal(new Date());
        if (!fechaCompromiso || !hoy) return false;

        if (
          filtroPeriodoCompromiso === "dia" ||
          filtroPeriodoCompromiso === "manana"
        ) {
          const diaFiltro = new Date(hoy);
          if (filtroPeriodoCompromiso === "manana") {
            diaFiltro.setDate(diaFiltro.getDate() + 1);
          }
          return fechaCompromiso.getTime() === diaFiltro.getTime();
        }

        if (filtroPeriodoCompromiso === "semana") {
          const inicioSemana = new Date(hoy);
          inicioSemana.setDate(
            hoy.getDate() - ((hoy.getDay() + 6) % 7)
          );
          const inicioSemanaSiguiente = new Date(inicioSemana);
          inicioSemanaSiguiente.setDate(inicioSemana.getDate() + 7);

          return (
            fechaCompromiso >= inicioSemana &&
            fechaCompromiso < inicioSemanaSiguiente
          );
        }

        if (filtroPeriodoCompromiso === "mes") {
          return (
            fechaCompromiso.getFullYear() === hoy.getFullYear() &&
            fechaCompromiso.getMonth() === hoy.getMonth()
          );
        }

        return true;
      })
      .filter((orden) => {

        //Si viene desde Dahboard, aplicar el filtro correspondiente
        if (filtroDashboard &&
          (
              orden.estado === "Ejecutada" ||
              orden.estado === "Devuelta"
          )
        ) {
          return false;
        }
        
        if (filtroDashboard === "Vencidas") {
          return diasRestantes(obtenerFechaObjetivo(orden)) < 0;
        }
        if (filtroDashboard === "Dentro SLA") {
          return diasRestantes(obtenerFechaObjetivo(orden)) > 2;
        }
        if (filtroDashboard === "En Campo") {
          return orden.estado === "En campo";
        }
        if (filtroDashboard === "Pendiente cliente") {
          return orden.estado === "Pendiente cliente";
        }
        if (filtroDashboard === "Reingresadas") {
          return orden.cantidad_reingresos > 0;
        }
        if (filtroDashboard === "Por vencer") {
          const dias = diasRestantes(obtenerFechaObjetivo(orden));
          return dias >= 1 && dias <= 2;
        }
        if (filtroDashboard === "Vencen hoy") {
          return diasRestantes(obtenerFechaObjetivo(orden)) === 0;
        }
        return true;
      });
  }

  function obtenerPrioridadEstadoOrden(estado) {
    switch (estado) {

      case "Pendiente cliente":
        return 1;

      case "Pendiente asignación":
        return 2;

      case "Pendiente cuadrilla":
        return 3;

      case "Pendiente Red IP":
        return 4;

      case "Asignada":
        return 5;

      case "En campo":
        return 6;

      case "Devuelta":
        return 7;

      case "Ejecutada":
        return 8;

      case "Cancelada":
        return 9;

      default:
        return 99;
    }
  }

  // Función para exportar los datos a un archivo Excel
  function exportarExcel() {

    const ordenesExportadas = obtenerOrdenesFiltradas();
    if (ordenesExportadas.length === 0) {
      alert("No hay órdenes que coincidan con los filtros aplicados.");
      return;
    }

    const datos = ordenesExportadas.map(
      (orden) => ({

        OST: orden.numero_ost,        
        Linea: orden.numero_linea,
        Evento_agil: orden.evento_agil,
        Cliente: orden.cliente,
        Servicio: orden.tipo_servicio,
        Transporte: orden.transporte,
        Estado: orden.estado,
        Dias: diasRestantes(orden.fecha_maxima_atencion),
        Tecnicos:
          orden.tecnicos
            ?.map(
              (t) =>
                t.nombre
            )
            .join(", "),
        Prioridad:
          orden.prioridad_calculada,
        Puntaje:
          orden.puntaje_prioridad,
        "F. Compromiso":
          orden.fecha_compromiso_cliente
            ? formatearFechaCompromiso(orden.fecha_compromiso_cliente)
            : "-"
      })
    );

    const ws = XLSX.utils.json_to_sheet(datos);
    const wb = XLSX.utils.book_new();
    const fecha = new Date()
      .toISOString()
      .slice(0,10)
      .replaceAll("-","");

    XLSX.utils.book_append_sheet(
      wb,
      ws,
      "Ordenes"
    );

    XLSX.writeFile(
      wb,
      `Ordenes_${fecha}.xlsx`
    );
  }

  // Obtener el estado de la ubicación actual
  const location = useLocation();

  //
  useEffect(() => {
    if (
      location.state?.filtroDashboard
    ) {
      setFiltroDashboard(
        location.state.filtroDashboard
      );
    }
  }, [location]);

  const estadosDisponiblesReingreso = reingresoPendiente
    ? estados.filter(
        estado =>
          String(estado.id) !==
          String(reingresoPendiente.orden.estado_id)
      )
    : [];

  return (

    <div
      style={{
        background: "white",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
      }}
    >
    
      <div>

        <div
          style={{
            position: "relative",
            marginBottom: "30px"
          }}
        >

          <h1
            style={{
              textAlign: "center",
              margin: 0
            }}
          >
            Entrega Servicios Empresariales
          </h1>

          <button
            style={{
              position: "absolute",
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
              backgroundColor: "#4CAF50",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "5px",
              cursor: "pointer"}}
            onClick={() => setMostrarFormulario(true)}
          >
            Nueva Orden
          </button>
        </div>

        {/* Formulario de creación/edición de ordenes */}
        {
          mostrarFormulario && (
            <div className="modal-overlay">
              <div className="modal-content">

                <div>
                  <h3
                    style={{
                      marginBottom: "10px"
                    }}
                  >
                    {ordenEditando
                      ? "Editar Orden"
                      : "Nueva Orden"}
                  </h3>

                  <div
                    style={{
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                      padding: "8px 15px",
                      marginBottom: "10px"
                    }}
                  >
                    <h4
                      style={{
                        marginTop: "0",
                        marginBottom: "8px",
                        textAlign: "center"
                      }}
                      >Clasificación de Prioridad</h4>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr",
                        gap: "15px"
                      }}
                    >
                      <div>
                        {/* IVC */}
                        <div>
                          <strong
                            title= "Impacto y Valor Comercal"
                            style= {{ cursor: "help", textDecoration: "underline" }}
                          >
                            IVC: 
                          </strong>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="ivc"
                              value="ALTO"
                              checked={formData.ivc === "ALTO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  ivc: e.target.value
                                })
                              }
                            />
                            Alto
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="ivc"
                              value="MEDIO"
                              checked={formData.ivc === "MEDIO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  ivc: e.target.value
                                })
                              } 
                            />
                            Medio
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="ivc"
                              value="BAJO"
                              checked={formData.ivc === "BAJO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  ivc: e.target.value
                                })
                              }
                            />
                            Bajo
                          </label>
                        </div>

                        {/* UC */}
                        <div>
                          <strong
                            title="Urgencia Comercial"
                            style={{ cursor: "help", textDecoration: "underline" }}
                          >
                            UC: 
                          </strong>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="uc"
                              value="ALTO"
                              checked={formData.uc === "ALTO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  uc: e.target.value
                                })
                              }
                            />
                            Alto
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="uc"
                              value="MEDIO"
                              checked={formData.uc === "MEDIO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  uc: e.target.value
                                })
                              } 
                            />
                            Medio
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="uc"
                              value="BAJO"
                              checked={formData.uc === "BAJO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  uc: e.target.value
                                })
                              }
                            />
                            Bajo
                          </label>
                        </div>

                        {/* FO */}
                        <div>
                          <strong
                            title="Factibilidad Operativa"
                            style={{ cursor: "help", textDecoration: "underline" }}
                          >
                            FO: 
                          </strong>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="fo"
                              value="ALTO"
                              checked={formData.fo === "ALTO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  fo: e.target.value
                                })
                              }
                            />
                            Alto
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="fo"
                              value="MEDIO"
                              checked={formData.fo === "MEDIO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  fo: e.target.value
                                })
                              } 
                            />
                            Medio
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="fo"
                              value="BAJO"
                              checked={formData.fo === "BAJO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  fo: e.target.value
                                })
                              }
                            />
                            Bajo
                          </label>
                        </div>

                        {/* CRC */}
                        <div>
                          <strong
                            title="Compromiso Regulatorio y Contractual"
                            style={{ cursor: "help", textDecoration: "underline" }}
                          >
                            CRC: 
                          </strong>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="crc"
                              value="ALTO"
                              checked={formData.crc === "ALTO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  crc: e.target.value
                                })
                              }
                            />
                            Alto
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="crc"
                              value="MEDIO"
                              checked={formData.crc === "MEDIO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  crc: e.target.value
                                })
                              } 
                            />
                            Medio
                          </label>

                          <label
                            style={{ marginRight: "20px" }}
                          >
                            <input
                              type="radio"
                              name="crc"
                              value="BAJO"
                              checked={formData.crc === "BAJO"}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  crc: e.target.value
                                })
                              }
                            />
                            Bajo
                          </label>
                        </div>

                      </div>

                      <div style={{ marginBottom: "10px" }}>
                        <strong>Prioridad:</strong>{" "}
                        <span
                          style={{
                            color:
                              prioridadCalculada.prioridad === "ALTA"
                                ? "#dc2626"
                                : prioridadCalculada.prioridad === "MEDIA"
                                ? "#f59e0b"
                                : "#16a34a",
                            fontWeight: "bold",
                            fontSize: "1.15rem"
                          }}
                        >
                          {prioridadCalculada.prioridad}
                        </span>

                        <br />
                        
                        <strong>Puntaje:</strong>{" "}
                        <span
                          style={{
                            fontWeight: "bold",
                            fontSize: "1.1rem"
                          }}
                        >
                          {prioridadCalculada.puntaje}
                        </span>

                        <br /> <br />

                        <strong>Fecha Compromiso Cliente</strong>
                        <input
                          type="datetime-local"
                          value={formData.fecha_compromiso_cliente || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              fecha_compromiso_cliente: e.target.value
                            })
                          }
                          style={{width: "180px", padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db"}}
                        />

                      </div>

                    </div>
                  </div>

                  {/* DATOS OPERATIVOS */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "15px",
                      marginTop: "20px",
                    }}
                  >

                    {/* OST */}
                    <input
                      style={{
                        width: "90%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db"
                      }}
                      type="text"
                      placeholder="Número OST"
                      value={formData.numero_ost || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numero_ost: e.target.value.replace(/\D/g, "").slice(0, 8)
                        })
                      }
                    />

                    {/* FECHA */}
                    <input                    
                      type="date"
                      value={formData.fecha_recepcion || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          fecha_recepcion: e.target.value})
                      }
                      disabled={ordenEditando !== null}
                      style={{width: "180px", padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", backgroundColor: ordenEditando !== null ? "#f3f4f6" : "white" }}
                    />

                    {/* LÍNEA */}
                    <input
                      style={{
                        width: "90%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db"
                      }}
                      type="text"
                      placeholder="Número Línea"
                      value={formData.numero_linea || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numero_linea: e.target.value.replace(/\D/g, "").slice(0, 8)
                        })
                      }
                    />

                    {/* TÉCNICOS */}
                    <div style = {{position: "relative"}}>
                      <button
                        type="button"
                        onClick={() =>
                          setMostrarTecnicos(
                            !mostrarTecnicos
                          )
                        }
                        style={{
                          width: "100%",
                          padding: "8px",
                          borderRadius: "6px",
                          border: "1px solid #d1d5db",
                          cursor: "pointer"
                        }}
                      >

                        {tecnicosSeleccionados.length > 0
                          ? `👷 Técnicos (${tecnicosSeleccionados.length})`
                          : "👷 Sin técnicos asignados"}

                      </button>

                      {/* CHIPS */}
                      {tecnicosSeleccionados.length > 0 && (

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "6px",
                            marginTop: "8px"
                          }}
                        >

                          {tecnicos
                            .filter((t) =>
                              tecnicosSeleccionados.includes(
                                t.id
                              )
                            )
                            .map((t) => (

                              <span
                                key={t.id}
                                style={{
                                  backgroundColor: "#dbeafe",
                                  color: "#1e40af",
                                  padding: "4px 8px",
                                  borderRadius: "12px",
                                  fontSize: "12px",
                                  fontWeight: "500"
                                }}
                              >
                                {t.nombre}
                              </span>
                            ))}
                        </div>
                      )}

                      {/* DESPLEGABLE */}
                      {mostrarTecnicos && (

                        <div
                          style={{
                            position: "absolute",
                            top: "100%",
                            left: 0,
                            marginTop: "5px",
                            background: "white",
                            width: "320px",
                            maxHeight: "220px",
                            overflowY: "auto",
                            zIndex: 1000,
                            border: "1px solid #ccc",
                            borderRadius: "8px",
                            padding: "10px",
                            boxShadow:
                              "0 2px 8px rgba(0,0,0,0.15)"
                          }}
                        >

                          {tecnicos.map((tecnico) => (

                            <label
                              key={tecnico.id}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                padding: "4px 0",
                                textAlign: "left",
                                fontSize: "14px",
                                cursor: "pointer"
                              }}
                            >

                              <input
                                type="checkbox"
                                checked={
                                  tecnicosSeleccionados.includes(
                                    tecnico.id
                                  )
                                }
                                onChange={(e) => {

                                  if (e.target.checked) {

                                    setTecnicosSeleccionados([
                                      ...tecnicosSeleccionados,
                                      tecnico.id
                                    ]);

                                  } else {

                                    setTecnicosSeleccionados(
                                      tecnicosSeleccionados.filter(
                                        (id) =>
                                          id !== tecnico.id
                                      )
                                    );
                                  }
                                }}
                              />

                              {tecnico.nombre}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* EVENTO AGIL */}
                  <div
                    style={{
                      marginTop: "15px"
                    }}
                  >
                    <input
                      style={{
                        width: "98%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db"
                      }}
                      type="text"
                      placeholder="Evento AGIL"
                      value={formData.evento_agil || ""}
                        onChange={(e) =>
                          setFormData({
                          ...formData,
                          evento_agil: e.target.value.slice(0, 30)
                        })
                      }
                    />
                  </div>

                  {/* CLIENTE */}
                  <div 
                    style={{
                      marginTop: "15px"
                    }}
                  >
                    <input
                      style={{
                        width: "98%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db"
                      }}
                      type="text"
                      placeholder="Cliente"
                      value={formData.cliente}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cliente: e.target.value})
                      }
                    />
                  </div>

                  {/* ESTADO, TIPO SERVICIO Y TRANSPORTE */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr",
                      gap: "15px",
                      marginTop: "15px"
                    }}
                  >

                    <select
                      style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db"
                      }}
                      value={formData.estado_id || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          estado_id: e.target.value})
                        }
                    >
                    <option value="">
                      Seleccionar Estado
                    </option>
                      {estados.map((estado) => (
                        <option key={estado.id} value={estado.id}>
                          {estado.nombre}
                        </option>
                      ))}
                    </select>  

                    <select
                      style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db"
                      }}
                      value={formData.tipo_servicio_id || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          tipo_servicio_id:
                            e.target.value
                        })
                      }
                    >

                      <option value="">
                        Tipo Servicio
                      </option>

                      {tiposServicio.map((tipo) => (

                        <option
                          key={tipo.id}
                          value={tipo.id}
                        >
                          {tipo.nombre}
                        </option>

                      ))}

                    </select>

                    <select
                      style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db"
                      }}
                      value={formData.transporte_id || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          transporte_id:
                            e.target.value
                        })
                      }
                    >

                      <option value="">
                        Transporte
                      </option>

                      {transporte.map((item) => (

                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.nombre}
                        </option>

                      ))}
                    </select>
                    
                  </div>

                  {/* OBSERVACIONES */}
                  <div style={{ marginTop: "15px" }}>
                    <textarea
                      rows={4}
                      style={{width: "98%", marginTop: "15px", padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db"}}
                      placeholder="Observaciones"
                      value={formData.observaciones}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          observaciones: e.target.value})
                      }
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      justifyContent: "center",
                      marginTop: "20px"
                    }}
                  >
                    <button
                      style={{
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        padding: "10px 20px",
                        borderRadius: "6px",
                        cursor: "pointer"
                      }}
                      onClick={guardarOrden}
                    >
                      {ordenEditando
                      ? "Actualizar Orden"
                      : "Guardar Orden"}
                    </button>
                    <button
                      style={{
                        backgroundColor: "#f44336",
                        color: "white",
                        border: "none",
                        padding: "10px 20px",
                        borderRadius: "6px",
                        cursor: "pointer"
                      }}
                      onClick={() => {
                        setMostrarFormulario(false);
                        setOrdenEditando(null);
                        setFormData(formularioVacio);
                        setTecnicosSeleccionados([]);
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        }

        <hr />

        {/* Tabla de órdenes */}
        <h2>Órdenes Registradas</h2>

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "20px"
          }}
        >

          <input
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db"
            }}
            placeholder="Buscar OST"
            value={filtroOST}
            onChange={(e) => setFiltroOST(e.target.value)}
          />

          <input
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db"
            }}
            placeholder="Buscar Línea"
            value={filtroLinea}
            onChange={(e) => setFiltroLinea(e.target.value)}
          />

          <input
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db"
            }}
            placeholder="Buscar Evento AGIL"
            value={filtroEvento}
            onChange={(e) => setFiltroEvento(e.target.value)}
          />

          <select
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db"
            }}
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="">Todos los estados</option>
            {estados.map((estado) => (
              <option key={estado.id} value={estado.nombre}>
                {estado.nombre}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por fecha de compromiso"
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db"
            }}
            value={filtroPeriodoCompromiso}
            onChange={(e) => setFiltroPeriodoCompromiso(e.target.value)}
          >
            <option value="">Todas las fechas</option>
            <option value="dia">Día (hoy)</option>
            <option value="manana">Día (mañana)</option>
            <option value="semana">Semana actual</option>
            <option value="mes">Mes actual</option>
          </select>

          <button 
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db",
              cursor: "pointer"
            }}
            onClick={exportarExcel}>
              📊 Exportar Excel
          </button>

          <button
            type="button"
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #d1d5db",
              cursor: actualizandoOrdenes ? "wait" : "pointer"
            }}
            onClick={actualizarOrdenes}
            disabled={actualizandoOrdenes}
            title="Actualizar órdenes"
          >
            {actualizandoOrdenes ? "Actualizando..." : "↻ Actualizar"}
          </button>

        </div>

        {/* Mostrar el filtro activo si existe */}
        {
          filtroDashboard && (
            <div
              style={{
                backgroundColor: "#eef2ff",
                padding: "10px",
                borderRadius: "8px",
                marginBottom: "15px"
              }}
            >
              Mostrando filtro:
              <strong
                style = {{
                  marginLeft: "5px",
                  marginRight: "15px"
                }}
              > {filtroDashboard}
              </strong>

              <button
                onClick={() =>
                  setFiltroDashboard("")
                }
              >
                Limpiar
              </button>
            </div>
          )
        }        

        {/* Tabla de órdenes */}
        <table
          className="ordenes-table"
          style={{
            borderCollapse: "collapse",
            width: "100%",
            marginTop: "20px"
          }}
        >
          <thead>
            <tr>
              <th>OST</th>
              <th>Línea</th>
              <th>Evento AGIL</th>
              <th className="ordenes-client-column">Cliente</th>
              <th>Servicio</th>
              <th>Transporte</th>
              <th>Estado</th>
              <th className="ordenes-technicians-column">Técnicos</th>
              <th>Cumpl.</th>
              <th>Prioridad</th>
              <th>F. Compromiso</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {obtenerOrdenesFiltradas().map((orden) => {
              const prioridad = estadoPrioridad(orden.prioridad_calculada);
              return (
                <tr key={orden.id}>
                  <td>{orden.numero_ost}</td>
                  <td>{orden.numero_linea}</td>
                  <td>{orden.evento_agil}</td>
                  <td className="ordenes-client-column">{orden.cliente}</td>
                  <td>{orden.tipo_servicio || "-"}</td>
                  <td>{orden.transporte || "-"}</td>
                  <td>{orden.estado}</td>
                  <td className="ordenes-technicians-column">
                    {orden.tecnicos?.map((tecnico) => tecnico.nombre).join(", ") || "-"}
                  </td>
                  <td>
                    {diasRestantes(
                      obtenerFechaObjetivo(orden)
                    )}
                  </td>
                  <td
                    style={{
                      color: prioridad.color,
                      fontWeight: "bold"
                    }}
                  >
                    {prioridad.texto}
                  </td>
                  <td>
                    {formatearFechaCompromiso(
                      orden.fecha_compromiso_cliente
                    )}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        aria-label="Editar"
                        title="Editar"
                        onClick={() => editarOrden(orden)}
                        >
                          Editar
                      </button>
                      <button
                        aria-label="Reingresar"
                        title="Reingresar"
                        onClick={() => reingresarOrden(orden)}
                        >
                          Reing.
                      </button>
                      <button
                        variant="outline"
                        size="sm"
                        aria-label="Historial"
                        title="Historial"
                        onClick={() => verHistorial(orden)}
                        >
                          Hist
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table> 
        
        {/* Modal de historial de órdenes */}
        <HistorialOrdenModal
          visible={mostrarHistorialOrden}
          ordenHistorial={ordenHistorial}
          historialOrden={historialOrden}
          onClose={() =>
            setMostrarHistorialOrden(false)
          }
        />

        {reingresoPendiente && (
          <div className="modal-overlay">
            <div
              className="modal-content"
              role="dialog"
              aria-modal="true"
              aria-labelledby="estado-reingreso-titulo"
              style={{ maxWidth: "480px" }}
            >
              <h3 id="estado-reingreso-titulo">
                Seleccionar nuevo estado
              </h3>
              <p>
                Elija el estado al que pasará la OST{" "}
                {reingresoPendiente.orden.numero_ost} al reingresarla.
              </p>
              <select
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #d1d5db"
                }}
                value={estadoReingreso}
                onChange={event => setEstadoReingreso(event.target.value)}
                disabled={estadosDisponiblesReingreso.length === 0}
              >
                <option value="">Seleccionar Estado</option>
                {estadosDisponiblesReingreso.map(estado => (
                  <option key={estado.id} value={estado.id}>
                    {estado.nombre}
                  </option>
                ))}
              </select>
              {estadosDisponiblesReingreso.length === 0 && (
                <p role="alert">
                  No hay otros estados disponibles para esta orden.
                </p>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "20px"
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setReingresoPendiente(null);
                    setEstadoReingreso("");
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={confirmarReingreso}
                  disabled={
                    !estadoReingreso ||
                    estadosDisponiblesReingreso.length === 0
                  }
                >
                  Reingresar
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );

}

export default Ordenes;
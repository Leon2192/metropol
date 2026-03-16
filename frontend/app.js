var API_URL = obtenerApiUrl();


function obtenerApiUrl() {
  if (window.location.protocol === "file:") {
    return "http://localhost:3000/api/formulario";
  }
  return "/api/formulario";
}

var form = document.getElementById("userForm");
var cancelarBtn = document.getElementById("cancelarBtn");
var actionsRow = document.getElementById("actionsRow");
var responseBox = document.getElementById("responseBox");

var nombreInput = document.getElementById("nombre");
var apellidoInput = document.getElementById("apellido");
var dniInput = document.getElementById("dni");
var sexoSelect = document.getElementById("sexo");
var mailInput = document.getElementById("mail");

function limpiarTexto(valor) {
  return valor.replace(/^\s+|\s+$/g, "");
}

function campoTieneValor(campo) {
  return limpiarTexto(campo.value) !== "";
}

function formularioTieneDatos() {
  return (
    campoTieneValor(nombreInput) ||
    campoTieneValor(apellidoInput) ||
    campoTieneValor(dniInput) ||
    campoTieneValor(sexoSelect) ||
    campoTieneValor(mailInput)
  );
}

function actualizarEstadoAcciones() {
  if (formularioTieneDatos()) {
    cancelarBtn.classList.remove("is-hidden");
    actionsRow.classList.remove("single-action");
    return;
  }

  cancelarBtn.classList.add("is-hidden");
  actionsRow.classList.add("single-action");
}


function manejarInteraccionCampos() {
  actualizarEstadoAcciones();
}

function limpiarFormulario() {
  form.reset();
  ocultarRespuesta();
  actualizarEstadoAcciones();
  nombreInput.focus();
}

function mostrarAlertaValidacion(campo, mensaje) {
  alert(mensaje);
  campo.focus();
  return false;
}

function validarCampoRequerido(campo, etiqueta) {
  if (limpiarTexto(campo.value) === "") {
    return mostrarAlertaValidacion(campo, "El campo " + etiqueta + " es obligatorio.");
  }
  return true;
}
function validarDni(campo) {
  var regex = /^[0-9]+$/;
  if (!regex.test(limpiarTexto(campo.value))) {
    return mostrarAlertaValidacion(campo, "El campo DNI debe ser numérico.");
  }
  return true;
}

function validarMail(campo) {
  var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(limpiarTexto(campo.value))) {
    return mostrarAlertaValidacion(campo, "El campo Mail debe tener un formato válido.");
  }
  return true;
}

function validarFormulario() {
  if (!validarCampoRequerido(nombreInput, "Nombre")) {
    return false;
  }
  if (!validarCampoRequerido(apellidoInput, "Apellido")) {
    return false;
  }
  if (!validarCampoRequerido(dniInput, "DNI")) {
    return false;
  }
  if (!validarDni(dniInput)) {
    return false;
  }
  if (!validarCampoRequerido(sexoSelect, "Sexo")) {
    return false;
  }
  if (!validarCampoRequerido(mailInput, "Mail")) {
    return false;
  }
  if (!validarMail(mailInput)) {
    return false;
  }
  return true;
}


function obtenerDatosFormulario() {
  return {
    nombre: limpiarTexto(nombreInput.value),
    apellido: limpiarTexto(apellidoInput.value),
    dni: limpiarTexto(dniInput.value),
    sexo: sexoSelect.value,
    mail: limpiarTexto(mailInput.value)
  };
}

function ocultarRespuesta() {
  responseBox.textContent = "";
  responseBox.className = "response hidden";
}

function mostrarRespuesta(mensaje, tipo) {
  responseBox.textContent = mensaje;
  responseBox.className = "response " + tipo;
}

function procesarRespuesta(response) {
  return response
    .json()
    .then(function (data) {
      if (!response.ok) {
        return {
          mensaje: data && data.mensaje ? data.mensaje : "Error procesando datos",
          tipo: "error"
        };
      }

      return {
        mensaje: data && data.mensaje ? data.mensaje : "Respuesta recibida.",
        tipo: "success"
      };
    })
    .catch(function () {
      return {
        mensaje: "Respuesta no válida del servidor.",
        tipo: "error"
      };
    });
}

function obtenerMensajeErrorDesdeRespuesta(response) {
  return response
    .text()
    .then(function () {
      return "Error procesando datos";
    })
    .catch(function () {
      return "Error procesando datos";
    });
}

function enviarConFetch(datos) {
  return fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(datos)
  })
    .then(function (response) {
      var contentType = response.headers.get("content-type") || "";
      if (contentType.indexOf("application/json") !== -1) {
        return procesarRespuesta(response);
      }

      if (!response.ok) {
        return obtenerMensajeErrorDesdeRespuesta(response).then(function (mensajeError) {
          return {
            mensaje: mensajeError,
            tipo: "error"
          };
        });
      }

      return response.text().then(function (text) {
        return {
          mensaje: text || "Respuesta recibida.",
          tipo: "success"
        };
      });
    });
}

function enviarConXmlHttpRequest(datos, onResultado, onError) {
  var xhr = new XMLHttpRequest();
  xhr.open("POST", API_URL, true);
  xhr.setRequestHeader("Content-Type", "application/json");

  xhr.onreadystatechange = function () {
    if (xhr.readyState !== 4) {
      return;
    }

    var json;
    try {
      json = xhr.responseText ? JSON.parse(xhr.responseText) : null;
    } catch (error) {
      json = null;
    }

    if (xhr.status >= 200 && xhr.status < 300) {
      onResultado({
        mensaje: json && json.mensaje ? json.mensaje : "Respuesta recibida.",
        tipo: "success"
      });
      return;
    }

    onResultado({
      mensaje: json && json.mensaje ? json.mensaje : "Error procesando datos",
      tipo: "error"
    });
  };

  xhr.onerror = function () {
    onError(new Error("Fallo de red"));
  };

  xhr.send(JSON.stringify(datos));
}

function enviarFormulario(datos) {
  if (typeof window.fetch === "function") {
    enviarConFetch(datos)
      .then(function (resultado) {
        mostrarRespuesta(resultado.mensaje, resultado.tipo);
      })
      .catch(function (error) {
        alert("Ocurrió un error al enviar los datos.");
        console.error("Error al enviar el formulario:", error);
      });
    return;
  }

  enviarConXmlHttpRequest(
    datos,
    function (resultado) {
      mostrarRespuesta(resultado.mensaje, resultado.tipo);
    },
    function (error) {
      alert("Ocurrió un error al enviar los datos.");
      console.error("Error al enviar el formulario:", error);
    }
  );
}

function manejarSubmit(event) {
  event.preventDefault();
  if (!validarFormulario()) {
    return;
  }
  enviarFormulario(obtenerDatosFormulario());
}

cancelarBtn.addEventListener("click", limpiarFormulario);
form.addEventListener("submit", manejarSubmit);
nombreInput.addEventListener("input", manejarInteraccionCampos);
apellidoInput.addEventListener("input", manejarInteraccionCampos);
dniInput.addEventListener("input", manejarInteraccionCampos);
mailInput.addEventListener("input", manejarInteraccionCampos);
sexoSelect.addEventListener("change", manejarInteraccionCampos);
actualizarEstadoAcciones();

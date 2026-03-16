import { Injectable } from "@nestjs/common";
import { FormularioDto } from "./dto/formulario.dto";
import { RespuestaServidor } from "./interfaces/respuesta.interface";

@Injectable()
export class AppService {
  procesarFormulario(datos: FormularioDto): RespuestaServidor {
    try {
      const nombre = this.extraerNombre(datos);
      if (!nombre) {
        throw new Error("Nombre ausente");
      }

      return {
        mensaje: "Se recibió el nombre '" + nombre + "'",
      };
    } catch {
      return {
        mensaje: "Error procesando datos",
      };
    }
  }


  private extraerNombre(datos: FormularioDto): string {
    if (!datos || typeof datos.nombre !== "string") {
      return "";
    }
    return datos.nombre.trim();
  }
}

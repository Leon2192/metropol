import { Body, Controller, Post } from "@nestjs/common";
import { AppService } from "./app.service";
import { FormularioDto } from "./dto/formulario.dto";
import { RespuestaServidor } from "./interfaces/respuesta.interface";

@Controller("api")
export class AppController {

  constructor(private readonly appService: AppService) {}

  @Post("formulario")
  procesarFormulario(@Body() datos: FormularioDto): RespuestaServidor {
    try {
      return this.appService.procesarFormulario(datos);
    } catch {
      return {
        mensaje: "Error procesando datos",
      };
    }
  }
}

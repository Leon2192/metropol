# FrontEnd + BackEnd

Este repositorio contiene la resolución completa de ambas partes del challenge.

## Estructura

- `frontend/`: formulario HTML + CSS + JavaScript.
- `backend/`: servicio NestJS que recibe el POST y responde JSON.

## Parte 1 - FrontEnd

- Formulario `method="post"` con: `Nombre`, `Apellido`, `DNI`, `Sexo`, `Mail`.
- Botón `Cancelar`: limpia campos y respuesta.
- Botón `Enviar`: valida en JavaScript:
  - todos los campos con valor
  - DNI numérico
  - formato de mail válido
- Si falla validación: alerta y foco en el campo.
- Envía por `fetch` con `POST` y `Content-Type: application/json`.
- Si `fetch` no existe, usa `XMLHttpRequest` como fallback.
- Captura respuesta y excepción de envío.
- Estado inicial de acciones: solo se muestra `Enviar` en ancho completo.
- Al cargar datos en cualquier campo: aparece `Cancelar`.

## Parte 2 - BackEnd (NestJS)

- Endpoint `POST /api/formulario`.
- Lee `nombre` del body JSON.
- Responde:
  - éxito: `{"mensaje":"Se recibió el nombre '...'"}`
  - error: `{"mensaje":"Error procesando datos"}`
- Siempre devuelve un JSON de respuesta.

## Ejecutar

### 1) Levantar backend

```bash
cd backend
npm install
npm run build
npm run start
```

Backend disponible en `http://localhost:3000`.
Opcional: definir puerto con variable `PORT` (ej. `PORT=3100 npm run start`).

### 1.1) Variables de entorno (`.env`)

En `backend/.env.example` se incluyen variables opcionales:

- `PORT`: puerto del backend.
- `CORS_ORIGIN`: origen permitido por CORS.
- `FRONTEND_DIR`: carpeta del frontend estático si se quiere forzar ruta.

Para usarlo localmente, copiar `backend/.env.example` a `backend/.env` y editar valores.

### 2) Abrir frontend

Opciones:

- Abrir `frontend/index.html` en navegador.
- O abrir `http://localhost:3000` para servir frontend y backend juntos desde NestJS.

## Nota de entrega

En `backend/dist` queda la versión compilada para evaluación.

## Deploy Simple (todo en uno)

La forma más simple es desplegar **solo backend** y dejar que NestJS sirva también el frontend.

1. Subir este repositorio.
2. Configurar servicio Node apuntando a `backend/`.
3. Build command: `npm install && npm run build`.
4. Start command: `npm run start`.
5. Variables recomendadas:
   - `PORT` (si la plataforma lo requiere).
   - `CORS_ORIGIN=*` (o dominio puntual).
6. Al desplegar, acceder a `/` para frontend y `/api/formulario` para backend.

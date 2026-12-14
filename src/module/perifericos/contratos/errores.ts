export class ErrorPeriferico extends Error {
  constructor(
    mensaje: string,
    readonly bloqueado = false,
  ) {
    super(mensaje);
    this.name = 'ErrorPeriferico';
  }
}
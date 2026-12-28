/** Erro previsto da aplicação: a mensagem pode ser mostrada ao usuário. */
export class AppError extends Error {
  constructor(message, status = 400, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }
}

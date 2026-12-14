export interface Tokens {
  access: string;
  refresh: string;
}

export interface AlmacenTokens {
  leer(): Promise<Tokens | null>;
  guardar(tokens: Tokens): Promise<void>;
  borrar(): Promise<void>;
}
export enum Distancia {
  K21 = "21K",
}

export enum TallaCamiseta {
  XS = "XS",
  S = "S",
  M = "M",
  L = "L",
  XL = "XL",
  XXL = "XXL",
}

export enum GrupoSanguineo {
  APositivo = "A+",
  ANegativo = "A-",
  BPositivo = "B+",
  BNegativo = "B-",
  ABPositivo = "AB+",
  ABNegativo = "AB-",
  OPositivo = "O+",
  ONegativo = "O-",
}

export enum MetodoPago {
  PagoMovil = "Pago Móvil",
  Transferencia = "Transferencia Bancaria",
  Zelle = "Zelle",
  Efectivo = "Efectivo / Oficina",
}

export interface RunnerRegistration {
  // Paso 1: Carrera
  distancia: Distancia;
  tallaCamiseta: TallaCamiseta;
  club?: string;

  // Paso 2: Personal
  nombreCompleto: string;
  identificacion: string;
  email?: string;
  telefono?: string;
  fechaNacimiento: string;
  genero?: string;
  ciudad: string;
  estado: string;
  sillaDeRuedas?: boolean;

  // Paso 3: Emergencia y Salud
  contactoEmergencia: string;
  telefonoEmergencia: string;
  parentescoEmergencia: string;
  grupoSanguineo: GrupoSanguineo;
  condicionesMedicas?: string;

  // Paso 4: Pago
  metodoPago: MetodoPago;
  referenciaPago: string;
  fechaPago: string;
  montoPago: number;
  comprobanteUrl?: string; // set once uploaded or simulated
  comprobanteName?: string;

  // Paso 5: Deslinde y Firma
  firmaDigital: string; // Base64 or typed name
  aceptaTerminos: boolean;
}

export interface IntegrationSettings {
  googleSheetUrl: string;
  hostingUploadUrl: string;
  enabled: boolean;
}

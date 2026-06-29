export interface CustomizableTexts {
  // Lateral Sidebar
  sidebar_event_title: string;
  sidebar_event_subtitle: string;
  sidebar_date_label: string;
  sidebar_date_val: string;
  sidebar_start_label: string;
  sidebar_start_val: string;
  sidebar_challenge_title: string;
  sidebar_challenge_active: string;
  sidebar_payment_title: string;
  sidebar_payment_desc: string;

  // Form general & headers
  form_main_title: string;
  form_step_1_title: string;
  form_step_1_desc: string;
  form_step_2_title: string;
  form_step_2_desc: string;
  form_step_3_title: string;
  form_step_3_desc: string;
  form_step_4_title: string;
  form_step_4_desc: string;

  // Step 1: Personal Data & Camiseta
  label_nombre_completo: string;
  placeholder_nombre_completo: string;
  label_identificacion: string;
  placeholder_identificacion: string;
  label_email: string;
  placeholder_email: string;
  label_telefono: string;
  placeholder_telefono: string;
  label_fecha_nacimiento: string;
  label_genero: string;
  label_ciudad: string;
  placeholder_ciudad: string;
  label_estado: string;
  placeholder_estado: string;
  label_talla_camiseta: string;
  label_silla_ruedas: string;
  desc_silla_ruedas: string;

  // Step 2: Salud y Emergencia
  label_contacto_emergencia: string;
  placeholder_contacto_emergencia: string;
  label_telefono_emergencia: string;
  placeholder_telefono_emergencia: string;
  label_parentesco: string;
  placeholder_parentesco: string;
  label_grupo_sanguineo: string;
  label_condiciones_medicas: string;
  placeholder_condiciones_medicas: string;

  // Step 3: Pago Oficial
  label_metodo_pago: string;
  label_referencia_pago: string;
  placeholder_referencia_pago: string;
  label_fecha_pago: string;
  label_monto_pago: string;
  placeholder_monto_pago: string;
  label_comprobante: string;
  desc_comprobante: string;

  // Step 4: Firma y Confirmación
  label_firma_digital: string;
  desc_firma_digital: string;
  placeholder_firma_digital: string;
  label_declara_box_title: string;
  label_declara_box_p1: string;
  label_declara_box_p2: string;
  label_declara_box_p3: string;
  label_declara_box_p4: string;
  label_declara_box_agree: string;
}

export const DEFAULT_TEXTS: CustomizableTexts = {
  // Lateral Sidebar
  sidebar_event_title: "MEDIA MARATÓN 21K",
  sidebar_event_subtitle: "Únete a la edición 2026 de la carrera más importante de Trujillo y Valera. Supera tus límites en senderos y cumbres andinas.",
  sidebar_date_label: "FECHA",
  sidebar_date_val: "22 de Agosto, 2026",
  sidebar_start_label: "SALIDA",
  sidebar_start_val: "Parque Los Ilustres de Valera, 07:00 AM",
  sidebar_challenge_title: "DESAFÍO SELECCIONADO",
  sidebar_challenge_active: "ACTIVO",
  sidebar_payment_title: "Métodos de Pago o Datos para Realizar el Pago",
  sidebar_payment_desc: "Realiza tu pago en bolívares (tasa oficial BCV) o dólares. Luego reporta la referencia y captura en el Paso 3.",

  // Form general & headers
  form_main_title: "Inscripción",
  form_step_1_title: "Datos del Corredor",
  form_step_1_desc: "Ingresa tus datos personales reales para tu acreditación, tiempos y camiseta oficial.",
  form_step_2_title: "Salud y Emergencia",
  form_step_2_desc: "Cuéntanos sobre tu salud y dinos a quién llamar en caso de que ocurra algún inconveniente médico.",
  form_step_3_title: "Pago Oficial",
  form_step_3_desc: "Por favor ingresa los datos de tu transferencia o pago móvil para validar tu participación.",
  form_step_4_title: "Firma y Confirmación",
  form_step_4_desc: "Lee detenidamente la liberación de responsabilidad y firma digitalmente para completar tu registro.",

  // Step 1: Personal Data & Camiseta
  label_nombre_completo: "Nombre Completo",
  placeholder_nombre_completo: "Escribe tu nombre y apellido",
  label_identificacion: "Identificación / DNI",
  placeholder_identificacion: "Ej: 12345678 (Solo números)",
  label_email: "Correo Electrónico",
  placeholder_email: "tu_correo@ejemplo.com",
  label_telefono: "Teléfono Celular",
  placeholder_telefono: "Ej: 04141234567",
  label_fecha_nacimiento: "Fecha de Nacimiento",
  label_genero: "Género",
  label_ciudad: "Ciudad de Residencia",
  placeholder_ciudad: "Ej: Valera",
  label_estado: "Estado / Provincia",
  placeholder_estado: "Ej: Trujillo",
  label_talla_camiseta: "Talla de Camiseta Oficial",
  label_silla_ruedas: "Modalidad Silla de Ruedas",
  desc_silla_ruedas: "Tengo una condición de movilidad y participaré en silla de ruedas o categoría adaptada.",

  // Step 2: Salud y Emergencia
  label_contacto_emergencia: "Contacto de Emergencia",
  placeholder_contacto_emergencia: "Nombre del contacto",
  label_telefono_emergencia: "Teléfono de Emergencia",
  placeholder_telefono_emergencia: "Ej: 04169876543",
  label_parentesco: "Parentesco / Relación",
  placeholder_parentesco: "Ej: Madre, Padre, Cónyuge...",
  label_grupo_sanguineo: "Grupo Sanguíneo",
  label_condiciones_medicas: "Condiciones Médicas / Alergias",
  placeholder_condiciones_medicas: "Alergias, asma, tratamiento activo, etc. (Opcional)",

  // Step 3: Pago Oficial
  label_metodo_pago: "Método de Pago Utilizado",
  label_referencia_pago: "Número de Referencia",
  placeholder_referencia_pago: "Escribe los últimos 4-6 dígitos o número completo",
  label_fecha_pago: "Fecha del Pago",
  label_monto_pago: "Monto Cancelado (USD)",
  placeholder_monto_pago: "Ej: 60",
  label_comprobante: "Comprobante de Pago (Foto / Capture)",
  desc_comprobante: "Arrastra o haz clic para subir tu recibo (PNG, JPG, JPEG, PDF - Máx. 10MB)",

  // Step 4: Firma y Confirmación
  label_firma_digital: "Firma Digital Autorizada",
  desc_firma_digital: "Escribe tu nombre completo como firma digital. Al hacerlo, declaras que toda la información suministrada es real y aceptas los términos.",
  placeholder_firma_digital: "Escribe tu nombre y apellido para firmar",
  label_declara_box_title: "DECLARACIÓN JURADA Y DESLINDE DE RESPONSABILIDAD:",
  label_declara_box_p1: "1. Declaro estar en condiciones físicas, médicas y psicológicas óptimas para afrontar la exigencia de la carrera de montaña Media Maratón 21K, eximiendo de toda responsabilidad médica o civil a los organizadores, directores de ruta y patrocinadores oficiales (incluyendo Inversiones Feri Paz C.A. y asociados).",
  label_declara_box_p2: "2. Comprendo plenamente que correr en montaña implica riesgos intrínsecos de accidentes de terrenos irregulares, climas cambiantes de altura, hipotermia, deshidratación e incidentes de ruta, los cuales acepto asumir de manera libre y consciente.",
  label_declara_box_p3: "3. Autorizo al cuerpo de rescate y médicos del evento a prestarme la primera atención médica necesaria en ruta o trasladarme al centro de salud más cercano en caso de requerirse de urgencia, corriendo por mi cuenta o seguro los costos posteriores.",
  label_declara_box_p4: "4. Autorizo a la organización y a Feri Paz Trujillo a utilizar mi imagen (fotografías y videos de carrera) de manera libre para promociones de este y futuros eventos de la marca.",
  label_declara_box_agree: "Acepto el deslinde de responsabilidad civil y confirmo que los datos reportados en este formulario son verídicos. *",
};

const LOCAL_STORAGE_KEY = "feripaz_custom_texts";

export const getCustomTexts = (): CustomizableTexts => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with default keys to ensure compatibility if any key is missing
      return { ...DEFAULT_TEXTS, ...parsed };
    }
  } catch (e) {
    console.error("Error reading custom texts from localStorage", e);
  }
  return DEFAULT_TEXTS;
};

export const saveCustomTexts = (texts: CustomizableTexts): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(texts));
  } catch (e) {
    console.error("Error saving custom texts to localStorage", e);
  }
};

export const clearCustomTexts = (): void => {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch (e) {
    console.error("Error clearing custom texts", e);
  }
};

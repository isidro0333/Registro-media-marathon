import { Distancia, MetodoPago } from "./types";

export interface RaceDetail {
  id: Distancia;
  name: string;
  price: number;
  difficulty: "Alta" | "Media" | "Baja";
  description: string;
  routeDetails: string;
  includes: string[];
}

export const RACE_DETAILS: Record<Distancia, RaceDetail> = {
  [Distancia.K21]: {
    id: Distancia.K21,
    name: "Media Maratón 21K",
    price: 60,
    difficulty: "Alta",
    description: "La distancia reina del evento. Un recorrido técnico y espectacular de 21 kilómetros diseñado para poner a prueba tu resistencia y tu espíritu montañero en las cumbres andinas.",
    routeDetails: "Desnivel positivo de +1,150m. Puntos de control y abastecimiento estratégico en ruta. Tiempo límite: 5 horas.",
    includes: [
      "Camiseta técnica oficial Feri Paz Sport",
      "Chip de cronometraje electrónico",
      "Medalla de finalista oficial",
      "Hidratación completa y refrigerio en meta",
      "Seguro de accidentes del corredor",
      "Fotografías profesionales descargables",
      "Acceso a la zona de recuperación post-carrera"
    ]
  }
};

export const BANK_DETAILS = {
  titular: "Inversiones Feri Paz C.A.",
  rif: "J-40987654-3",
  pagoMovil: {
    banco: "Banco Mercantil (0105)",
    telefono: "0414-7241234",
    rif: "J-40987654-3"
  },
  transferencia: {
    banco: "Banco Mercantil",
    tipoCuenta: "Corriente",
    numero: "0105-0045-12-1045678901",
    correo: "pagos@feripaztrujillo.com"
  },
  zelle: {
    correo: "zelle@feripaztrujillo.com",
    titular: "Feri Paz Events LLC"
  }
};

export const STEPS = [
  { id: 1, name: "Datos del Corredor", description: "Información Personal y Talla" },
  { id: 2, name: "Salud y Emergencia", description: "Contactos Seguros" },
  { id: 3, name: "Pago Oficial", description: "Verificación de Transferencia" },
  { id: 4, name: "Firma y Confirmación", description: "Deslinde y Registro" }
];

// PHP Script to save files on hosting and/or redirect to Google Sheets
export const PHP_UPLOAD_CODE = `<?php
/**
 * ARCHIVO: upload.php
 * Ubicación sugerida: En la raíz o carpeta 'api/' de tu hosting (feripaztrujillo.com)
 * Descripción: Recibe el archivo de comprobante de pago, lo guarda en el servidor
 * y reenvía toda la información del formulario al Google Sheet automáticamente.
 */

// 1. Configurar Cabeceras CORS para permitir peticiones desde cualquier origen (o tu app)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Método no permitido"]);
    exit();
}

// 2. Definir URL de Google Apps Script Web App (Reemplazar con la tuya)
$GOOGLE_SCRIPT_URL = "TU_GOOGLE_APPS_SCRIPT_WEB_APP_URL_AQUI";

// 3. Crear directorio para almacenar comprobantes si no existe
$uploadDir = __DIR__ . "/comprobantes/";
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$fileUrl = "";

// 4. Procesar el archivo adjunto si existe
if (isset($_FILES['comprobante']) && $_FILES['comprobante']['error'] === UPLOAD_ERR_OK) {
    $fileTmpPath = $_FILES['comprobante']['tmp_name'];
    $fileName = $_FILES['comprobante']['name'];
    $fileSize = $_FILES['comprobante']['size'];
    $fileType = $_FILES['comprobante']['type'];
    
    // Validar extensión
    $fileNameCmps = explode(".", $fileName);
    $fileExtension = strtolower(end($fileNameCmps));
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'pdf'];
    
    if (in_array($fileExtension, $allowedExtensions)) {
        // Renombrar archivo para evitar duplicados y espacios
        $newFileName = "comprobante_" . time() . "_" . bin2hex(random_bytes(4)) . "." . $fileExtension;
        $dest_path = $uploadDir . $newFileName;
        
        if (move_uploaded_file($fileTmpPath, $dest_path)) {
            // Obtener URL absoluta del archivo guardado
            $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
            $host = $_SERVER['HTTP_HOST'];
            $fileUrl = $protocol . "://" . $host . dirname($_SERVER['SCRIPT_NAME']) . "/comprobantes/" . $newFileName;
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Error al guardar el archivo en el servidor."]);
            exit();
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Tipo de archivo no permitido. Solo JPG, PNG y PDF."]);
        exit();
    }
}

// 5. Capturar los datos del formulario (FormData envía los campos como $_POST)
$formData = [
    'distancia' => $_POST['distancia'] ?? '',
    'tallaCamiseta' => $_POST['tallaCamiseta'] ?? '',
    'club' => $_POST['club'] ?? '',
    'nombreCompleto' => $_POST['nombreCompleto'] ?? '',
    'identificacion' => $_POST['identificacion'] ?? '',
    'email' => $_POST['email'] ?? '',
    'telefono' => $_POST['telefono'] ?? '',
    'fechaNacimiento' => $_POST['fechaNacimiento'] ?? '',
    'genero' => $_POST['genero'] ?? '',
    'ciudad' => $_POST['ciudad'] ?? '',
    'estado' => $_POST['estado'] ?? '',
    'contactoEmergencia' => $_POST['contactoEmergencia'] ?? '',
    'telefonoEmergencia' => $_POST['telefonoEmergencia'] ?? '',
    'parentescoEmergencia' => $_POST['parentescoEmergencia'] ?? '',
    'grupoSanguineo' => $_POST['grupoSanguineo'] ?? '',
    'condicionesMedicas' => $_POST['condicionesMedicas'] ?? '',
    'metodoPago' => $_POST['metodoPago'] ?? '',
    'referenciaPago' => $_POST['referenciaPago'] ?? '',
    'fechaPago' => $_POST['fechaPago'] ?? '',
    'montoPago' => $_POST['montoPago'] ?? '',
    'comprobanteUrl' => $fileUrl, // URL física guardada en tu hosting
    'firmaDigital' => $_POST['firmaDigital'] ?? '',
    'fechaRegistro' => date("Y-m-d H:i:s")
];

// 6. Si tienes configurada la URL de Google Sheets, enviar los datos vía cURL
if ($GOOGLE_SCRIPT_URL !== "TU_GOOGLE_APPS_SCRIPT_WEB_APP_URL_AQUI" && !empty($GOOGLE_SCRIPT_URL)) {
    $ch = curl_init($GOOGLE_SCRIPT_URL);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($formData));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true); // Apps Script requiere seguir redirecciones
    
    $response = curl_exec($ch);
    $curl_error = curl_error($ch);
    curl_close($ch);
    
    if ($curl_error) {
        echo json_encode([
            "status" => "success",
            "message" => "Registro local guardado, pero falló el envío a Google Sheets.",
            "fileUrl" => $fileUrl,
            "error_sheets" => $curl_error
        ]);
    } else {
        echo json_encode([
            "status" => "success",
            "message" => "¡Registro completado exitosamente! Guardado en hosting y sincronizado con Google Sheets.",
            "fileUrl" => $fileUrl,
            "google_response" => json_decode($response)
        ]);
    }
} else {
    // Si no está configurado Google Sheets, igual devuelve éxito con el archivo
    echo json_encode([
        "status" => "success",
        "message" => "Inscripción guardada en hosting (Comprobante cargado). Pendiente configurar Google Sheets.",
        "fileUrl" => $fileUrl
    ]);
}
?>`;

// Google Apps Script Code
export const GOOGLE_SHEET_CODE = `/**
 * CÓDIGO GOOGLE APPS SCRIPT
 * Instrucciones:
 * 1. En tu Google Sheet, ve a "Extensiones" > "Apps Script".
 * 2. Borra todo el código predeterminado y pega este contenido.
 * 3. Haz clic en "Guardar" (icono de disquete).
 * 4. Haz clic en "Implementar" (Deploy) > "Nueva implementación".
 * 5. Selecciona Tipo: "Aplicación Web".
 * 6. Configura:
 *    - Descripción: "API Registro K26"
 *    - Ejecutar como: "Tú (tu_correo@gmail.com)"
 *    - Quién tiene acceso: "Cualquiera" (Any) <- ¡CRÍTICO para que la web pueda escribir!
 * 7. Haz clic en "Implementar", autoriza los permisos y copia la "URL de la aplicación web" generada.
 * 8. Pega esa URL en tu script de hosting 'upload.php' o en el panel de integraciones de esta app.
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Si la hoja está vacía, crear cabeceras automáticas
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Fecha de Registro", "Distancia", "Talla Camiseta", 
      "Nombre Completo", "Identificación/DNI", "Silla de Ruedas",
      "Fecha Nacimiento", "Ciudad", "Estado", 
      "Contacto Emergencia", "Teléfono Emergencia", "Parentesco", "Grupo Sanguíneo", "Condiciones Médicas",
      "Método de Pago", "Referencia de Pago", "Fecha de Pago", "Monto Pagado", "Enlace Comprobante", "Firma Digital"
    ]);
    // Formatear cabecera (T1 es la columna 20)
    sheet.getRange("A1:T1").setFontWeight("bold").setBackground("#3F4E40").setFontColor("#FFFFFF");
  }

  try {
    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.fechaRegistro || new Date().toISOString(),
      data.distancia,
      data.tallaCamiseta,
      data.nombreCompleto,
      "'" + data.identificacion, // Evitar formato científico de números largos
      data.sillaDeRuedas ? "Sí" : "No",
      data.fechaNacimiento,
      data.ciudad,
      data.estado,
      data.contactoEmergencia,
      "'" + data.telefonoEmergencia,
      data.parentescoEmergencia,
      data.grupoSanguineo,
      data.condicionesMedicas || "Ninguna",
      data.metodoPago,
      "'" + data.referenciaPago,
      data.fechaPago,
      Number(data.montoPago),
      data.comprobanteUrl || "No cargado",
      data.firmaDigital || "Firmado digitalmente"
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({"status": "success", "row": sheet.getLastRow()}))
                         .setMimeType(ContentService.MimeType.JSON);
                         
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({"status": "error", "message": err.toString()}))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}

// Permitir peticiones GET para verificar conexión
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({"status": "success", "message": "Conexión exitosa con Google Sheets para Media Maratón 21K."}))
                       .setMimeType(ContentService.MimeType.JSON);
}
`;

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, Database, Server, X, Code, HelpCircle } from "lucide-react";
import { PHP_UPLOAD_CODE, GOOGLE_SHEET_CODE } from "../data";

interface IntegrationGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function IntegrationGuide({ isOpen, onClose }: IntegrationGuideProps) {
  const [activeTab, setActiveTab] = useState<"sheets" | "hosting">("sheets");
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900 z-50 cursor-pointer"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl z-50 flex flex-col border-l border-slate-100 text-slate-800 overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <span className="text-xs font-bold tracking-wider text-blue-600 uppercase block mb-1">
                  Manual de Integración
                </span>
                <h3 className="text-2xl font-bold text-slate-900">
                  Conexión Profesional
                </h3>
              </div>
              <button
                id="close-guide-btn"
                onClick={onClose}
                className="p-2 text-slate-500 hover:text-blue-900 hover:bg-slate-100 rounded-full transition-colors"
                title="Cerrar manual"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Selector de Pestaña */}
            <div className="flex border-b border-slate-150 bg-slate-50">
              <button
                id="tab-sheets"
                onClick={() => setActiveTab("sheets")}
                className={`flex-1 py-4 text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  activeTab === "sheets"
                    ? "text-blue-900 border-b-2 border-blue-900 bg-white"
                    : "text-slate-400 hover:text-blue-900 hover:bg-slate-50"
                }`}
              >
                <Database className="w-4 h-4" />
                1. Google Sheets
              </button>
              <button
                id="tab-hosting"
                onClick={() => setActiveTab("hosting")}
                className={`flex-1 py-4 text-center text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  activeTab === "hosting"
                    ? "text-blue-900 border-b-2 border-blue-900 bg-white"
                    : "text-slate-400 hover:text-blue-900 hover:bg-slate-50"
                }`}
              >
                <Server className="w-4 h-4" />
                2. Guardar en tu Hosting (PHP)
              </button>
            </div>

            {/* Contenido con scroll */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === "sheets" ? (
                <div className="space-y-6">
                  <div className="bg-slate-50 p-5 rounded-lg border border-slate-150 space-y-3">
                    <h4 className="text-lg font-bold text-blue-950 flex items-center gap-2">
                      <Database className="w-5 h-5 text-blue-600" />
                      Guardar Inscripciones en Google Sheets
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Para centralizar todas tus inscripciones de la <strong>Media Maratón 21K</strong> directamente en una hoja de cálculo de Google Drive de manera automática, puedes usar un script de Google Apps Script que actúa como API receptora.
                    </p>
                  </div>

                  {/* Pasos */}
                  <div className="space-y-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Paso a Paso de Configuración:
                    </h5>
                    <ol className="space-y-3 text-xs text-slate-700 list-decimal pl-4">
                      <li>
                        Crea una nueva hoja de cálculo en tu Google Drive y nómbrala, por ejemplo, <strong className="text-blue-900">Inscripciones Media Maratón 21K</strong>.
                      </li>
                      <li>
                        En el menú superior, ve a <strong className="text-blue-900">Extensiones</strong> &gt; <strong className="text-blue-900">Apps Script</strong>.
                      </li>
                      <li>
                        Borra todo el código por defecto en el archivo <code className="bg-slate-100 px-1 rounded text-red-600">Código.gs</code> y pega el código que aparece abajo.
                      </li>
                      <li>
                        Haz clic en el icono del <strong className="text-blue-900">Disquete (Guardar)</strong>.
                      </li>
                      <li>
                        Haz clic en el botón <strong className="bg-blue-900 text-white px-2 py-0.5 rounded text-[10px]">Implementar</strong> (esquina superior derecha) &gt; <strong className="text-blue-900">Nueva implementación</strong>.
                      </li>
                      <li>
                        Selecciona el tipo de implementación haciendo clic en el engranaje: elige <strong className="text-blue-900">Aplicación Web</strong>.
                      </li>
                      <li>
                        Configura las opciones críticas:
                        <ul className="list-disc pl-4 mt-1 text-slate-500 space-y-1">
                          <li><strong>Descripción:</strong> API Registro K26</li>
                          <li><strong>Ejecutar como:</strong> Tu cuenta (tu_correo@gmail.com)</li>
                          <li><strong>Quién tiene acceso:</strong> <span className="text-blue-600 font-semibold">Cualquiera</span> (indispensable para que tu web pueda enviar los datos sin login previo).</li>
                        </ul>
                      </li>
                      <li>
                        Haz clic en <strong className="text-blue-900">Implementar</strong>, aprueba las autorizaciones de Google y copia la <strong className="text-blue-600">URL de la aplicación web</strong> que te proveerá Google.
                      </li>
                    </ol>
                  </div>

                  {/* Código */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center bg-slate-900 text-slate-400 px-4 py-2 rounded-t-md text-xs">
                      <span className="font-mono flex items-center gap-1.5 text-white">
                        <Code className="w-4 h-4 text-blue-500" /> Código.gs (Google Apps Script)
                      </span>
                      <button
                        onClick={() => copyToClipboard(GOOGLE_SHEET_CODE, "gs")}
                        className="flex items-center gap-1 hover:text-white transition-colors"
                      >
                        {copied === "gs" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-500" /> Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copiar Código
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="bg-slate-950 text-slate-100 p-4 rounded-b-md font-mono text-[11px] overflow-x-auto max-h-72 leading-relaxed border-t border-slate-800">
                      {GOOGLE_SHEET_CODE}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="bg-slate-50 p-5 rounded-lg border border-slate-150 space-y-3">
                    <h4 className="text-lg font-bold text-blue-950 flex items-center gap-2">
                      <Server className="w-5 h-5 text-blue-600" />
                      Guardar Comprobantes en tu propio Servidor (Hosting)
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Para que los comprobantes de pago (PDFs, capturas de pantalla, fotos) se almacenen directamente en tu hosting (<code className="text-blue-900">feripaztrujillo.com</code>) y no dependas de servicios de terceros, puedes usar este script PHP en tu hosting.
                    </p>
                  </div>

                  {/* Pasos */}
                  <div className="space-y-4">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Cómo subirlo a tu Hosting:
                    </h5>
                    <ol className="space-y-3 text-xs text-slate-700 list-decimal pl-4">
                      <li>
                        Abre el Administrador de Archivos de tu cPanel o conéctate por FTP a tu servidor de <strong className="text-blue-900">feripaztrujillo.com</strong>.
                      </li>
                      <li>
                        Crea un nuevo archivo llamado <strong className="text-blue-900">upload.php</strong> dentro de la carpeta pública de tu web (usualmente <strong className="text-blue-900">public_html/</strong> o en una subcarpeta como <strong className="text-blue-900">public_html/api/</strong>).
                      </li>
                      <li>
                        Pega el código de abajo dentro del archivo <strong className="text-blue-900">upload.php</strong>.
                      </li>
                      <li>
                        Modifica la línea 20 del script PHP colocando la URL que obtuviste en el paso anterior de <strong className="text-blue-600">Google Sheets</strong> (donde dice <code className="bg-slate-100 px-1 rounded text-red-600">$GOOGLE_SCRIPT_URL = ...</code>).
                      </li>
                      <li>
                        Guarda el archivo. El script creará automáticamente una carpeta llamada <strong className="text-blue-900">comprobantes/</strong> en el mismo directorio donde lo subas con los permisos correctos (<code className="text-blue-900">0755</code>) para guardar las imágenes de forma segura.
                      </li>
                      <li>
                        ¡Listo! En el panel de control de tu aplicación, coloca la URL de tu archivo en el hosting, por ejemplo: <code className="text-blue-600">https://feripaztrujillo.com/api/upload.php</code>. El formulario enviará el comprobante a tu hosting, y el hosting reenviará todos los datos con la dirección del archivo a Google Sheets.
                      </li>
                    </ol>
                  </div>

                  {/* Código PHP */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center bg-slate-900 text-slate-400 px-4 py-2 rounded-t-md text-xs">
                      <span className="font-mono flex items-center gap-1.5 text-white">
                        <Code className="w-4 h-4 text-blue-500" /> upload.php (Servidor Apache/PHP)
                      </span>
                      <button
                        onClick={() => copyToClipboard(PHP_UPLOAD_CODE, "php")}
                        className="flex items-center gap-1 hover:text-white transition-colors"
                      >
                        {copied === "php" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-500" /> Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copiar Código
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="bg-slate-950 text-slate-100 p-4 rounded-b-md font-mono text-[11px] overflow-x-auto max-h-72 leading-relaxed border-t border-gray-800">
                      {PHP_UPLOAD_CODE}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-150 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <HelpCircle className="w-4 h-4 text-blue-600" />
                ¿Necesitas asistencia técnica?
              </span>
              <span className="font-semibold text-blue-900">
                feripaztrujillo.com
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

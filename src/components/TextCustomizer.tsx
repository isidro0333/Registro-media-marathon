import React, { useState, useMemo } from "react";
import { X, Save, RotateCcw, Search, Layout, User, Activity, CreditCard, Check, Settings } from "lucide-react";
import { CustomizableTexts, DEFAULT_TEXTS, saveCustomTexts } from "../customizableText";

interface TextCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTexts: CustomizableTexts;
  onUpdate: (updatedTexts: CustomizableTexts) => void;
}

type TabType = "sidebar" | "step1" | "step2" | "step3_4";

export const TextCustomizer: React.FC<TextCustomizerProps> = ({
  isOpen,
  onClose,
  currentTexts,
  onUpdate,
}) => {
  const [texts, setTexts] = useState<CustomizableTexts>({ ...currentTexts });
  const [activeTab, setActiveTab] = useState<TabType>("sidebar");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Sync state if currentTexts changes
  React.useEffect(() => {
    if (isOpen) {
      setTexts({ ...currentTexts });
    }
  }, [currentTexts, isOpen]);

  // Handle single input changes
  const handleChange = (key: keyof CustomizableTexts, value: string) => {
    setTexts((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Reset to default texts
  const handleReset = () => {
    if (window.confirm("¿Estás seguro de que deseas restablecer todos los textos a los valores predeterminados?")) {
      setTexts({ ...DEFAULT_TEXTS });
    }
  };

  // Save changes
  const handleSave = () => {
    saveCustomTexts(texts);
    onUpdate(texts);
    setShowSavedToast(true);
    setTimeout(() => {
      setShowSavedToast(false);
      onClose();
    }, 1500);
  };

  // Definitions for tabs and fields to render dynamically and cleanly
  const fieldDefinitions = [
    {
      key: "sidebar_event_title" as keyof CustomizableTexts,
      label: "Título de Evento en Barra Lateral",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_event_subtitle" as keyof CustomizableTexts,
      label: "Subtítulo / Descripción del Evento",
      category: "sidebar",
      isTextArea: true,
    },
    {
      key: "sidebar_date_label" as keyof CustomizableTexts,
      label: "Etiqueta para Fecha",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_date_val" as keyof CustomizableTexts,
      label: "Valor de la Fecha",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_start_label" as keyof CustomizableTexts,
      label: "Etiqueta para Salida",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_start_val" as keyof CustomizableTexts,
      label: "Valor de la Salida",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_challenge_title" as keyof CustomizableTexts,
      label: "Título de Desafío Seleccionado",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_challenge_active" as keyof CustomizableTexts,
      label: "Insignia de Desafío Activo",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_payment_title" as keyof CustomizableTexts,
      label: "Título Sección de Pago en Barra Lateral",
      category: "sidebar",
      isTextArea: false,
    },
    {
      key: "sidebar_payment_desc" as keyof CustomizableTexts,
      label: "Descripción de Pago en Barra Lateral",
      category: "sidebar",
      isTextArea: true,
    },
    {
      key: "form_main_title" as keyof CustomizableTexts,
      label: "Título de Formulario de Inscripción",
      category: "sidebar",
      isTextArea: false,
    },

    // Step 1: Datos del Corredor
    {
      key: "form_step_1_title" as keyof CustomizableTexts,
      label: "Título Paso 1",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "form_step_1_desc" as keyof CustomizableTexts,
      label: "Descripción Paso 1",
      category: "step1",
      isTextArea: true,
    },
    {
      key: "label_nombre_completo" as keyof CustomizableTexts,
      label: "Etiqueta: Nombre Completo",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "placeholder_nombre_completo" as keyof CustomizableTexts,
      label: "Sugerencia: Nombre Completo",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_identificacion" as keyof CustomizableTexts,
      label: "Etiqueta: Identificación / DNI",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "placeholder_identificacion" as keyof CustomizableTexts,
      label: "Sugerencia: Identificación",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_email" as keyof CustomizableTexts,
      label: "Etiqueta: Correo Electrónico",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "placeholder_email" as keyof CustomizableTexts,
      label: "Sugerencia: Correo Electrónico",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_telefono" as keyof CustomizableTexts,
      label: "Etiqueta: Teléfono Celular",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "placeholder_telefono" as keyof CustomizableTexts,
      label: "Sugerencia: Teléfono Celular",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_fecha_nacimiento" as keyof CustomizableTexts,
      label: "Etiqueta: Fecha de Nacimiento",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_genero" as keyof CustomizableTexts,
      label: "Etiqueta: Género",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_ciudad" as keyof CustomizableTexts,
      label: "Etiqueta: Ciudad",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "placeholder_ciudad" as keyof CustomizableTexts,
      label: "Sugerencia: Ciudad",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_estado" as keyof CustomizableTexts,
      label: "Etiqueta: Estado / Provincia",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "placeholder_estado" as keyof CustomizableTexts,
      label: "Sugerencia: Estado",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_talla_camiseta" as keyof CustomizableTexts,
      label: "Etiqueta: Talla de Camiseta",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "label_silla_ruedas" as keyof CustomizableTexts,
      label: "Etiqueta: Movilidad Silla de Ruedas",
      category: "step1",
      isTextArea: false,
    },
    {
      key: "desc_silla_ruedas" as keyof CustomizableTexts,
      label: "Descripción: Silla de Ruedas",
      category: "step1",
      isTextArea: true,
    },

    // Step 2: Salud y Emergencia
    {
      key: "form_step_2_title" as keyof CustomizableTexts,
      label: "Título Paso 2",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "form_step_2_desc" as keyof CustomizableTexts,
      label: "Descripción Paso 2",
      category: "step2",
      isTextArea: true,
    },
    {
      key: "label_contacto_emergencia" as keyof CustomizableTexts,
      label: "Etiqueta: Contacto de Emergencia",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "placeholder_contacto_emergencia" as keyof CustomizableTexts,
      label: "Sugerencia: Contacto de Emergencia",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "label_telefono_emergencia" as keyof CustomizableTexts,
      label: "Etiqueta: Teléfono de Emergencia",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "placeholder_telefono_emergencia" as keyof CustomizableTexts,
      label: "Sugerencia: Teléfono de Emergencia",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "label_parentesco" as keyof CustomizableTexts,
      label: "Etiqueta: Parentesco / Relación",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "placeholder_parentesco" as keyof CustomizableTexts,
      label: "Sugerencia: Parentesco / Relación",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "label_grupo_sanguineo" as keyof CustomizableTexts,
      label: "Etiqueta: Grupo Sanguíneo",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "label_condiciones_medicas" as keyof CustomizableTexts,
      label: "Etiqueta: Condiciones Médicas",
      category: "step2",
      isTextArea: false,
    },
    {
      key: "placeholder_condiciones_medicas" as keyof CustomizableTexts,
      label: "Sugerencia: Condiciones Médicas",
      category: "step2",
      isTextArea: true,
    },

    // Step 3 & 4: Pago y Firma
    {
      key: "form_step_3_title" as keyof CustomizableTexts,
      label: "Título Paso 3 (Pago)",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "form_step_3_desc" as keyof CustomizableTexts,
      label: "Descripción Paso 3",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "label_metodo_pago" as keyof CustomizableTexts,
      label: "Etiqueta: Método de Pago",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "label_referencia_pago" as keyof CustomizableTexts,
      label: "Etiqueta: Número de Referencia",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "placeholder_referencia_pago" as keyof CustomizableTexts,
      label: "Sugerencia: Referencia de Pago",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "label_fecha_pago" as keyof CustomizableTexts,
      label: "Etiqueta: Fecha del Pago",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "label_monto_pago" as keyof CustomizableTexts,
      label: "Etiqueta: Monto Cancelado",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "placeholder_monto_pago" as keyof CustomizableTexts,
      label: "Sugerencia: Monto",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "label_comprobante" as keyof CustomizableTexts,
      label: "Etiqueta: Comprobante de Pago",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "desc_comprobante" as keyof CustomizableTexts,
      label: "Descripción: Zona para Subir Comprobante",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "form_step_4_title" as keyof CustomizableTexts,
      label: "Título Paso 4 (Firma)",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "form_step_4_desc" as keyof CustomizableTexts,
      label: "Descripción Paso 4",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "label_firma_digital" as keyof CustomizableTexts,
      label: "Etiqueta: Firma Digital",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "desc_firma_digital" as keyof CustomizableTexts,
      label: "Aviso Legal / Descripción de Firma",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "placeholder_firma_digital" as keyof CustomizableTexts,
      label: "Sugerencia: Firma Digital",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "label_declara_box_title" as keyof CustomizableTexts,
      label: "Declaración Jurada - Título de la Caja",
      category: "step3_4",
      isTextArea: false,
    },
    {
      key: "label_declara_box_p1" as keyof CustomizableTexts,
      label: "Declaración Jurada - Párrafo 1 (Condiciones físicas)",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "label_declara_box_p2" as keyof CustomizableTexts,
      label: "Declaración Jurada - Párrafo 2 (Riesgos del terreno)",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "label_declara_box_p3" as keyof CustomizableTexts,
      label: "Declaración Jurada - Párrafo 3 (Atención médica)",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "label_declara_box_p4" as keyof CustomizableTexts,
      label: "Declaración Jurada - Párrafo 4 (Uso de imagen)",
      category: "step3_4",
      isTextArea: true,
    },
    {
      key: "label_declara_box_agree" as keyof CustomizableTexts,
      label: "Declaración Jurada - Texto de Casilla de Aceptación",
      category: "step3_4",
      isTextArea: true,
    },
  ];

  // Filter fields based on active tab and search query
  const filteredFields = useMemo(() => {
    return fieldDefinitions.filter((def) => {
      const matchesTab = def.category === activeTab;
      const matchesSearch =
        searchTerm === "" ||
        def.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        texts[def.key]?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchTerm, texts]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="bg-[#101828] text-white px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-blue-400" />
            <div>
              <h3 className="text-lg font-bold">Personalización de Textos y Etiquetas</h3>
              <p className="text-xs text-slate-300">Modifica y adapta cualquier texto visible en la aplicación</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
            title="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Panel */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          
          {/* Tabs Menu */}
          <div className="w-full md:w-56 bg-slate-50 p-4 border-r border-slate-200 flex flex-row md:flex-col space-x-2 md:space-x-0 md:space-y-1.5 overflow-x-auto shrink-0">
            <button
              onClick={() => setActiveTab("sidebar")}
              className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all w-full text-left shrink-0 ${
                activeTab === "sidebar"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Layout className="w-4 h-4" />
              <span>Barra Lateral y Gral.</span>
            </button>
            <button
              onClick={() => setActiveTab("step1")}
              className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all w-full text-left shrink-0 ${
                activeTab === "step1"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Paso 1: Corredor</span>
            </button>
            <button
              onClick={() => setActiveTab("step2")}
              className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all w-full text-left shrink-0 ${
                activeTab === "step2"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Paso 2: Salud</span>
            </button>
            <button
              onClick={() => setActiveTab("step3_4")}
              className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all w-full text-left shrink-0 ${
                activeTab === "step3_4"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Pasos 3 y 4: Pago</span>
            </button>
          </div>

          {/* Editor Container */}
          <div className="flex-1 flex flex-col overflow-hidden bg-white p-6">
            
            {/* Search filter */}
            <div className="relative mb-4">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Buscar campo o etiqueta..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 transition-all"
              />
            </div>

            {/* Fields Fields Fields Scrollable area */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {filteredFields.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <p className="text-sm">No se encontraron etiquetas para esta sección.</p>
                </div>
              ) : (
                filteredFields.map((field) => {
                  const val = texts[field.key] || "";
                  return (
                    <div key={field.key} className="space-y-1.5 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-700">{field.label}</label>
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                          {field.key}
                        </span>
                      </div>
                      
                      {field.isTextArea ? (
                        <textarea
                          rows={2}
                          value={val}
                          onChange={(e) => handleChange(field.key, e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 bg-white transition-all resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => handleChange(field.key, e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 bg-white transition-all"
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-slate-600 hover:text-red-600 border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 rounded-xl transition-all w-full sm:w-auto justify-center"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restablecer Todo</span>
          </button>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 border border-transparent rounded-xl transition-all flex-1 sm:flex-initial"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center justify-center space-x-1.5 px-5 py-2 text-xs font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:transform active:scale-95 shadow-md shadow-blue-600/10 transition-all flex-1 sm:flex-initial"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Cambios</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating alert */}
      {showSavedToast && (
        <div className="absolute top-4 right-4 z-[60] bg-green-600 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center space-x-2 animate-bounce">
          <Check className="w-5 h-5 font-bold" />
          <span className="text-xs font-bold">¡Textos guardados con éxito!</span>
        </div>
      )}
    </div>
  );
};

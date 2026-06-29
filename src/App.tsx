import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar,
  Phone,
  Mail,
  User,
  MapPin,
  CreditCard,
  FileText,
  HelpCircle,
  TrendingUp,
  Shirt,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  Check,
  Award,
  Upload,
  Sparkles,
  RefreshCw,
  FolderOpen,
  Info,
  Layers,
  Database,
  Server,
  Settings,
  DollarSign,
  X
} from "lucide-react";

import { Distancia, TallaCamiseta, GrupoSanguineo, MetodoPago, RunnerRegistration, IntegrationSettings } from "./types";
import { RACE_DETAILS, BANK_DETAILS, STEPS } from "./data";
import SignaturePad from "./components/SignaturePad";
import RegistrationReceipt from "./components/RegistrationReceipt";
import IntegrationGuide from "./components/IntegrationGuide";
import { getCustomTexts, CustomizableTexts } from "./customizableText";
import { TextCustomizer } from "./components/TextCustomizer";

export default function App() {
  // Configuración de Integración Local
  const [integrations, setIntegrations] = useState<IntegrationSettings>({
    googleSheetUrl: "",
    hostingUploadUrl: "",
    enabled: false
  });

  // Mostrar Guía / Manual
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Textos y etiquetas personalizables
  const [customTexts, setCustomTexts] = useState<CustomizableTexts>(getCustomTexts());
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Guardar configuración de integración en localStorage
  useEffect(() => {
    const saved = localStorage.getItem("k26_integration_settings");
    if (saved) {
      try {
        setIntegrations(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const saveIntegrationSettings = (settings: IntegrationSettings) => {
    setIntegrations(settings);
    localStorage.setItem("k26_integration_settings", JSON.stringify(settings));
  };

  // Paso Actual del Formulario
  const [currentStep, setCurrentStep] = useState(1);

  // Datos del Formulario
  const [formData, setFormData] = useState<Partial<RunnerRegistration>>({
    distancia: Distancia.K21,
    tallaCamiseta: TallaCamiseta.M,
    grupoSanguineo: GrupoSanguineo.OPositivo,
    metodoPago: MetodoPago.PagoMovil,
    nombreCompleto: "",
    identificacion: "",
    email: "",
    telefono: "",
    fechaNacimiento: "",
    genero: "Masculino",
    ciudad: "",
    estado: "",
    sillaDeRuedas: false,
    contactoEmergencia: "",
    telefonoEmergencia: "",
    parentescoEmergencia: "Familiar",
    condicionesMedicas: "",
    referenciaPago: "",
    fechaPago: new Date().toISOString().split("T")[0],
    montoPago: RACE_DETAILS[Distancia.K21].price,
    firmaDigital: "",
    aceptaTerminos: false
  });

  // Archivo de Comprobante de Pago
  const [comprobanteFile, setComprobanteFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [dragActive, setDragActive] = useState(false);

  // Estados de Registro Finalizado
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredData, setRegisteredData] = useState<RunnerRegistration | null>(null);
  const [registeredId, setRegisteredId] = useState("");

  // Estados para alertas de validación y errores
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
  const [alertToast, setAlertToast] = useState<{ message: string; type: "error" | "success" } | null>(null);

  // Estados para tasa de cambio del dólar oficial (BCV)
  const [dolarRate, setDolarRate] = useState<number | null>(null);
  const [dolarRateDate, setDolarRateDate] = useState<string | null>(null);
  const [dolarLoading, setDolarLoading] = useState<boolean>(false);

  // Estados para tasa manual opcional (por si las APIs fallan o están desactualizadas)
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [manualRateEnabled, setManualRateEnabled] = useState<boolean>(() => {
    return localStorage.getItem("feripaz_manual_rate_enabled") === "true";
  });
  const [manualRateValue, setManualRateValue] = useState<number>(() => {
    const saved = localStorage.getItem("feripaz_manual_rate_value");
    return saved ? parseFloat(saved) : 40.0;
  });
  const [manualRateDate, setManualRateDate] = useState<string>(() => {
    const saved = localStorage.getItem("feripaz_manual_rate_date");
    return saved || new Date().toLocaleDateString("es-VE");
  });

  const triggerToast = (message: string, type: "error" | "success" = "error") => {
    setAlertToast({ message, type });
    setTimeout(() => {
      setAlertToast((curr) => curr?.message === message ? null : curr);
    }, 5000);
  };

  // Función para obtener precio actual del dólar oficial BCV con fallback y tasa manual
  const obtenerPrecioDolar = async (forceFetch = false) => {
    const isManualEnabled = localStorage.getItem("feripaz_manual_rate_enabled") === "true";
    
    if (isManualEnabled && !forceFetch) {
      const savedVal = localStorage.getItem("feripaz_manual_rate_value");
      const savedDate = localStorage.getItem("feripaz_manual_rate_date");
      const val = savedVal ? parseFloat(savedVal) : 40.0;
      setDolarRate(val);
      setDolarRateDate(savedDate || new Date().toLocaleDateString("es-VE"));
      console.log(`Usando Tasa Manual configurada: ${val} Bs.`);
      return;
    }

    setDolarLoading(true);

    // Intento 1: pyDolarVenezuela API (Scrapea directamente bcv.org.ve de forma en tiempo real)
    try {
      const response = await fetch("https://pydolarvenezuela-api.vercel.app/api/v1/dollar?page=bcv");
      if (response.ok) {
        const data = await response.json();
        const bcvData = data?.monitors?.bcv || data?.bcv || data?.monitors?.usd;
        if (bcvData && typeof bcvData.price === "number") {
          const precio = bcvData.price;
          setDolarRate(precio);
          const fecha = bcvData.last_update || bcvData.fecha || new Date().toLocaleDateString("es-VE");
          setDolarRateDate(fecha);
          console.log(`Tasa BCV obtenida en tiempo real (pyDolarVenezuela): ${precio} Bs.`);
          setDolarLoading(false);
          return;
        }
      }
    } catch (error) {
      console.warn("Fallo al consultar pyDolarVenezuela API, intentando con DolarAPI...", error);
    }

    // Intento 2: ve.dolarapi.com
    try {
      const response = await fetch("https://ve.dolarapi.com/v1/dolares/oficial");
      if (response.ok) {
        const data = await response.json();
        if (data && data.venta) {
          const precioOficial = data.venta;
          setDolarRate(precioOficial);
          console.log(`Tasa BCV obtenida (DolarAPI): ${precioOficial} Bs.`);
          
          if (data.fechaActualizacion) {
            try {
              const formattedDate = new Date(data.fechaActualizacion).toLocaleDateString("es-VE", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
              });
              setDolarRateDate(formattedDate);
            } catch {
              setDolarRateDate(new Date().toLocaleDateString("es-VE"));
            }
          } else {
            setDolarRateDate(new Date().toLocaleDateString("es-VE"));
          }
          setDolarLoading(false);
          return;
        }
      }
    } catch (error) {
      console.error("Error al obtener el precio del dólar de DolarAPI:", error);
    }

    // Fallback absoluto por defecto
    const defaultRate = 40.0;
    setDolarRate(defaultRate);
    setDolarRateDate(new Date().toLocaleDateString("es-VE") + " (Estimado)");
    setDolarLoading(false);
  };

  // Cargar tasa al montar el componente
  useEffect(() => {
    obtenerPrecioDolar();
  }, []);

  // Manejar cambio de distancia para actualizar precio automáticamente
  useEffect(() => {
    if (formData.distancia) {
      setFormData((prev) => ({
        ...prev,
        montoPago: RACE_DETAILS[prev.distancia as Distancia].price
      }));
    }
  }, [formData.distancia]);

  // Cálculo Dinámico de Edad y Categoría
  const [runnerAge, setRunnerAge] = useState<number | null>(null);
  const [runnerCategory, setRunnerCategory] = useState<string>("");

  useEffect(() => {
    if (formData.sillaDeRuedas) {
      setRunnerCategory("Silla de Ruedas");
      if (formData.fechaNacimiento) {
        const birthDate = new Date(formData.fechaNacimiento);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        setRunnerAge(age);
      } else {
        setRunnerAge(null);
      }
      return;
    }

    if (formData.fechaNacimiento) {
      const birthDate = new Date(formData.fechaNacimiento);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setRunnerAge(age);

      // Calcular Categoría por Edad
      if (age < 18) {
        setRunnerCategory("Juvenil (Menor de 18)");
      } else if (age >= 18 && age <= 39) {
        setRunnerCategory("Libre (18 a 39 años)");
      } else if (age >= 40 && age <= 49) {
        setRunnerCategory("Máster A (40 a 49 años)");
      } else {
        setRunnerCategory("Máster B (50 años en adelante)");
      }
    } else {
      setRunnerAge(null);
      setRunnerCategory("");
    }
  }, [formData.fechaNacimiento, formData.sillaDeRuedas]);

  // Manejar Cambios de Entrada Generales
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Limpiar error de validación cuando el usuario corrige el campo
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
    
    // Filtrar para que campos numéricos solo tengan números
    if (name === "identificacion" || name === "referenciaPago" || name === "telefonoEmergencia") {
      const cleanValue = value.replace(/[^0-9]/g, "");
      setFormData((prev) => ({ ...prev, [name]: cleanValue }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Drag and Drop para Archivo de Comprobante
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file: File) => {
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (allowedTypes.includes(file.type)) {
      setComprobanteFile(file);
      setFormData((prev) => ({ ...prev, comprobanteName: file.name }));
      simulateUpload();
    } else {
      alert("Tipo de archivo no permitido. Sube un archivo JPG, PNG o PDF.");
    }
  };

  // Simulación elegante de Carga del archivo de comprobante
  const simulateUpload = () => {
    setUploadStatus("uploading");
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploadStatus("success");
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  const removeComprobante = () => {
    setComprobanteFile(null);
    setUploadStatus("idle");
    setUploadProgress(0);
    setFormData((prev) => ({ ...prev, comprobanteName: undefined, comprobanteUrl: undefined }));
  };

  // Navegación de Pasos
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  // Validación Básica por Paso
  const validateStep = (step: number): boolean => {
    const errors: { [key: string]: string } = {};

    if (step === 1) {
      if (!formData.nombreCompleto?.trim()) {
        errors.nombreCompleto = "El nombre completo es obligatorio.";
      }
      if (!formData.identificacion?.trim()) {
        errors.identificacion = "La cédula / DNI es obligatoria.";
      } else if (!/^\d+$/.test(formData.identificacion)) {
        errors.identificacion = "La cédula o DNI debe contener solo números.";
      }
      if (!formData.fechaNacimiento) {
        errors.fechaNacimiento = "La fecha de nacimiento es obligatoria.";
      }
      if (!formData.tallaCamiseta) {
        errors.tallaCamiseta = "La talla de camiseta es obligatoria.";
      }
      if (!formData.ciudad?.trim()) {
        errors.ciudad = "La ciudad es obligatoria.";
      }
      if (!formData.estado?.trim()) {
        errors.estado = "El estado / provincia es obligatorio.";
      }
    }

    if (step === 2) {
      if (!formData.contactoEmergencia?.trim()) {
        errors.contactoEmergencia = "El nombre del contacto de emergencia es obligatorio.";
      }
      if (!formData.telefonoEmergencia?.trim()) {
        errors.telefonoEmergencia = "El teléfono de emergencia es obligatorio.";
      } else if (!/^\d+$/.test(formData.telefonoEmergencia)) {
        errors.telefonoEmergencia = "El teléfono debe contener solo números.";
      }
      if (!formData.parentescoEmergencia?.trim()) {
        errors.parentescoEmergencia = "El parentesco con el contacto es obligatorio.";
      }
    }

    if (step === 3) {
      if (!formData.referenciaPago?.trim()) {
        errors.referenciaPago = "El número de referencia es obligatorio.";
      } else if (!/^\d+$/.test(formData.referenciaPago)) {
        errors.referenciaPago = "La referencia de pago debe contener solo números.";
      }
      if (uploadStatus !== "success" || !comprobanteFile) {
        errors.comprobante = "El comprobante de pago es obligatorio.";
      }
    }

    if (step === 4) {
      if (!formData.firmaDigital?.trim()) {
        errors.firmaDigital = "La firma digital es obligatoria.";
      }
      if (!formData.aceptaTerminos) {
        errors.aceptaTerminos = "Debes aceptar el deslinde de responsabilidad civil.";
      }
    }

    const missingFields = Object.keys(errors);
    if (missingFields.length > 0) {
      setValidationErrors(errors);
      const errorMsg = Object.values(errors).join("\n• ");
      triggerToast(`Faltan datos obligatorios en este paso.`, "error");
      alert(`⚠️ Faltan datos o son incorrectos en el Paso ${step}:\n\n• ${errorMsg}`);
      return false;
    }

    setValidationErrors({});
    return true;
  };

  // Envío Final del Formulario
  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar el paso 4 antes de enviar
    if (!validateStep(4)) {
      return;
    }

    setIsSubmitting(true);

    // Crear ID de Registro
    const regId = "K21-" + Math.floor(100000 + Math.random() * 900000);

    // Preparar FormData para envíos reales de integración si están habilitados
    const completeData: RunnerRegistration = {
      distancia: formData.distancia as Distancia,
      tallaCamiseta: formData.tallaCamiseta as TallaCamiseta,
      nombreCompleto: formData.nombreCompleto || "",
      identificacion: formData.identificacion || "",
      email: formData.email || "",
      telefono: formData.telefono || "",
      fechaNacimiento: formData.fechaNacimiento || "",
      genero: formData.genero || "Masculino",
      ciudad: formData.ciudad || "",
      estado: formData.estado || "",
      contactoEmergencia: formData.contactoEmergencia || "",
      telefonoEmergencia: formData.telefonoEmergencia || "",
      parentescoEmergencia: formData.parentescoEmergencia || "",
      grupoSanguineo: formData.grupoSanguineo as GrupoSanguineo,
      condicionesMedicas: formData.condicionesMedicas || "Ninguna",
      metodoPago: formData.metodoPago as MetodoPago,
      referenciaPago: formData.referenciaPago || "",
      fechaPago: formData.fechaPago || "",
      montoPago: formData.montoPago || 0,
      comprobanteUrl: formData.comprobanteUrl || "Simulado en el preview",
      comprobanteName: formData.comprobanteName,
      firmaDigital: formData.firmaDigital || "",
      aceptaTerminos: !!formData.aceptaTerminos,
      sillaDeRuedas: !!formData.sillaDeRuedas
    };

    // INTENTAR ENVÍOS REALES SI ESTÁN CONFIGURADOS POR EL USUARIO
    if (integrations.enabled) {
      try {
        const sendPayload = new FormData();
        
        // Adjuntar datos generales
        Object.entries(completeData).forEach(([key, value]) => {
          sendPayload.append(key, String(value));
        });

        // Adjuntar archivo físico si se cargó en React
        if (comprobanteFile) {
          sendPayload.append("comprobante", comprobanteFile);
        }

        const uploadUrl = integrations.hostingUploadUrl || integrations.googleSheetUrl;
        
        if (uploadUrl) {
          const response = await fetch(uploadUrl, {
            method: "POST",
            body: uploadUrl === integrations.hostingUploadUrl ? sendPayload : JSON.stringify(completeData),
            headers: uploadUrl === integrations.googleSheetUrl ? { "Content-Type": "application/json" } : undefined
          });

          const resJson = await response.json();
          if (resJson.status === "success" && resJson.fileUrl) {
            completeData.comprobanteUrl = resJson.fileUrl;
          }
        }
      } catch (error) {
        console.warn("Error en la integración real, continuando con el flujo simulado local:", error);
      }
    }

    // Retrasar carga simulada para dar feedback elegante de servidor
    setTimeout(() => {
      setIsSubmitting(false);
      setRegisteredId(regId);
      setRegisteredData(completeData);
    }, 1500);
  };

  // Resetear Formulario
  const handleReset = () => {
    setFormData({
      distancia: Distancia.K21,
      tallaCamiseta: TallaCamiseta.M,
      grupoSanguineo: GrupoSanguineo.OPositivo,
      metodoPago: MetodoPago.PagoMovil,
      nombreCompleto: "",
      identificacion: "",
      email: "",
      telefono: "",
      fechaNacimiento: "",
      genero: "Masculino",
      ciudad: "",
      estado: "",
      sillaDeRuedas: false,
      contactoEmergencia: "",
      telefonoEmergencia: "",
      parentescoEmergencia: "Familiar",
      condicionesMedicas: "",
      referenciaPago: "",
      fechaPago: new Date().toISOString().split("T")[0],
      montoPago: RACE_DETAILS[Distancia.K21].price,
      firmaDigital: "",
      aceptaTerminos: false
    });
    setComprobanteFile(null);
    setUploadStatus("idle");
    setUploadProgress(0);
    setCurrentStep(1);
    setRegisteredData(null);
    setRegisteredId("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans text-slate-800 selection:bg-blue-600 selection:text-white">
      {/* Left Sidebar / Info Panel */}
      <div className="w-full lg:w-1/3 bg-[#101828] text-white p-6 md:p-10 flex flex-col justify-between shrink-0 lg:h-screen lg:overflow-y-auto">
        <div className="space-y-8">
          {/* Brand Logo & Title from Design HTML */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shrink-0 shadow-md">
              <div className="w-8 h-8 border-4 border-blue-900 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tighter uppercase leading-none">{customTexts.sidebar_event_title}</h1>
            </div>
          </div>

          <p className="text-blue-200 text-sm leading-relaxed">
            {customTexts.sidebar_event_subtitle}
          </p>

          {/* Date & Location Widgets from Design HTML */}
          <div className="space-y-3">
            <div className="flex items-center space-x-4 bg-blue-800/40 p-3.5 rounded-xl border border-blue-700/50">
              <div className="text-xs opacity-70 font-bold tracking-wider uppercase w-16">{customTexts.sidebar_date_label}</div>
              <div className="font-semibold text-sm">{customTexts.sidebar_date_val}</div>
            </div>
            <div className="flex items-center space-x-4 bg-blue-800/40 p-3.5 rounded-xl border border-blue-700/50">
              <div className="text-xs opacity-70 font-bold tracking-wider uppercase w-16">{customTexts.sidebar_start_label}</div>
              <div className="font-semibold text-sm">{customTexts.sidebar_start_val}</div>
            </div>
          </div>

          {/* Current Selection Live Widget */}
          {formData.distancia && (
            <div className="bg-blue-950/40 p-4 rounded-xl border border-blue-800/60 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">{customTexts.sidebar_challenge_title}</span>
                <span className="bg-blue-600 text-white text-[9px] px-2 py-0.5 rounded-full font-bold">{customTexts.sidebar_challenge_active}</span>
              </div>
              <div className="flex justify-between items-start gap-2">
                <span className="font-bold text-base text-white">{RACE_DETAILS[formData.distancia as Distancia].name}</span>
                <div className="text-right shrink-0">
                  <span className="font-bold text-lg text-[#9bff15] block">${RACE_DETAILS[formData.distancia as Distancia].price} USD</span>
                  {dolarRate && (
                    <span className="text-[11px] font-bold text-slate-300 block">
                      ≈ {(RACE_DETAILS[formData.distancia as Distancia].price * dolarRate).toFixed(2)} Bs.
                    </span>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-blue-100/90 leading-normal">
                {RACE_DETAILS[formData.distancia as Distancia].description}
              </p>
              {dolarRate && (
                <div className="pt-2 border-t border-blue-900/40 text-[9px] text-blue-300 flex justify-between items-center">
                  <span>Tasa BCV Oficial: <strong className="text-[#9bff15]">{dolarRate.toFixed(2)} Bs/$</strong></span>
                  {dolarRateDate && <span className="opacity-80 font-mono text-[8px]">{dolarRateDate}</span>}
                </div>
              )}
            </div>
          )}

          {/* Official Payment Coordinates inside Sidebar */}
          <div className="space-y-3 bg-blue-950/30 p-4 rounded-xl border border-blue-800/40">
            <h2 className="text-xs uppercase tracking-widest text-blue-300 font-bold flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-blue-400" /> {customTexts.sidebar_payment_title}
            </h2>
            <p className="text-[10px] text-blue-200/80 leading-normal">
              {customTexts.sidebar_payment_desc}
            </p>
            <div className="space-y-2 text-xs">
              <div className="bg-blue-900/40 p-2 rounded border border-blue-700/30">
                <span className="font-bold text-blue-300 text-[9px] tracking-wider uppercase block">Pago Móvil (Bs.)</span>
                <p className="text-[11px] text-white font-medium">{BANK_DETAILS.pagoMovil.banco} | {BANK_DETAILS.pagoMovil.telefono} | {BANK_DETAILS.pagoMovil.rif}</p>
              </div>
              <div className="bg-blue-900/40 p-2 rounded border border-blue-700/30">
                <span className="font-bold text-blue-300 text-[9px] tracking-wider uppercase block">Transferencia (Bs.)</span>
                <p className="text-[11px] text-white font-medium">{BANK_DETAILS.transferencia.banco} Cta Corriente</p>
                <p className="text-[9px] font-mono text-blue-200">{BANK_DETAILS.transferencia.numero}</p>
              </div>
              <div className="bg-blue-900/40 p-2 rounded border border-blue-700/30 flex justify-between items-center">
                <div>
                  <span className="font-bold text-blue-300 text-[9px] tracking-wider uppercase block">Zelle ($)</span>
                  <p className="text-[11px] text-white font-mono font-medium">{BANK_DETAILS.zelle.correo}</p>
                </div>
                <span className="text-xs font-black italic text-purple-300">zelle</span>
              </div>
            </div>
          </div>
        </div>

        {/* Backend Status Indicators / Configuration (From Design HTML) */}
        <div className="bg-blue-950 p-4 rounded-2xl space-y-3 mt-8">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[10px] uppercase tracking-widest text-blue-400 font-bold">Configuración de Sistemas</span>
            <div className="flex items-center space-x-2">
              <button
                id="btn-open-customizer"
                type="button"
                onClick={() => setIsCustomizerOpen(true)}
                className="text-[10px] font-bold text-amber-400 hover:text-amber-200 transition-colors underline flex items-center gap-1"
              >
                <Settings className="w-3 h-3 animate-spin-slow" />
                Personalizar Textos
              </button>
              <span className="text-blue-700 text-[10px]">|</span>
              <button
                id="btn-open-guide"
                type="button"
                onClick={() => setIsGuideOpen(true)}
                className="text-[10px] font-bold text-blue-300 hover:text-white transition-colors underline"
              >
                Manual / Guía API
              </button>
              <span className="text-blue-700 text-[10px]">|</span>
              <button
                id="btn-open-rate-config"
                type="button"
                onClick={() => setIsRateModalOpen(true)}
                className="text-[10px] font-bold text-[#9bff15] hover:text-[#9bff15]/80 transition-colors underline flex items-center gap-1"
              >
                <DollarSign className="w-3 h-3" />
                Configurar Tasa
              </button>
            </div>
          </div>
          
          <div className="flex items-center text-xs text-blue-100">
            <div className={`w-2.5 h-2.5 rounded-full mr-2 shrink-0 ${integrations.googleSheetUrl && integrations.enabled ? "bg-green-400 animate-pulse" : "bg-amber-400"}`}></div>
            <span>Sheets API: {integrations.googleSheetUrl && integrations.enabled ? "Sincronizado" : "Simulado Local"}</span>
          </div>

          <div className="flex items-center text-xs text-blue-100">
            <div className={`w-2.5 h-2.5 rounded-full mr-2 shrink-0 ${integrations.hostingUploadUrl && integrations.enabled ? "bg-green-400 animate-pulse" : "bg-amber-400"}`}></div>
            <span>Storage: {integrations.hostingUploadUrl && integrations.enabled ? "Hosting Remoto" : "Hosting Local /uploads"}</span>
          </div>

          <div className="pt-2 border-t border-blue-800/60 flex items-center justify-between">
            <label className="text-[10px] text-blue-300 cursor-pointer flex items-center gap-1">
              <input
                type="checkbox"
                checked={integrations.enabled}
                onChange={(e) => saveIntegrationSettings({ ...integrations, enabled: e.target.checked })}
                className="rounded text-blue-600 border-blue-700 bg-blue-900 focus:ring-blue-500 w-3 h-3"
              />
              Habilitar Integración Real
            </label>
          </div>
        </div>
      </div>

      {/* Right Main Form Panel */}
      <div className="w-full lg:w-2/3 p-6 md:p-10 lg:p-12 bg-white flex flex-col lg:h-screen lg:overflow-y-auto">
        {registeredData ? (
          /* SUCCESS SCREEN with credential receipt */
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl mx-auto py-4"
          >
            <RegistrationReceipt
              registration={registeredData}
              registrationId={registeredId}
              onReset={handleReset}
              dolarRate={dolarRate}
              dolarRateDate={dolarRateDate}
            />
          </motion.div>
        ) : (
          /* FORM AREA */
          <div className="flex-1 flex flex-col justify-between max-w-3xl w-full mx-auto">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
              <h2 className="text-3xl font-light text-slate-900">
                Formulario de <span className="font-bold text-blue-800">Inscripción</span>
              </h2>
              <span className="text-xs font-bold text-slate-400 border border-slate-200 px-3 py-1 rounded-full uppercase tracking-widest shrink-0">
                Paso {currentStep} de 4
              </span>
            </div>

            {/* Horizontal Progress Stepper */}
            <div className="mb-8 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl overflow-x-auto scrollbar-none flex justify-between items-center gap-4">
              {STEPS.map((step) => {
                const isCompleted = currentStep > step.id;
                const isActive = currentStep === step.id;
                return (
                  <div key={step.id} className="flex items-center gap-2 whitespace-nowrap">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                        isCompleted
                          ? "bg-blue-900 text-white"
                          : isActive
                          ? "bg-blue-600 text-white"
                          : "bg-white text-slate-400 border border-slate-200"
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.id}
                    </div>
                    <div className="text-left hidden sm:block">
                      <p className={`text-[9px] font-bold uppercase leading-none tracking-wider ${isActive ? "text-blue-900" : "text-slate-400"}`}>
                        {step.name}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Form Steps Canvas */}
            <form onSubmit={handleSubmitRegistration} className="space-y-6 flex-1 flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStep}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                                    {/* PASO 1: DATOS DEL CORREDOR Y CAMISETA */}
                      {currentStep === 1 && (
                        <div className="space-y-4">
                          <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-2xl font-bold text-slate-900">
                              {customTexts.form_step_1_title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              {customTexts.form_step_1_desc}
                            </p>
                          </div>

                          {/* Input Fields Grid */}
                          <div className="space-y-4 text-xs">
                            <div className="space-y-1.5">
                              <label className="font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-blue-600" /> {customTexts.label_nombre_completo} *
                              </label>
                              <input
                                type="text"
                                name="nombreCompleto"
                                value={formData.nombreCompleto}
                                onChange={handleInputChange}
                                required
                                placeholder={customTexts.placeholder_nombre_completo}
                                className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all ${
                                  validationErrors.nombreCompleto
                                    ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                    : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                }`}
                              />
                              {validationErrors.nombreCompleto && (
                                <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.nombreCompleto}</p>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide">
                                  {customTexts.label_identificacion} *
                                </label>
                                <input
                                  type="text"
                                  name="identificacion"
                                  value={formData.identificacion}
                                  onChange={handleInputChange}
                                  required
                                  placeholder={customTexts.placeholder_identificacion}
                                  className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all ${
                                    validationErrors.identificacion
                                      ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                  }`}
                                />
                                {validationErrors.identificacion && (
                                  <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.identificacion}</p>
                                )}
                              </div>

                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5 text-blue-600" /> {customTexts.label_fecha_nacimiento} *
                                </label>
                                <input
                                  type="date"
                                  name="fechaNacimiento"
                                  value={formData.fechaNacimiento}
                                  onChange={handleInputChange}
                                  required
                                  className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all ${
                                    validationErrors.fechaNacimiento
                                      ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                  }`}
                                />
                                {validationErrors.fechaNacimiento && (
                                  <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.fechaNacimiento}</p>
                                )}
                              </div>
                            </div>

                            {/* Talla de Camiseta Selector */}
                            <div className="space-y-2">
                              <label className="font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                                <Shirt className="w-4 h-4 text-blue-600" />
                                {customTexts.label_talla_camiseta} *
                              </label>
                              <div className="flex space-x-2">
                                {Object.values(TallaCamiseta).map((t) => {
                                  const isSelected = formData.tallaCamiseta === t;
                                  return (
                                    <button
                                      key={t}
                                      type="button"
                                      onClick={() => {
                                        setFormData((p) => ({ ...p, tallaCamiseta: t }));
                                        setValidationErrors((prev) => {
                                          const copy = { ...prev };
                                          delete copy.tallaCamiseta;
                                          return copy;
                                        });
                                      }}
                                      className={`flex-1 py-2.5 border rounded font-bold text-xs transition-all ${
                                        isSelected
                                          ? "border-blue-600 bg-blue-50 text-blue-700 font-bold"
                                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                      } ${
                                        validationErrors.tallaCamiseta ? "border-red-400 bg-red-50/5" : ""
                                      }`}
                                    >
                                      {t}
                                    </button>
                                  );
                                })}
                              </div>
                              {validationErrors.tallaCamiseta && (
                                <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.tallaCamiseta}</p>
                              )}
                            </div>

                            {/* Checkbox Modalidad Silla de Ruedas */}
                            <div className="flex items-center space-x-3 bg-slate-50 border border-slate-200 p-3.5 rounded-xl hover:bg-slate-100/50 transition-all cursor-pointer" onClick={() => setFormData((p) => ({ ...p, sillaDeRuedas: !p.sillaDeRuedas }))}>
                              <input
                                type="checkbox"
                                id="sillaDeRuedas"
                                name="sillaDeRuedas"
                                checked={formData.sillaDeRuedas || false}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  setFormData((p) => ({ ...p, sillaDeRuedas: e.target.checked }));
                                }}
                                className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                              />
                              <div className="select-none cursor-pointer">
                                <label htmlFor="sillaDeRuedas" className="text-xs font-bold text-slate-800 cursor-pointer block">
                                  {customTexts.label_silla_ruedas}
                                </label>
                                <span className="text-[10px] text-slate-500 block">{customTexts.desc_silla_ruedas}</span>
                              </div>
                            </div>

                            {/* Reactive calculated category and age representation */}
                            {runnerAge !== null && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between text-xs font-semibold"
                              >
                                <span className="text-slate-700">Edad Calculada: {runnerAge} años</span>
                                <span className="bg-blue-900 text-white px-3 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold">
                                  Cat: {runnerCategory}
                                </span>
                              </motion.div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-blue-600" /> {customTexts.label_ciudad} *
                                </label>
                                <input
                                  type="text"
                                  name="ciudad"
                                  value={formData.ciudad}
                                  onChange={handleInputChange}
                                  required
                                  placeholder={customTexts.placeholder_ciudad}
                                  className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all ${
                                    validationErrors.ciudad
                                      ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                  }`}
                                />
                                {validationErrors.ciudad && (
                                  <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.ciudad}</p>
                                )}
                              </div>

                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide">{customTexts.label_estado} *</label>
                                <input
                                  type="text"
                                  name="estado"
                                  value={formData.estado}
                                  onChange={handleInputChange}
                                  required
                                  placeholder={customTexts.placeholder_estado}
                                  className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all ${
                                    validationErrors.estado
                                      ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                  }`}
                                />
                                {validationErrors.estado && (
                                  <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.estado}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* PASO 2: SALUD Y EMERGENCIA */}
                      {currentStep === 2 && (
                        <div className="space-y-4">
                          <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-xl font-bold text-slate-900">
                              {customTexts.form_step_2_title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              {customTexts.form_step_2_desc}
                            </p>
                          </div>

                          <div className="space-y-4 text-xs">
                            <div className="space-y-1.5">
                              <label className="font-bold text-slate-500 uppercase tracking-wide">
                                {customTexts.label_contacto_emergencia} *
                              </label>
                              <input
                                type="text"
                                name="contactoEmergencia"
                                value={formData.contactoEmergencia}
                                onChange={handleInputChange}
                                required
                                placeholder={customTexts.placeholder_contacto_emergencia}
                                className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all ${
                                  validationErrors.contactoEmergencia
                                    ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                    : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                }`}
                              />
                              {validationErrors.contactoEmergencia && (
                                <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.contactoEmergencia}</p>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                                  <Phone className="w-3.5 h-3.5 text-blue-600" /> {customTexts.label_telefono_emergencia} *
                                </label>
                                <input
                                  type="tel"
                                  name="telefonoEmergencia"
                                  value={formData.telefonoEmergencia}
                                  onChange={handleInputChange}
                                  required
                                  placeholder={customTexts.placeholder_telefono_emergencia}
                                  className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all font-mono ${
                                    validationErrors.telefonoEmergencia
                                      ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                  }`}
                                />
                                {validationErrors.telefonoEmergencia && (
                                  <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.telefonoEmergencia}</p>
                                )}
                              </div>

                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide">{customTexts.label_parentesco} *</label>
                                <input
                                  type="text"
                                  name="parentescoEmergencia"
                                  value={formData.parentescoEmergencia}
                                  onChange={handleInputChange}
                                  required
                                  placeholder={customTexts.placeholder_parentesco}
                                  className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all ${
                                    validationErrors.parentescoEmergencia
                                      ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                  }`}
                                />
                                {validationErrors.parentescoEmergencia && (
                                  <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.parentescoEmergencia}</p>
                                )}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="font-bold text-slate-500 uppercase tracking-wide">{customTexts.label_grupo_sanguineo} *</label>
                              <select
                                name="grupoSanguineo"
                                value={formData.grupoSanguineo}
                                onChange={handleInputChange}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                              >
                                {Object.values(GrupoSanguineo).map((g) => (
                                  <option key={g} value={g}>
                                    Grupo {g}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <label className="font-bold text-slate-500 uppercase tracking-wide">
                                {customTexts.label_condiciones_medicas}
                              </label>
                              <textarea
                                name="condicionesMedicas"
                                value={formData.condicionesMedicas}
                                onChange={handleInputChange}
                                placeholder={customTexts.placeholder_condiciones_medicas}
                                rows={3}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* PASO 3: PAGO Y COMPROBANTE */}
                      {currentStep === 3 && (
                        <div className="space-y-4">
                          <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-2xl font-bold text-slate-900">
                              {customTexts.form_step_3_title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              {customTexts.form_step_3_desc}
                            </p>
                          </div>

                          <div className="space-y-4 text-xs">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide">{customTexts.label_metodo_pago} *</label>
                                <select
                                  name="metodoPago"
                                  value={formData.metodoPago}
                                  onChange={handleInputChange}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                >
                                  {Object.values(MetodoPago).map((m) => (
                                    <option key={m} value={m}>
                                      {m}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide">
                                  {customTexts.label_referencia_pago} *
                                </label>
                                <input
                                  type="text"
                                  name="referenciaPago"
                                  value={formData.referenciaPago}
                                  onChange={handleInputChange}
                                  required
                                  placeholder={customTexts.placeholder_referencia_pago}
                                  className={`w-full bg-slate-50 border rounded-lg p-3 text-xs outline-none transition-all font-mono ${
                                    validationErrors.referenciaPago
                                      ? "border-red-400 ring-2 ring-red-100/50 focus:border-red-500 focus:ring-red-500/20"
                                      : "border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                                  }`}
                                />
                                {validationErrors.referenciaPago && (
                                  <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.referenciaPago}</p>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <label className="font-bold text-slate-500 uppercase tracking-wide">{customTexts.label_fecha_pago} *</label>
                                <input
                                  type="date"
                                  name="fechaPago"
                                  value={formData.fechaPago}
                                  onChange={handleInputChange}
                                  required
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                                />
                              </div>

                               <div className="space-y-1.5">
                                 <label className="font-bold text-slate-500 uppercase tracking-wide">{customTexts.label_monto_pago}</label>
                                 <input
                                   type="text"
                                   name="montoPagoDisplay"
                                   value={
                                     dolarRate
                                       ? `$${formData.montoPago} USD (≈ ${(formData.montoPago * dolarRate).toFixed(2)} Bs. al BCV)`
                                       : `$${formData.montoPago} USD`
                                   }
                                   readOnly
                                   className="w-full bg-slate-100 border border-slate-200 text-slate-700 rounded-lg p-3 text-xs font-mono font-bold outline-none cursor-default"
                                 />
                                 {dolarRate && (
                                   <p className="text-[10px] text-slate-500 italic mt-1 leading-relaxed">
                                     Equivalente calculado usando la tasa oficial del Banco Central de Venezuela de <strong>{dolarRate.toFixed(2)} Bs/$</strong> {dolarRateDate ? `del ${dolarRateDate}` : ""}.
                                   </p>
                                 )}
                               </div>
                            </div>

                            {/* Drag and Drop File Upload Area */}
                            <div className="space-y-1.5">
                              <label className="font-bold text-slate-500 uppercase tracking-wide block">
                                {customTexts.label_comprobante} *
                              </label>

                              {uploadStatus === "idle" ? (
                                <div
                                  onDragEnter={handleDrag}
                                  onDragOver={handleDrag}
                                  onDragLeave={handleDrag}
                                  onDrop={handleDrop}
                                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${
                                    validationErrors.comprobante
                                      ? "border-red-400 bg-red-50/10"
                                      : dragActive
                                      ? "border-blue-500 bg-blue-50/10"
                                      : "border-slate-200 hover:border-blue-500/50"
                                  }`}
                                  onClick={() => {
                                    document.getElementById("file-input")?.click();
                                    // Limpiar error de comprobante al interactuar
                                    setValidationErrors((prev) => {
                                      const copy = { ...prev };
                                      delete copy.comprobante;
                                      return copy;
                                    });
                                  }}
                                >
                                  <Upload className="w-8 h-8 text-blue-500" />
                                  <p className="font-medium text-xs text-slate-700">
                                    Arrastra tu comprobante aquí o <span className="text-blue-600 font-bold">haz clic para buscar</span>
                                  </p>
                                  <p className="text-[10px] text-slate-400">
                                    Formatos aceptados: JPG, PNG, PDF (Máximo 10MB)
                                  </p>
                                  <input
                                    id="file-input"
                                    type="file"
                                    onChange={handleFileChange}
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    className="hidden"
                                  />
                                </div>
                              ) : (
                                <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3">
                                  <div className="flex items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                      <FolderOpen className="w-5 h-5 text-blue-500 shrink-0" />
                                      <div className="overflow-hidden">
                                        <p className="font-bold text-slate-800 truncate">
                                          {comprobanteFile?.name}
                                        </p>
                                        <p className="text-[10px] text-slate-400 font-mono">
                                          {(comprobanteFile!.size / (1024 * 1024)).toFixed(2)} MB
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={removeComprobante}
                                      className="text-xs font-semibold text-red-500 hover:text-red-700"
                                    >
                                      Quitar
                                    </button>
                                  </div>

                                  {/* Carga Animada Progress Bar */}
                                  <div className="space-y-1">
                                    <div className="flex justify-between items-center text-[10px]">
                                      <span className="text-slate-500 font-medium">
                                        {uploadStatus === "uploading" ? "Cargando archivo..." : "¡Cargado con éxito!"}
                                      </span>
                                      <span className="font-mono font-bold text-blue-700">
                                        {uploadProgress}%
                                      </span>
                                    </div>
                                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                      <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${uploadProgress}%` }}
                                        className="bg-blue-600 h-full rounded-full"
                                      />
                                    </div>
                                  </div>
                                </div>
                              )}
                              {validationErrors.comprobante && (
                                <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.comprobante}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* PASO 4: DESLINDE Y FIRMA */}
                      {currentStep === 4 && (
                        <div className="space-y-4">
                          <div className="border-b border-slate-100 pb-3">
                            <h3 className="text-2xl font-bold text-slate-900">
                              {customTexts.form_step_4_title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              {customTexts.form_step_4_desc}
                            </p>
                          </div>

                          {/* Legal Disclaimer Box */}
                          <div className="bg-slate-50 border border-slate-100 p-4 rounded-lg text-[10px] text-slate-600 space-y-2 leading-relaxed max-h-40 overflow-y-auto font-medium">
                            <p className="font-bold text-blue-900 uppercase tracking-wide text-[11px]">
                              {customTexts.label_declara_box_title}
                            </p>
                            <p>
                              {customTexts.label_declara_box_p1}
                            </p>
                            <p>
                              {customTexts.label_declara_box_p2}
                            </p>
                            <p>
                              {customTexts.label_declara_box_p3}
                            </p>
                            <p>
                              {customTexts.label_declara_box_p4}
                            </p>
                          </div>

                          {/* Signature Digital Canvas */}
                          <SignaturePad
                            initialValue={formData.firmaDigital}
                            onSave={(signature) => {
                              setFormData((prev) => ({ ...prev, firmaDigital: signature }));
                              setValidationErrors((prev) => {
                                const copy = { ...prev };
                                delete copy.firmaDigital;
                                return copy;
                              });
                            }}
                          />
                          {validationErrors.firmaDigital && (
                            <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.firmaDigital}</p>
                          )}

                          {/* Terms Agreement Checkbox */}
                          <div className="pt-2 text-xs">
                            <label className="flex items-start gap-2.5 cursor-pointer">
                              <input
                                type="checkbox"
                                name="aceptaTerminos"
                                checked={formData.aceptaTerminos}
                                onChange={(e) => {
                                  setFormData((prev) => ({ ...prev, aceptaTerminos: e.target.checked }));
                                  setValidationErrors((prev) => {
                                    const copy = { ...prev };
                                    delete copy.aceptaTerminos;
                                    return copy;
                                  });
                                }}
                                required
                                className="rounded text-blue-600 border-slate-300 focus:ring-blue-500 mt-0.5"
                              />
                              <span className="text-[11px] text-slate-600 leading-relaxed font-semibold select-none">
                                {customTexts.label_declara_box_agree}
                              </span>
                            </label>
                            {validationErrors.aceptaTerminos && (
                              <p className="text-[10px] text-red-500 font-bold mt-1">*{validationErrors.aceptaTerminos}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Nav Actions Buttons */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    {currentStep > 1 ? (
                      <button
                        type="button"
                        onClick={prevStep}
                        className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" /> Anterior
                      </button>
                    ) : (
                      <div />
                    )}

                    {currentStep < 4 ? (
                      <button
                        type="button"
                        onClick={nextStep}
                        className="px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                      >
                        Siguiente <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-md ${
                          isSubmitting ? "opacity-75 cursor-not-allowed" : ""
                        }`}
                      >
                        {isSubmitting ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" /> Procesando inscripción...
                          </>
                        ) : (
                          <>
                            Completar Inscripción <Check className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </form>
              </div>
        )}

        {/* Brand Footer */}
        <footer className="text-center text-[11px] text-slate-400 font-medium py-8 border-t border-slate-100 mt-auto">
          <p>© 2026 Media Maratón 21K. Todos los derechos reservados.</p>
          <p className="mt-1">
            Plataforma adaptada con la sofisticada estética de{" "}
            <a
              href="https://feripaztrujillo.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline font-semibold"
            >
              Feri Paz Trujillo
            </a>{" "}
            • Event & Floral Designer.
          </p>
        </footer>
      </div>

      {/* Alerta / Toast de Validación */}
      {alertToast && (
        <div className={`fixed top-5 right-5 z-[9999] max-w-sm text-white px-4 py-3 rounded-lg shadow-2xl flex items-center justify-between gap-3 border animate-pulse ${
          alertToast.type === "success" 
            ? "bg-emerald-900 border-emerald-500/30" 
            : "bg-red-900 border-red-500/30"
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-lg">{alertToast.type === "success" ? "✅" : "⚠️"}</span>
            <p className="text-xs font-bold leading-tight">{alertToast.message}</p>
          </div>
          <button
            onClick={() => setAlertToast(null)}
            className="text-white/80 hover:text-white p-1 hover:bg-white/10 rounded transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Integration Guide Sliding Drawer */}
      <IntegrationGuide isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />

      {/* Text Customizer Modal */}
      {isCustomizerOpen && (
        <TextCustomizer
          isOpen={isCustomizerOpen}
          onClose={() => setIsCustomizerOpen(false)}
          currentTexts={customTexts}
          onUpdate={(updated) => setCustomTexts(updated)}
        />
      )}

      {/* Rate Config Modal (Configure Dolar Tasa) */}
      {isRateModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
            {/* Header */}
            <div className="bg-[#101828] text-white px-6 py-4 flex justify-between items-center shrink-0">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-[#9bff15]" />
                <div>
                  <h3 className="text-sm font-bold">Configuración de Tasa de Cambio</h3>
                  <p className="text-[10px] text-slate-300">Tasa del Dólar oficial BCV o personalizada</p>
                </div>
              </div>
              <button
                onClick={() => setIsRateModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Modo de Tasa de Cambio</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setManualRateEnabled(false);
                      localStorage.setItem("feripaz_manual_rate_enabled", "false");
                      obtenerPrecioDolar(true);
                    }}
                    className={`px-3 py-2.5 rounded-lg text-xs font-bold border transition-all text-center ${
                      !manualRateEnabled
                        ? "bg-blue-50 border-blue-200 text-blue-700 shadow-sm"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Automatizada (BCV)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualRateEnabled(true);
                      localStorage.setItem("feripaz_manual_rate_enabled", "true");
                      if (!localStorage.getItem("feripaz_manual_rate_value")) {
                        localStorage.setItem("feripaz_manual_rate_value", (dolarRate || 40.0).toString());
                        setManualRateValue(dolarRate || 40.0);
                      }
                      obtenerPrecioDolar(false);
                    }}
                    className={`px-3 py-2.5 rounded-lg text-xs font-bold border transition-all text-center ${
                      manualRateEnabled
                        ? "bg-amber-50 border-amber-200 text-amber-700 shadow-sm"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Personalizada (Manual)
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 italic">
                  La tasa automatizada consulta fuentes en tiempo real que reportan el precio oficial del Banco Central de Venezuela.
                </p>
              </div>

              {manualRateEnabled ? (
                <div className="space-y-3 bg-amber-50/50 p-4 rounded-xl border border-amber-200/50">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Valor de la Tasa ($1 USD = Bs.)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      value={manualRateValue}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setManualRateValue(val);
                      }}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10 bg-white font-mono font-bold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Fecha de la Cotización</label>
                    <input
                      type="text"
                      value={manualRateDate}
                      onChange={(e) => setManualRateDate(e.target.value)}
                      placeholder="Ej: 29/06/2026"
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10 bg-white font-mono"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 bg-blue-50/50 p-4 rounded-xl border border-blue-200/50">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-600 font-medium">Tasa Actual Cargada:</span>
                    <strong className="text-sm font-mono font-bold text-blue-700">{dolarRate ? `${dolarRate.toFixed(2)} Bs.` : "Cargando..."}</strong>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <span>Fecha Actualización:</span>
                    <span className="font-mono">{dolarRateDate || "N/A"}</span>
                  </div>
                  <button
                    type="button"
                    disabled={dolarLoading}
                    onClick={() => obtenerPrecioDolar(true)}
                    className="w-full mt-1.5 py-2 px-3 bg-white hover:bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dolarLoading ? "animate-spin" : ""}`} />
                    Consultar e Intentar de Nuevo
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-end space-x-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const savedEnabled = localStorage.getItem("feripaz_manual_rate_enabled") === "true";
                  const savedValue = localStorage.getItem("feripaz_manual_rate_value");
                  const savedDate = localStorage.getItem("feripaz_manual_rate_date");
                  
                  setManualRateEnabled(savedEnabled);
                  if (savedValue) setManualRateValue(parseFloat(savedValue));
                  if (savedDate) setManualRateDate(savedDate);
                  
                  setIsRateModalOpen(false);
                }}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 border border-transparent rounded-lg transition-colors"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem("feripaz_manual_rate_enabled", manualRateEnabled ? "true" : "false");
                  if (manualRateEnabled) {
                    localStorage.setItem("feripaz_manual_rate_value", manualRateValue.toString());
                    localStorage.setItem("feripaz_manual_rate_date", manualRateDate);
                  }
                  
                  obtenerPrecioDolar(false);
                  triggerToast("¡Configuración de tasa actualizada!", "success");
                  setIsRateModalOpen(false);
                }}
                className="px-5 py-2 text-xs font-bold bg-[#101828] hover:bg-slate-800 text-white rounded-lg transition-colors shadow-md"
              >
                Guardar Tasa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

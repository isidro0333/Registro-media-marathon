import React, { useRef } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Printer, ArrowRight, Award, ShieldCheck, Shirt } from "lucide-react";
import { RunnerRegistration } from "../types";
import { RACE_DETAILS } from "../data";

interface RegistrationReceiptProps {
  registration: RunnerRegistration;
  registrationId: string;
  onReset: () => void;
  dolarRate?: number | null;
  dolarRateDate?: string | null;
}

export default function RegistrationReceipt({
  registration,
  registrationId,
  onReset,
  dolarRate,
  dolarRateDate
}: RegistrationReceiptProps) {
  const receiptRef = useRef<HTMLDivElement | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const race = RACE_DETAILS[registration.distancia];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Success Notification */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-50 text-green-600 mb-2">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold text-blue-950 tracking-tight">
          ¡Inscripción Recibida!
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Tu registro para la <strong>Media Maratón 21K</strong> ha sido procesado exitosamente. A continuación se genera tu credencial oficial de participante.
        </p>
      </div>

      {/* Elegant Editorial Receipt */}
      <div
        ref={receiptRef}
        id="official-receipt"
        className="bg-white border-2 border-slate-200 rounded-xl p-6 md:p-8 shadow-sm relative overflow-hidden print:border-0 print:shadow-none"
      >
        {/* Decorative background blur effects */}
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-blue-50 rounded-full blur-2xl opacity-45 pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-12 -mb-12 w-48 h-48 bg-slate-100 rounded-full blur-2xl opacity-45 pointer-events-none" />

        {/* Receipt Header */}
        <div className="border-b border-slate-100 pb-6 flex flex-col md:flex-row justify-between items-center gap-4 relative">
          <div className="text-center md:text-left space-y-1">
            <span className="text-[10px] font-bold tracking-wider text-blue-600 uppercase block">
              Credencial Oficial de Inscripción
            </span>
            <h3 className="text-3xl font-extrabold text-slate-900">
              Media Maratón 21K
            </h3>
            <p className="text-[10px] italic text-slate-500 font-medium">
              Plataforma adaptada para Feri Paz Trujillo
            </p>
          </div>
          <div className="text-center md:text-right space-y-1">
            <span className="inline-block bg-blue-50 text-blue-800 border border-blue-200/50 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Nº Registro: {registrationId}
            </span>
            <p className="text-[10px] text-slate-400 font-mono">
              Fecha: {new Date().toLocaleDateString("es-ES")}
            </p>
          </div>
        </div>

        {/* Decorative thin lines */}
        <div className="flex justify-center my-4 opacity-40">
          <div className="h-[1px] bg-slate-200 w-1/4" />
          <div className="w-2 h-2 rounded-full border border-blue-600 mx-2 -mt-[3.5px]" />
          <div className="h-[1px] bg-slate-200 w-1/4" />
        </div>

        {/* Main Receipt Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 text-xs">
          {/* Col 1 */}
          <div className="space-y-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                Atleta Inscrito
              </span>
              <p className="font-semibold text-slate-900 text-sm">
                {registration.nombreCompleto}
              </p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                Cédula / Identificación
              </span>
              <p className="font-medium text-slate-700">
                {registration.identificacion}
              </p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                Contacto de Correo
              </span>
              <p className="font-medium text-slate-700 break-all">
                {registration.email}
              </p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                Teléfono de Contacto
              </span>
              <p className="font-medium text-slate-700">
                {registration.telefono}
              </p>
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-4">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-150">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">
                Distancia y Categoría
              </span>
              <div className="flex items-center gap-2 mb-1">
                <Award className="w-4 h-4 text-blue-600" />
                <p className="font-bold text-blue-900 text-sm">
                  {race.name}
                </p>
              </div>
              <p className="text-[10px] text-slate-500 italic leading-normal">
                Costo total: ${race.price} USD
                {dolarRate && (
                  <span className="block text-[9px] text-slate-400 font-medium">
                    (≈ {(race.price * dolarRate).toFixed(2)} Bs. al BCV de {dolarRateDate || "hoy"})
                  </span>
                )}
              </p>
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                  Talla Camiseta
                </span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Shirt className="w-4 h-4 text-blue-600" />
                  <p className="font-semibold text-slate-700">{registration.tallaCamiseta}</p>
                </div>
              </div>
              <div className="flex-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                  Grupo Sanguíneo
                </span>
                <p className="font-bold text-red-600 mt-0.5">{registration.grupoSanguineo}</p>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-0.5">
                Contacto de Emergencia
              </span>
              <p className="font-medium text-slate-700">
                {registration.contactoEmergencia} ({registration.parentescoEmergencia})
              </p>
              <p className="text-slate-500 font-mono text-[11px] mt-0.5">
                Tlf: {registration.telefonoEmergencia}
              </p>
            </div>
          </div>
        </div>

        {/* Separator */}
        <div className="border-t border-slate-100 my-4" />

        {/* Payment Verification Block */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-blue-900 tracking-wider block">
              Detalle de Pago Verificado
            </span>
            <div className="flex flex-col gap-1 text-[11px] text-slate-600 font-medium">
              <p>Método: <strong className="text-slate-800">{registration.metodoPago}</strong></p>
              <p>Referencia: <strong className="text-slate-800 font-mono">{registration.referenciaPago}</strong></p>
              <p>Fecha: <strong className="text-slate-800">{registration.fechaPago}</strong></p>
              <p>Monto: <strong className="text-blue-800">${registration.montoPago} USD</strong></p>
            </div>
          </div>

          {/* Signature Rendering */}
          <div className="flex flex-col items-center md:items-end justify-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">
              Firma del Atleta
            </span>
            {registration.firmaDigital ? (
              <div className="bg-slate-50 border border-slate-150 rounded px-3 py-1.5 max-w-[150px] overflow-hidden">
                <img
                  src={registration.firmaDigital}
                  alt="Firma del Atleta"
                  className="max-h-12 object-contain"
                />
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic font-mono border border-dashed border-slate-200 rounded px-4 py-2">
                Firmado Electrónicamente
              </div>
            )}
            <p className="text-[9px] text-slate-400 mt-1">
              Aceptación de Deslinde Aprobada
            </p>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-center text-[10px] text-slate-400 font-medium">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            Inscripción procesada y validada en el servidor.
          </span>
          <span className="font-semibold text-slate-500">
            feripaztrujillo.com
          </span>
        </div>
      </div>

      {/* Receipt Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 print:hidden">
        <button
          id="btn-print-receipt"
          onClick={handlePrint}
          className="w-full sm:w-auto px-5 py-3 rounded-lg bg-blue-900 hover:bg-blue-800 text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
        >
          <Printer className="w-4 h-4" /> Imprimir Credencial
        </button>

        <button
          id="btn-register-new"
          onClick={onReset}
          className="w-full sm:w-auto px-5 py-3 rounded-lg border border-slate-200 hover:bg-slate-50 bg-white text-slate-700 font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
        >
          Inscribir Otro Atleta <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

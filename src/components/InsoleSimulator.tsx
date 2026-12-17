import React, { useState } from "react";
import { Footprints, Activity, Mountain, Bike, Ruler, Layers, Wind, ShieldCheck, ArrowRight, Gauge } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Sport = {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  accent: string;
  bgGradient: string;
  image: string;
  description: string;
  pressureZones: {
    heel: number; // 0-100 intensity
    arch: number;
    metatarsal: number;
    toes: number;
  };
  insoleSpecs: {
    material: string;
    density: string;
    archSupport: string;
    thickness: string;
    weight: string;
  };
  benefits: string[];
};

const sports: Sport[] = [
  {
    id: "running",
    name: "Running",
    icon: <Activity className="w-7 h-7" />,
    color: "text-sky-600",
    accent: "from-sky-500 to-sky-700",
    bgGradient: "from-sky-50 to-sky-100",
    image: "https://vibe.filesafe.space/1785790947852332436/assets/8091b5e9-3c81-4fb9-b533-08358c851dda.png",
    description: "Impacto repetitivo con fase de apoyo breve. Requiere máxima amortiguación y control de la pronación.",
    pressureZones: { heel: 85, arch: 35, metatarsal: 70, toes: 55 },
    insoleSpecs: {
      material: "EVA de alta recuperación + gel en talón",
      density: "Media-baja (40-45 Shore A)",
      archSupport: "Soporte arco longitudinal moderado",
      thickness: "6-8 mm en zona de impacto",
      weight: "Ultraligero (<45 g talla 42)",
    },
    benefits: [
      "Absorbe el impacto en cada zancada reduciendo el estrés articular",
      "Controla la pronación excesiva y previene tendinitis aquilea",
      "Mejora la propulsión en fase de despegue del antepié",
      "Reduce la fatiga muscular en carreras de larga distancia",
    ],
  },
  {
    id: "padel",
    name: "Pádel",
    icon: <Ruler className="w-7 h-7" />,
    color: "text-teal-600",
    accent: "from-teal-500 to-teal-700",
    bgGradient: "from-teal-50 to-teal-100",
    image: "https://vibe.filesafe.space/1785790947852332436/assets/611318bf-4564-4a50-a892-80e621eee618.png",
    description: "Movimientos laterales bruscos, frenados y aceleraciones. Necesita estabilidad y control de torsión.",
    pressureZones: { heel: 75, arch: 60, metatarsal: 80, toes: 65 },
    insoleSpecs: {
      material: "Carbono flexible + EVA de alta densidad",
      density: "Alta (50-55 Shore A) en zona media",
      archSupport: "Soporte arco longitudinal reforzado",
      thickness: "4-5 mm con copa talonar profunda",
      weight: "Ligero (50-55 g talla 42)",
    },
    benefits: [
      "Estabiliza el pie en cambios de dirección bruscos",
      "Refuerza la copa talonar para evitar deslizamientos laterales",
      "Distribuye la presión en el antepié durante los saques y voleas",
      "Previene esguinces y sobrecargas en el tendón rotuliano",
    ],
  },
  {
    id: "senderismo",
    name: "Senderismo",
    icon: <Mountain className="w-7 h-7" />,
    color: "text-emerald-600",
    accent: "from-emerald-500 to-emerald-700",
    bgGradient: "from-emerald-50 to-emerald-100",
    image: "https://vibe.filesafe.space/1785790947852332436/assets/f3a390f6-7009-4079-8843-05f72941fd1d.png",
    description: "Marcha prolongada sobre terreno irregular. Exige soporte estructural y distribución uniforme de presiones.",
    pressureZones: { heel: 90, arch: 70, metatarsal: 65, toes: 45 },
    insoleSpecs: {
      material: "Espuma de poliuretano + fibra de carbono plantar",
      density: "Alta (55-60 Shore A)",
      archSupport: "Soporte arco longitudinal + transversal",
      thickness: "8-10 mm con amortiguación en talón",
      weight: "Medio (60-70 g talla 42)",
    },
    benefits: [
      "Distribuye la carga en terrenos irregulares y pendientes",
      "Refuerza el arco transversal para evitar fatiga plantar",
      "Amortigua el impacto en descensos prolongados",
      "Previene ampollas y rozaduras en marchas de varias horas",
    ],
  },
  {
    id: "ciclismo",
    name: "Ciclismo",
    icon: <Bike className="w-7 h-7" />,
    color: "text-indigo-600",
    accent: "from-indigo-500 to-indigo-700",
    bgGradient: "from-indigo-50 to-indigo-100",
    image: "https://vibe.filesafe.space/1785790947852332436/assets/8ee623ce-898f-4ac7-9f87-5a1b55d89848.png",
    description: "Apoyo fijo sobre el pedal con transmisión de fuerza. Requiere rigidez y alineación metatarsal.",
    pressureZones: { heel: 20, arch: 30, metatarsal: 95, toes: 40 },
    insoleSpecs: {
      material: "Carbono rígido + cobertura fina antimicrobiana",
      density: "Muy alta (60-65 Shore A) en zona metatarsal",
      archSupport: "Soporte arco longitudinal pronunciado",
      thickness: "3-4 mm en zona de pedal",
      weight: "Ultraligero (35-40 g talla 42)",
    },
    benefits: [
      "Maximiza la transmisión de potencia al pedal",
      "Alinea la articulación metatarsofalángica con el eje del pedal",
      "Previene el adormecimiento y la neuroma de Morton",
      "Reduce la presión concentrada en el antepié en salidas largas",
    ],
  },
];

// Pressure zone color based on intensity (0-100)
const pressureColor = (intensity: number): string => {
  if (intensity >= 85) return "#ef4444"; // red
  if (intensity >= 70) return "#f97316"; // orange
  if (intensity >= 50) return "#eab308"; // yellow
  if (intensity >= 30) return "#84cc16"; // lime
  return "#22c55e"; // green
};

// Foot SVG with pressure zones — single foot baropodometric heatmap
// All pressure zones are clipped to the foot silhouette via clipPath
const FootPressureMap = ({ zones }: { zones: Sport["pressureZones"] }) => {
  const uid = zones.heel + zones.arch + zones.metatarsal + zones.toes;

  // Foot silhouette path — viewBox 0..200 wide, 0..320 tall
  // Toes at top (y~20), heel at bottom (y~300)
  const footPath =
    "M100 20 C78 18 60 28 52 44 C44 60 48 76 54 88 " +
    "C58 98 54 108 48 120 C40 134 36 150 40 166 " +
    "C44 182 50 196 56 210 C62 224 68 238 74 252 " +
    "C80 266 88 280 96 292 C104 304 116 310 130 306 " +
    "C144 302 154 290 156 274 C158 258 152 244 146 230 " +
    "C140 216 138 202 142 188 C146 174 154 162 160 148 " +
    "C166 134 170 120 166 106 C162 92 154 82 158 68 " +
    "C162 54 168 42 162 30 C156 20 142 16 126 18 " +
    "C118 19 108 19 100 20 Z";

  return (
    <svg viewBox="0 0 200 340" className="w-full h-full max-h-[360px] mx-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={`foot-clip-${uid}`}>
          <path d={footPath} />
        </clipPath>
        <radialGradient id={`heel-${uid}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={pressureColor(zones.heel)} stopOpacity="1" />
          <stop offset="60%" stopColor={pressureColor(zones.heel)} stopOpacity="0.7" />
          <stop offset="100%" stopColor={pressureColor(zones.heel)} stopOpacity="0.15" />
        </radialGradient>
        <radialGradient id={`arch-${uid}`} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={pressureColor(zones.arch)} stopOpacity="0.9" />
          <stop offset="100%" stopColor={pressureColor(zones.arch)} stopOpacity="0.1" />
        </radialGradient>
        <radialGradient id={`meta-${uid}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={pressureColor(zones.metatarsal)} stopOpacity="1" />
          <stop offset="55%" stopColor={pressureColor(zones.metatarsal)} stopOpacity="0.75" />
          <stop offset="100%" stopColor={pressureColor(zones.metatarsal)} stopOpacity="0.15" />
        </radialGradient>
        <radialGradient id={`toes-${uid}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={pressureColor(zones.toes)} stopOpacity="0.95" />
          <stop offset="100%" stopColor={pressureColor(zones.toes)} stopOpacity="0.1" />
        </radialGradient>
      </defs>

      {/* Platform background */}
      <rect x="8" y="8" width="184" height="324" rx="16" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />

      {/* Subtle sensor grid */}
      {Array.from({ length: 16 }).map((_, row) =>
        Array.from({ length: 9 }).map((_, col) => (
          <circle
            key={`g-${row}-${col}`}
            cx={20 + col * 20}
            cy={20 + row * 20}
            r="1.2"
            fill="#cbd5e1"
            opacity="0.35"
          />
        ))
      )}

      {/* Foot silhouette */}
      <path d={footPath} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2.5" />

      {/* Pressure zones — clipped to foot outline */}
      <g clipPath={`url(#foot-clip-${uid})`}>
        {/* Heel pressure */}
        <ellipse cx="112" cy="280" rx="34" ry="30" fill={`url(#heel-${uid})`} />
        <ellipse cx="112" cy="278" rx="18" ry="16" fill={pressureColor(zones.heel)} fillOpacity="0.4" />

        {/* Arch pressure */}
        <ellipse cx="100" cy="220" rx="28" ry="26" fill={`url(#arch-${uid})`} />

        {/* Metatarsal pressure — fan of 5 heads */}
        <ellipse cx="80" cy="150" rx="14" ry="12" fill={pressureColor(zones.metatarsal)} fillOpacity="0.5" />
        <ellipse cx="96" cy="142" rx="16" ry="14" fill={pressureColor(zones.metatarsal)} fillOpacity="0.55" />
        <ellipse cx="112" cy="146" rx="14" ry="12" fill={pressureColor(zones.metatarsal)} fillOpacity="0.5" />
        <ellipse cx="126" cy="154" rx="12" ry="10" fill={pressureColor(zones.metatarsal)} fillOpacity="0.4" />
        <ellipse cx="136" cy="166" rx="10" ry="9" fill={pressureColor(zones.metatarsal)} fillOpacity="0.3" />
        <ellipse cx="104" cy="150" rx="34" ry="20" fill={`url(#meta-${uid})`} />

        {/* Toes — 5 individual */}
        <ellipse cx="68" cy="70" rx="11" ry="16" fill={`url(#toes-${uid})`} />
        <ellipse cx="88" cy="56" rx="10" ry="15" fill={`url(#toes-${uid})`} />
        <ellipse cx="108" cy="58" rx="9" ry="14" fill={`url(#toes-${uid})`} />
        <ellipse cx="126" cy="68" rx="8" ry="12" fill={`url(#toes-${uid})`} />
        <ellipse cx="140" cy="84" rx="7" ry="10" fill={`url(#toes-${uid})`} />

        {/* Contour lines for clinical feel */}
        <ellipse cx="112" cy="280" rx="34" ry="30" fill="none" stroke={pressureColor(zones.heel)} strokeWidth="0.6" strokeOpacity="0.3" strokeDasharray="3 3" />
        <ellipse cx="112" cy="278" rx="20" ry="18" fill="none" stroke={pressureColor(zones.heel)} strokeWidth="0.6" strokeOpacity="0.4" strokeDasharray="3 3" />
      </g>

      {/* Pressure labels on the right side */}
      <g transform="translate(182, 70)">
        <rect x="-44" y="-10" width="40" height="18" rx="9" fill="white" stroke="#e2e8f0" strokeWidth="0.8" />
        <text x="-24" y="3" textAnchor="middle" fill={pressureColor(zones.toes)} fontSize="8.5" fontWeight="700">Dedos {zones.toes}%</text>
      </g>
      <g transform="translate(182, 150)">
        <rect x="-50" y="-10" width="46" height="18" rx="9" fill="white" stroke="#e2e8f0" strokeWidth="0.8" />
        <text x="-27" y="3" textAnchor="middle" fill={pressureColor(zones.metatarsal)} fontSize="8.5" fontWeight="700">Antepié {zones.metatarsal}%</text>
      </g>
      <g transform="translate(182, 220)">
        <rect x="-44" y="-10" width="40" height="18" rx="9" fill="white" stroke="#e2e8f0" strokeWidth="0.8" />
        <text x="-24" y="3" textAnchor="middle" fill={pressureColor(zones.arch)} fontSize="8.5" fontWeight="700">Arco {zones.arch}%</text>
      </g>
      <g transform="translate(182, 280)">
        <rect x="-44" y="-10" width="40" height="18" rx="9" fill="white" stroke="#e2e8f0" strokeWidth="0.8" />
        <text x="-24" y="3" textAnchor="middle" fill={pressureColor(zones.heel)} fontSize="8.5" fontWeight="700">Talón {zones.heel}%</text>
      </g>
    </svg>
  );
};

const InsoleSimulator = () => {
  const [selectedSport, setSelectedSport] = useState<Sport>(sports[0]);

  return (
    <section id="simulador-plantillas" className="py-20 bg-gradient-to-b from-white to-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge variant="outline" className="text-teal-700 border-teal-300 bg-teal-50 mb-3">
            <Footprints className="w-3.5 h-3.5 mr-1" />
            Herramienta Interactiva
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Simulador de Plantillas Deportivas
          </h2>
          <p className="text-slate-600 mt-3 text-sm sm:text-base">
            Selecciona tu actividad y descubre cómo se distribuyen las presiones del pie y qué tipo de plantilla personalizada recomienda nuestro estudio biomecánico.
          </p>
        </div>

        {/* Sport Selector */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {sports.map((sport) => {
            const isActive = selectedSport.id === sport.id;
            return (
              <button
                key={sport.id}
                onClick={() => setSelectedSport(sport)}
                className={`relative group rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden ${
                  isActive
                    ? `border-transparent shadow-lg`
                    : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md text-slate-700"
                }`}
              >
                {/* Sport image */}
                <div className="relative h-24 w-full overflow-hidden">
                  <img
                    src={sport.image}
                    alt={sport.name}
                    className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      isActive ? "" : "opacity-80 group-hover:opacity-100"
                    }`}
                  />
                  <div className={`absolute inset-0 ${
                    isActive
                      ? `bg-gradient-to-t ${sport.accent} opacity-75`
                      : "bg-gradient-to-t from-slate-900/60 to-slate-900/10"
                  }`} />
                  {/* Icon badge */}
                  <div className={`absolute top-2.5 left-2.5 p-2 rounded-lg inline-flex transition-colors ${
                    isActive ? "bg-white/25" : "bg-white/90"
                  }`}>
                    <span className={isActive ? "text-white" : sport.color}>
                      {sport.icon}
                    </span>
                  </div>
                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                  )}
                  {/* Name overlay on image */}
                  <h3 className={`absolute bottom-2 left-3 font-bold text-base text-white drop-shadow-md`}>
                    {sport.name}
                  </h3>
                </div>
                {/* Description */}
                <p className={`text-[11px] mt-2 p-3 leading-snug ${isActive ? "text-slate-700" : "text-slate-500"}`}>
                  {sport.description.slice(0, 60)}...
                </p>
              </button>
            );
          })}
        </div>

        {/* Main Simulator Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Pressure Map */}
          <Card className="lg:col-span-4 bg-white border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className={`bg-gradient-to-br ${selectedSport.bgGradient} p-6 text-center`}>
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide mb-1">
                Mapa de Presiones
              </h3>
              <p className="text-xs text-slate-600 mb-4">{selectedSport.name} — Distribución dinámica</p>
              <div className="flex justify-center">
                <FootPressureMap zones={selectedSport.pressureZones} />
              </div>
              {/* Legend */}
              <div className="flex items-center justify-center gap-3 mt-4 flex-wrap">
                {[
                  { label: "Máxima", color: "#ef4444" },
                  { label: "Alta", color: "#f97316" },
                  { label: "Media", color: "#eab308" },
                  { label: "Baja", color: "#84cc16" },
                  { label: "Mínima", color: "#22c55e" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[10px] text-slate-600 font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Center: Insole Specs */}
          <Card className="lg:col-span-4 bg-white border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${selectedSport.accent} text-white`}>
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Plantilla Recomendada</h3>
                  <p className="text-[11px] text-slate-500">Especificaciones técnicas personalizadas</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Layers className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Material</span>
                    <span className="text-sm text-slate-800 font-medium">{selectedSport.insoleSpecs.material}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Gauge className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Dureza</span>
                    <span className="text-sm text-slate-800 font-medium">{selectedSport.insoleSpecs.density}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Soporte del arco</span>
                    <span className="text-sm text-slate-800 font-medium">{selectedSport.insoleSpecs.archSupport}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Ruler className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Grosor</span>
                    <span className="text-sm text-slate-800 font-medium">{selectedSport.insoleSpecs.thickness}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Wind className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Peso</span>
                    <span className="text-sm text-slate-800 font-medium">{selectedSport.insoleSpecs.weight}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Right: Benefits */}
          <Card className="lg:col-span-4 bg-slate-900 text-white rounded-2xl shadow-sm overflow-hidden border-0">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${selectedSport.accent} text-white`}>
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Beneficios para {selectedSport.name}</h3>
                  <p className="text-[11px] text-slate-400">Ventajas del tratamiento personalizado</p>
                </div>
              </div>

              <div className="space-y-3">
                {selectedSport.benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-slate-800/60 rounded-xl border border-slate-700/50">
                    <span className={`flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br ${selectedSport.accent} text-white text-[11px] font-bold shrink-0`}>
                      {idx + 1}
                    </span>
                    <p className="text-sm text-slate-200 leading-relaxed">{benefit}</p>
                  </div>
                ))}
              </div>

              <a href="#contacto" className="mt-6 block">
                <div className={`w-full flex items-center justify-center gap-2 bg-gradient-to-r ${selectedSport.accent} hover:opacity-90 text-white font-semibold text-sm h-11 rounded-xl transition-opacity`}>
                  Solicitar estudio biomecánico
                  <ArrowRight className="w-4 h-4" />
                </div>
              </a>
            </div>
          </Card>
        </div>

        {/* Bottom note */}
        <p className="text-center text-xs text-slate-500 mt-8 max-w-2xl mx-auto">
          Este simulador es orientativo. El diseño final de la plantilla se determina tras un estudio biomecánico completo con plataforma de presiones 3D en nuestra clínica de Antequera.
        </p>
      </div>
    </section>
  );
};

export default InsoleSimulator;

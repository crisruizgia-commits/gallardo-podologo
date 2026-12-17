import React, { useState } from "react";
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Calendar, 
  Star, 
  ShieldCheck, 
  Activity, 
  Microscope, 
  Stethoscope, 
  Sparkles,
  ChevronRight,
  UserCheck,
  Award,
  Send,
  ArrowRight,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import InsoleSimulator from "@/components/InsoleSimulator";
import { useToast } from "@/hooks/use-toast";

type StandardTrackingFieldKey = string;
type RegisteredCustomFieldId = string;
type TrackingCustomField = { value?: unknown; label: string };
type TrackingFileField = { file?: File; label: string };
type TrackingImageDataField = { dataUrl?: string; label: string };

const postTrackingEvent = (
  trackingPayload: Record<string, unknown> & {
    formData: Record<StandardTrackingFieldKey, unknown>;
    formLabels: Record<StandardTrackingFieldKey, string>;
  },
  options: {
    customFields?: Record<RegisteredCustomFieldId, TrackingCustomField>;
    fileFields?: Record<RegisteredCustomFieldId, TrackingFileField>;
    imageDataFields?: Record<RegisteredCustomFieldId, TrackingImageDataField>;
  } = {},
) => {
  const { customFields = {}, fileFields = {}, imageDataFields = {} } = options;
  const eventPayload = {
    ...trackingPayload,
    formData: { ...trackingPayload.formData },
    formLabels: { ...trackingPayload.formLabels },
  };
  const body = new FormData();

  for (const [key, field] of Object.entries(customFields)) {
    if (field.value === undefined) continue;
    eventPayload.formData[key] = field.value;
    eventPayload.formLabels[key] = field.label;
  }

  for (const [key, field] of Object.entries(imageDataFields)) {
    const dataUrl = field.dataUrl;
    if (!dataUrl) continue;
    if (!dataUrl.startsWith("data:image/")) {
      throw new Error("Image data field must be a data:image/* base64 string");
    }
    eventPayload.formData[key] = dataUrl;
    eventPayload.formLabels[key] = field.label;
  }

  for (const [key, field] of Object.entries(fileFields)) {
    const file = field.file;
    if (!file) continue;
    if (file.size > 50 * 1024 * 1024) {
      throw new Error("File must be 50 MB or smaller");
    }
    eventPayload.formData[key] = {
      filename: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    };
    eventPayload.formLabels[key] = field.label;
    body.append(key, file, file.name);
  }

  for (const key of Object.keys(eventPayload.formData)) {
    eventPayload.formLabels[key] ||= key;
  }

  body.append("event", JSON.stringify(eventPayload));

  fetch("https://backend.leadconnectorhq.com/external-tracking/events", {
    method: "POST",
    headers: {
      version: "2021-07-28",
    },
    body,
  }).catch(() => {});
};

const Index = () => {
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Call me form state
  const [callName, setCallName] = useState("");
  const [callPhone, setCallPhone] = useState("");
  const [callTime, setCallTime] = useState("ahora");
  const [callAccepted, setCallNameAccepted] = useState(false);

  // Full contact form state
  const [contactName, setContactName] = useState("");
  const [contactSurname, setContactNameSurname] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactAccepted, setContactAccepted] = useState(false);

  const handleCallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callName || !callPhone) {
      toast({
        title: "Por favor complete los campos",
        description: "Nombre y teléfono son obligatorios para ponernos en contacto.",
        variant: "destructive"
      });
      return;
    }
    if (!callAccepted) {
      toast({
        title: "Aviso Legal",
        description: "Debe aceptar la política de privacidad para continuar.",
        variant: "destructive"
      });
      return;
    }
    toast({
      title: "¡Solicitud enviada!",
      description: `Gracias ${callName}. Le llamaremos a la brevedad posible (${callTime}).`,
    });

    const callTimeLabels: Record<string, string> = {
      ahora: "Lo antes posible",
      manana: "Por la mañana (09:00 - 13:30)",
      tarde: "Por la tarde (16:30 - 20:00)",
    };

    postTrackingEvent({
      type: "external_form_submission",
      timestamp: Date.now(),
      formId: "callback-request",
      formData: {
        first_name: callName,
        phone: callPhone,
      },
      formLabels: {
        first_name: "Nombre completo",
        phone: "Teléfono de contacto",
      },
      url: window.location.href,
      title: document.title,
      path: window.location.pathname,
      userAgent: navigator.userAgent,
      trackingId: "tk_f5155c0034d048d49a821797ab95dfe1",
      locationId: "ObS0FmfUjm0dgyh1JJpt",
      projectId: "1785790947852332436",
      sessionId: crypto.randomUUID(),
      properties: {
        deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "desktop",
        source: "ai_studio",
        projectId: "1785790947852332436",
        formName: "Callback Request Form",
      },
    }, {
      customFields: {
        dyxJs5JCjfIwni9YZ1Od: {
          value: callTimeLabels[callTime] || callTime,
          label: "Preferred Call Time",
        },
      },
    });

    setCallName("");
    setCallPhone("");
    setCallNameAccepted(false);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactPhone || !contactEmail) {
      toast({
        title: "Campos requeridos",
        description: "Por favor rellene nombre, teléfono y correo electrónico.",
        variant: "destructive"
      });
      return;
    }
    if (!contactAccepted) {
      toast({
        title: "Aviso Legal",
        description: "Por favor acepte las condiciones de protección de datos.",
        variant: "destructive"
      });
      return;
    }
    toast({
      title: "Mensaje recibido correctamente",
      description: "Nos pondremos en contacto con usted en breve para confirmar su cita.",
    });

    postTrackingEvent({
      type: "external_form_submission",
      timestamp: Date.now(),
      formId: "contact-form",
      formData: {
        first_name: contactName,
        last_name: contactSurname,
        phone: contactPhone,
        email: contactEmail,
        calendar_notes: contactMessage,
      },
      formLabels: {
        first_name: "Nombre",
        last_name: "Apellidos",
        phone: "Teléfono",
        email: "Correo Electrónico",
        calendar_notes: "Mensaje o Motivo de Consulta",
      },
      url: window.location.href,
      title: document.title,
      path: window.location.pathname,
      userAgent: navigator.userAgent,
      trackingId: "tk_f5155c0034d048d49a821797ab95dfe1",
      locationId: "ObS0FmfUjm0dgyh1JJpt",
      projectId: "1785790947852332436",
      sessionId: crypto.randomUUID(),
      properties: {
        deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "desktop",
        source: "ai_studio",
        projectId: "1785790947852332436",
        formName: "Contact Form",
      },
    });

    setContactName("");
    setContactNameSurname("");
    setContactPhone("");
    setContactEmail("");
    setContactMessage("");
    setContactAccepted(false);
  };

  const treatments = [
    {
      id: "cirugia",
      title: "Cirugía Podológica Avanzada",
      badge: "Especialidad Principal",
      description: "Cirugía mínimamente invasiva (MIS) con microincisiones para una recuperación rápida y sin dolor prolongado.",
      details: [
        "Tratamiento quirúrgico de Juanetes (Hallux Valgus)",
        "Dedos en garra, en martillo y mazo",
        "Espolón calcáneo y fascitis plantar persistente",
        "Anestesia local y alta el mismo día sin ingreso hospitalario"
      ],
      icon: <Activity className="w-6 h-6 text-primary" />
    },
    {
      id: "biomecanica",
      title: "Estudio Biomecánico de la Pisada",
      badge: "Alta Tecnología",
      description: "Análisis digital avanzado de la marcha mediante plataforma de presiones y escáner 3D para prevenir lesiones.",
      details: [
        "Evaluación estática y dinámica con sensores de alta precisión",
        "Diseño y fabricación de plantillas ortopédicas personalizadas",
        "Prevención de sobrecargas articulares en rodilla, cadera y columna",
        "Estudios específicos para deportistas y niños"
      ],
      icon: <Microscope className="w-6 h-6 text-primary" />
    },
    {
      id: "quiropodia",
      title: "Quiropodia Integral",
      badge: "Cuidado Diario",
      description: "Tratamiento preventivo y curativo de las afecciones más habituales de la piel y uñas del pie.",
      details: [
        "Eliminación de durezas, callosidades y helomas profundos",
        "Corte y fresado profesional de uñas engrosadas",
        "Hidratación y prevención del pie diabético",
        "Tratamiento de hiperhidrosis y sudoración excesiva"
      ],
      icon: <Stethoscope className="w-6 h-6 text-primary" />
    },
    {
      id: "unas-encarnadas",
      title: "Uña Encarnada (Onoquilocriptosis)",
      badge: "Tratamiento Definitivo",
      description: "Soluciones inmediatas para aliviar el dolor e infecciones recurrentes por uñas encarnadas.",
      details: [
        "Técnicas matricectomías mínimamente invasivas en consulta",
        "Solución permanente para evitar reapariciones",
        "Procedimiento indoloro bajo anestesia local focalizada",
        "Retorno a la vida normal en 24-48 horas"
      ],
      icon: <ShieldCheck className="w-6 h-6 text-primary" />
    },
    {
      id: "hongos-papilomas",
      title: "Hongos y Papilomas (Verrugas)",
      badge: "Láser & Dermopodología",
      description: "Diagnóstico preciso e intervención eficaz para eliminar infecciones fúngicas y papilomas virales.",
      details: [
        "Tratamiento de Onicomicosis (hongos en las uñas)",
        "Tratamiento eficaz para verrugas plantares (papilomas)",
        "Técnicas químicas, físicas y dermopodológicas avanzadas",
        "Protocolos de desinfección preventiva"
      ],
      icon: <Sparkles className="w-6 h-6 text-primary" />
    },
    {
      id: "deportiva-infantil",
      title: "Podología Deportiva e Infantil",
      badge: "Para Toda la Familia",
      description: "Atención especializada para mejorar el rendimiento de deportistas y corregir la pisada en edad de desarrollo.",
      details: [
        "Revisión y seguimiento del desarrollo del pie infantil",
        "Prevención de tendinitis, fascitis y esguinces en deportistas",
        "Estudio del calzado deportivo según la disciplina",
        "Plantillas técnicas ultraligeras y de alto confort"
      ],
      icon: <UserCheck className="w-6 h-6 text-primary" />
    }
  ];

  const doctorPhoto = "https://vibe.filesafe.space/1785790947852332436/assets/3f976862-e586-4d70-be3a-49fba7cc1af7.jpg";
  const clinicFacadePhoto = "https://vibe.filesafe.space/1785790947852332436/assets/821641cf-29c8-4a91-86c4-d6e6e4dd15e3.jpg";

  const galleryImages = [
    {
      src: clinicFacadePhoto,
      title: "Centro de Podología Gallardo Antequera",
      desc: "Instalaciones sanitarias en Calle Lucena, nº 18, Antequera (Málaga)."
    },
    {
      src: "https://vibe.filesafe.space/1785790947852332436/assets/b8504e60-5e82-4ec1-80df-3472e5061de9.png",
      title: "Estudio Biomecánico y Plataforma 3D",
      desc: "Análisis dinámico del pie para un diagnóstico exacto y plantillas hechas a medida."
    },
    {
      src: "https://vibe.filesafe.space/1785790947852332436/assets/592a9799-415c-4557-9c3d-b7f89495af17.png",
      title: "Atención Quirúrgica y Diagnóstica",
      desc: "Ecografía de alta frecuencia y radiología digital para valoración clínica inmediata."
    }
  ];

  const reviews = [
    {
      author: "María del Carmen R.",
      rating: 5,
      date: "Hace 2 semanas",
      comment: "Me operó de un juanete bastante molesto con cirugía de mínima incisión y el resultado ha sido sensacional. Pude caminar desde el primer día con calzado especial y sin dolores insoportables. ¡Un 10 para todo el equipo de Gallardo Podólogo!"
    },
    {
      author: "José Manuel G.",
      rating: 5,
      date: "Hace 1 mes",
      comment: "Llevaba meses sufriendo de fascitis plantar por correr. Me hicieron un estudio biomecánico con plataforma de presiones y unas plantillas personalizadas. He vuelto a entrenar sin molestias. Trato cercano y muy profesional en Antequera."
    },
    {
      author: "Elena Moreno S.",
      rating: 5,
      date: "Hace 3 semanas",
      comment: "Atendieron a mi hijo por un problema de uña encarnada muy doloroso. La solución fue rápida, prácticamente indolora y definitiva. El ambiente de la clínica transmite total limpieza y confianza."
    }
  ];

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Top Banner Contact Info */}
      <div className="bg-slate-900 text-slate-200 text-xs sm:text-sm py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6">
            <a href="tel:+34952701501" className="flex items-center gap-1.5 hover:text-sky-400 transition-colors">
              <Phone className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-semibold">952 70 15 01</span>
            </a>
            <a href="https://wa.me/34628824563" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold">WhatsApp: 628 824 563</span>
            </a>
            <a href="mailto:info@gallardopodologo.com" className="flex items-center gap-1.5 hover:text-sky-400 transition-colors">
              <Mail className="w-3.5 h-3.5 text-sky-400" />
              <span>info@gallardopodologo.com</span>
            </a>
            <div className="flex items-center gap-1.5 text-slate-300 hidden md:flex">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span>Calle Lucena, 18, Antequera (Málaga)</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              Atención Presencial y Cita Previa
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-600 to-teal-600 flex items-center justify-center text-white shadow-md shadow-sky-600/20 group-hover:scale-105 transition-transform">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 block leading-tight">
                GALLARDO <span className="text-sky-600 font-extrabold">PODÓLOGO</span>
              </span>
              <span className="text-[11px] tracking-wider uppercase text-teal-700 font-semibold block">
                CIRUGÍA &amp; PODOLOGÍA AVANZADA ANTEQUERA
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-700">
            <a href="#inicio" className="hover:text-sky-600 transition-colors">Inicio</a>
            <a href="#tratamientos" className="hover:text-sky-600 transition-colors">Tratamientos</a>
            <a href="#cirugia" className="hover:text-sky-600 transition-colors">Cirugía Podológica</a>
            <a href="#clinica" className="hover:text-sky-600 transition-colors">Instalaciones</a>
            <a href="#opiniones" className="hover:text-sky-600 transition-colors">Opiniones</a>
            <a href="#contacto" className="hover:text-sky-600 transition-colors">Contacto</a>
          </nav>

          <div className="hidden sm:flex items-center gap-3">
            <a href="tel:+34952841234">
              <Button className="bg-sky-600 hover:bg-sky-700 text-white shadow-md shadow-sky-600/20 font-semibold rounded-full px-5">
                <Phone className="w-4 h-4 mr-2" />
                Pedir Cita
              </Button>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3 shadow-xl">
            <a href="#inicio" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800 font-medium hover:text-sky-600">Inicio</a>
            <a href="#tratamientos" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800 font-medium hover:text-sky-600">Tratamientos</a>
            <a href="#cirugia" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800 font-medium hover:text-sky-600">Cirugía Podológica</a>
            <a href="#clinica" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800 font-medium hover:text-sky-600">Instalaciones</a>
            <a href="#opiniones" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800 font-medium hover:text-sky-600">Opiniones</a>
            <a href="#contacto" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-slate-800 font-medium hover:text-sky-600">Contacto</a>
            <div className="pt-2">
              <a href="tel:+34952841234" className="w-full block">
                <Button className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold">
                  <Phone className="w-4 h-4 mr-2" />
                  Llamar 952 84 12 34
                </Button>
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="inicio" className="relative bg-slate-900 text-white overflow-hidden py-16 lg:py-24 group">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://vibe.filesafe.space/1785790947852332436/assets/d7917dd0-21c4-42e3-b4b8-f070e2c90977.png" 
            alt="Clínica de podología Gallardo Antequera" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/85 via-slate-900/75 to-sky-950/80 transition-opacity duration-700 group-hover:from-slate-900/50 group-hover:via-slate-900/35 group-hover:to-sky-950/40"></div>
        </div>
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-12 space-y-6 text-center lg:text-left max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/20 text-sky-300 text-xs sm:text-sm font-medium">
              <Award className="w-4 h-4 text-sky-400" />
              <span>Clínica de Podología de Referencia en Antequera</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Cirugía Podológica Avanzada y <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400">Salud Integral del Pie</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Especialistas dedicados exclusivamente al estudio, diagnóstico ecográfico y tratamiento definitivo de las patologías del pie en Antequera. Mínima incisión, rápida recuperación y atención médica personalizada.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a href="#contacto">
                <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-sky-500 to-teal-600 hover:from-sky-600 hover:to-teal-700 text-white font-semibold text-base px-8 h-12 rounded-xl shadow-lg shadow-sky-500/25">
                  <Calendar className="w-5 h-5 mr-2" />
                  Solicitar Cita Previa
                </Button>
              </a>
              <a href="tel:+34952701501">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-700 hover:bg-slate-800 text-slate-100 font-semibold text-base px-8 h-12 rounded-xl">
                  <Phone className="w-5 h-5 mr-2 text-sky-400" />
                  Llamar: 952 70 15 01
                </Button>
              </a>
            </div>

            {/* Badges / Benefits Grid */}
            <div className="pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 gap-4 text-left">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Quirófano Propio</h4>
                  <p className="text-[11px] text-slate-400">Equipamiento moderno</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Ecografía Avanzada</h4>
                  <p className="text-[11px] text-slate-400">Diagnóstico en directo</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 col-span-2 sm:col-span-1">
                <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Radiología Digital</h4>
                  <p className="text-[11px] text-slate-400">Máxima precisión</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Doctor Profile & Medical Credentials */}
      <section id="doctor" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-sky-600 to-teal-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
                <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-xl max-w-xs">
                  <img 
                    src={doctorPhoto} 
                    alt="Dr. Pablo Gallardo Padilla - Graduado en Podología Antequera" 
                    className="w-full h-auto object-cover object-top"
                  />
                  <div className="p-4 bg-slate-900 text-white text-center">
                    <h3 className="font-bold text-lg text-white">Dr. Pablo Gallardo Padilla</h3>
                    <p className="text-xs text-sky-400 font-medium mt-0.5">Graduado en Podología</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
                <UserCheck className="w-3.5 h-3.5 text-sky-600" />
                <span>Especialista Titulado &amp; Colegiado</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Dirección Médica: Dr. Pablo Gallardo Padilla
              </h2>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Al frente del <strong>Centro de Podología Gallardo</strong> en Calle Lucena 18 de Antequera, el Dr. Pablo Gallardo Padilla cuenta con una sólida trayectoria en el diagnóstico y tratamiento quirúrgico de las afecciones del pie, ofreciendo un trato humano, riguroso y adaptado a cada paciente.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700 font-medium">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-3">
                  <Award className="w-5 h-5 text-sky-600 shrink-0" />
                  <div>
                    <span className="text-slate-500 block text-[11px]">Nº Colegiado</span>
                    <span className="font-bold text-slate-900">838290067</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" />
                  <div>
                    <span className="text-slate-500 block text-[11px]">N.I.C.A. (Registro Sanitario)</span>
                    <span className="font-bold text-slate-900">41852</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-3">
                  <Phone className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div>
                    <span className="text-slate-500 block text-[11px]">Teléfono Fijo / WhatsApp</span>
                    <span className="font-bold text-slate-900">952 70 15 01 / 628 824 563</span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="text-slate-500 block text-[11px]">Ubicación</span>
                    <span className="font-bold text-slate-900">Calle Lucena, nº 18, Antequera</span>
                  </div>
                </div>
              </div>

              {/* Insurances badge block */}
              <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-2xl space-y-2">
                <h4 className="text-xs font-bold text-sky-900 uppercase tracking-wide">Compañías Médicas Atendidas:</h4>
                <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-700">
                  <Badge variant="secondary" className="bg-white border border-slate-200 text-slate-800">Mapfre</Badge>
                  <Badge variant="secondary" className="bg-white border border-slate-200 text-slate-800">Previsión Médica</Badge>
                  <Badge variant="secondary" className="bg-white border border-slate-200 text-slate-800">Sanisur</Badge>
                  <Badge variant="secondary" className="bg-white border border-slate-200 text-slate-800">Canal Salud 24</Badge>
                  <Badge variant="secondary" className="bg-white border border-slate-200 text-slate-800">Santa Lucía</Badge>
                  <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-none">English Spoken</Badge>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Differential Value Section */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="outline" className="text-sky-700 border-sky-300 bg-sky-50 mb-2">
              Excelencia Médica en Antequera
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              ¿Por qué elegir Gallardo Podólogo?
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Aportamos una experiencia consolidada en el diagnóstico y tratamiento quirúrgico de las dolencias del pie con instalaciones de última generación.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-white border-slate-200/80 shadow-sm hover:shadow-md transition-shadow rounded-2xl p-6">
              <div className="w-12 h-11 rounded-xl bg-sky-100 flex items-center justify-center text-sky-700 font-bold text-lg mb-4">
                01
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Cirugía Mínimamente Invasiva</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Intervenciones con microincisiones sin necesidad de fijación metálica en la mayoría de casos. Menos dolor postoperatorio y rápida incorporación a la actividad diaria.
              </p>
            </Card>

            <Card className="bg-white border-slate-200/80 shadow-sm hover:shadow-md transition-shadow rounded-2xl p-6">
              <div className="w-12 h-11 rounded-xl bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-lg mb-4">
                02
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Ecografía &amp; Radiología Digital</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Contamos con tecnología diagnóstica por imagen integrada en la propia consulta para valorar ligamentos, tendones, articulaciones y espolones al instante.
              </p>
            </Card>

            <Card className="bg-white border-slate-200/80 shadow-sm hover:shadow-md transition-shadow rounded-2xl p-6">
              <div className="w-12 h-11 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg mb-4">
                03
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Tratamiento 100% Personalizado</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                No aplicamos soluciones genéricas. Cada paciente recibe un estudio riguroso de la marcha y un plan terapéutico adaptado a su ritmo de vida y edad.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Main Treatments Grid */}
      <section id="tratamientos" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-sky-600 text-xs sm:text-sm font-bold uppercase tracking-wider block mb-2">
              Nuestros Servicios Podológicos
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Especialidades y Tratamientos del Pie
            </h2>
            <p className="text-slate-600 mt-3 text-base">
              Atención clínica integral desde el cuidado quiropódico preventivo hasta las intervenciones quirúrgicas avanzadas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {treatments.map((treatment) => (
              <Card key={treatment.id} className="bg-slate-50/70 border border-slate-200/80 rounded-2xl hover:border-sky-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden">
                <CardHeader className="p-6 pb-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100">
                      {treatment.icon}
                    </div>
                    <Badge variant="secondary" className="bg-sky-100 text-sky-800 border-none font-semibold text-[11px]">
                      {treatment.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl font-bold text-slate-900">
                    {treatment.title}
                  </CardTitle>
                  <CardDescription className="text-slate-600 text-sm mt-2 leading-relaxed">
                    {treatment.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6 pt-0 space-y-3">
                  <ul className="space-y-2 border-t border-slate-200/60 pt-4">
                    {treatment.details.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-3">
                    <a href="#contacto" className="inline-flex items-center text-xs font-bold text-sky-700 hover:text-sky-800">
                      Pedir información sobre {treatment.title.toLowerCase()}
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Focus: Cirugía Podológica Avanzada */}
      <section id="cirugia" className="py-20 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <Badge className="bg-sky-500/20 text-sky-300 border-sky-400/30 font-semibold px-3 py-1">
                Especialización Quirúrgica
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Cirugía Podológica en Antequera con Quirófano Equipado
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Nos dedicamos a la corrección de deformidades estructurales del pie mediante anestesia local y técnicas avanzadas. Poseemos sala de cirugía adaptada para garantizar el máximo confort y estándares sanitarios de asepsia.
              </p>

              <div className="space-y-4 pt-2">
                <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-sky-400 shrink-0 mt-1" />
                  <div>
                    <h4 className="font-bold text-white text-sm">Juanetes y Hallux Valgus</h4>
                    <p className="text-xs text-slate-300 mt-0.5">Corrección alineada del primer metatarsiano sin dolor prolongado y con deambulación inmediata postoperatoria.</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-teal-400 shrink-0 mt-1" />
                  <div>
                    <h4 className="font-bold text-white text-sm">Dedos en Garra, Martillo y Mazo</h4>
                    <p className="text-xs text-slate-300 mt-0.5">Eliminación del roce doloroso con el calzado y recuperación de la forma anatómica natural.</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700 flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-1" />
                  <div>
                    <h4 className="font-bold text-white text-sm">Espolón Calcáneo y Fascitis Plantar</h4>
                    <p className="text-xs text-slate-300 mt-0.5">Procedimientos liberadores para casos rebeldes al tratamiento conservador.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <a href="#contacto">
                  <Button className="bg-sky-500 hover:bg-sky-600 text-white font-semibold h-11 px-6 rounded-xl">
                    Solicitar Valoración Quirúrgica
                  </Button>
                </a>
                <a href="tel:+34952841234" className="text-sm text-slate-300 hover:text-white flex items-center gap-2">
                  <Phone className="w-4 h-4 text-sky-400" />
                  Consulta directa: 952 84 12 34
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-700 group">
                <img 
                  src={galleryImages[0].src} 
                  alt="Clínica Gallardo Podólogo Antequera" 
                  className="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="text-sky-400 font-bold text-xs uppercase tracking-wider block mb-1">Instalaciones Sanitarias Homologadas</span>
                  <h3 className="text-lg font-bold text-white">Gabinete y Sala Quirúrgica en Antequera</h3>
                  <p className="text-xs text-slate-300 mt-1">Ambiente esterilizado con aparatología médica de alta precisión.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery & Facilities Section */}
      <section id="clinica" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-teal-700 text-xs sm:text-sm font-bold uppercase tracking-wider block mb-2">
              Nuestra Clínica
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Tecnología e Instalaciones en Antequera
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Espacio diseñado para tu comodidad y seguridad sanitaria con salas de diagnóstico y tratamiento avanzado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {galleryImages.map((img, index) => (
              <Card key={index} className="bg-white border-slate-200 overflow-hidden rounded-2xl shadow-sm hover:shadow-md transition-all">
                <div className="h-56 overflow-hidden">
                  <img 
                    src={img.src} 
                    alt={img.title} 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="font-bold text-slate-900 text-base mb-1">{img.title}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed">{img.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Insole Simulator */}
      <InsoleSimulator />

      {/* Patient Reviews Section */}
      <section id="opiniones" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="flex items-center justify-center gap-1 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Lo que opinan nuestros pacientes
            </h2>
            <p className="text-slate-600 mt-2 text-sm">
              La satisfacción y recuperación de nuestros pacientes es nuestro mayor compromiso en Antequera.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((review, i) => (
              <Card key={i} className="bg-slate-50 border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between">
                <CardContent className="p-0 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {[...Array(review.rating)].map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">{review.date}</span>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed italic">
                    "{review.comment}"
                  </p>
                </CardContent>
                <div className="pt-4 mt-4 border-t border-slate-200/60 flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">{review.author}</span>
                  <Badge variant="outline" className="text-[10px] text-emerald-700 border-emerald-300 bg-emerald-50">
                    Paciente Verificado
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Preguntas Frecuentes
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              Respuestas a las dudas más comunes sobre la atención podológica y cirugía del pie.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            <AccordionItem value="item-1" className="bg-white border border-slate-200 rounded-xl px-5">
              <AccordionTrigger className="font-bold text-slate-900 text-sm sm:text-base hover:no-underline">
                ¿La cirugía podológica requiere ingreso hospitalario?
              </AccordionTrigger>
              <AccordionContent className="text-slate-600 text-xs sm:text-sm leading-relaxed pb-4">
                En la inmensa mayoría de casos se trata de cirugía ambulatoria bajo anestesia local. El paciente regresa a su domicilio el mismo día caminando con un calzado posquirúrgico especial.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="bg-white border border-slate-200 rounded-xl px-5">
              <AccordionTrigger className="font-bold text-slate-900 text-sm sm:text-base hover:no-underline">
                ¿En qué consiste el estudio biomecánico de la pisada?
              </AccordionTrigger>
              <AccordionContent className="text-slate-600 text-xs sm:text-sm leading-relaxed pb-4">
                Realizamos una exploración articular y muscular minuciosamente en camilla, seguida del análisis de presiones en plataforma digital 3D tanto en estático como en carrera/marcha para detectar descompensaciones.
              </AccordionContent>
            </AccordionItem>

              <AccordionItem value="item-3" className="bg-white border border-slate-200 rounded-xl px-5">
                <AccordionTrigger className="font-bold text-slate-900 text-sm sm:text-base hover:no-underline">
                  ¿Cómo puedo solicitar mi cita previa en Antequera?
                </AccordionTrigger>
                <AccordionContent className="text-slate-600 text-xs sm:text-sm leading-relaxed pb-4">
                  Puedes llamarnos directamente al 952 70 15 01 o al WhatsApp 628 824 563, utilizar el formulario de llamada o enviar tus datos a través de nuestro formulario web.
                </AccordionContent>
              </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Main Full Contact Section */}
      <section id="contacto" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 text-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl overflow-hidden relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
              
              {/* Info Column */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <Badge className="bg-sky-500/20 text-sky-300 border-sky-400/30 mb-2">
                    Atención Directa
                  </Badge>
                  <h2 className="text-3xl font-extrabold text-white tracking-tight">
                    Contactar con la Clínica
                  </h2>
                  <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                    Estamos situados en el corazón de Antequera. Ponte en contacto con nosotros para cualquier consulta o solicitud de cita previa.
                  </p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-slate-800 rounded-xl text-sky-400 border border-slate-700">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-200 text-sm">Dirección</h4>
                      <p className="text-slate-300 text-xs mt-0.5">Calle Lucena, nº 18</p>
                      <p className="text-slate-400 text-xs">29200 Antequera, Málaga</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-slate-800 rounded-xl text-teal-400 border border-slate-700">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-200 text-sm">Teléfono &amp; WhatsApp</h4>
                      <a href="tel:+34952701501" className="text-sky-400 hover:underline font-semibold text-sm block mt-0.5">
                        952 70 15 01
                      </a>
                      <a href="https://wa.me/34628824563" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline font-semibold text-xs block mt-0.5">
                        WhatsApp: 628 824 563
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-slate-800 rounded-xl text-emerald-400 border border-slate-700">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-200 text-sm">Correo Electrónico</h4>
                      <a href="mailto:info@gallardopodologo.com" className="text-slate-300 hover:text-white text-xs mt-0.5 block">
                        info@gallardopodologo.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-slate-800 rounded-xl text-amber-400 border border-slate-700">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-200 text-sm">Horario de Consulta</h4>
                      <p className="text-slate-300 text-xs mt-0.5">De Lunes a Viernes</p>
                      <p className="text-slate-400 text-xs">Mañanas: 09:00 - 13:30 h | Tardes: 16:30 - 20:00 h</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Column */}
              <div className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-xl">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Formulario de Consulta o Cita</h3>
                <p className="text-xs text-slate-500 mb-6">Rellene sus datos y nuestro equipo le responderá a la mayor brevedad.</p>

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="c-name" className="text-xs font-semibold">Nombre *</Label>
                      <Input 
                        id="c-name" 
                        placeholder="Tu nombre" 
                        value={contactName} 
                        onChange={(e) => setContactName(e.target.value)}
                        className="h-10 bg-slate-50"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="c-surname" className="text-xs font-semibold">Apellidos</Label>
                      <Input 
                        id="c-surname" 
                        placeholder="Tus apellidos" 
                        value={contactSurname} 
                        onChange={(e) => setContactNameSurname(e.target.value)}
                        className="h-10 bg-slate-50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="c-phone" className="text-xs font-semibold">Teléfono *</Label>
                      <Input 
                        id="c-phone" 
                        type="tel" 
                        placeholder="Nº de teléfono" 
                        value={contactPhone} 
                        onChange={(e) => setContactPhone(e.target.value)}
                        className="h-10 bg-slate-50"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="c-email" className="text-xs font-semibold">Correo Electrónico *</Label>
                      <Input 
                        id="c-email" 
                        type="email" 
                        placeholder="tu@email.com" 
                        value={contactEmail} 
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="h-10 bg-slate-50"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="c-message" className="text-xs font-semibold">Mensaje o Motivo de Consulta</Label>
                    <textarea 
                      id="c-message" 
                      rows={3} 
                      placeholder="Descríbanos brevemente su molestia o tratamiento de interés..." 
                      value={contactMessage} 
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full rounded-md border border-input bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>

                  <div className="flex items-start gap-2 pt-1">
                    <Checkbox 
                      id="c-terms" 
                      checked={contactAccepted}
                      onCheckedChange={(checked) => setContactAccepted(checked === true)}
                      className="mt-0.5"
                    />
                    <Label htmlFor="c-terms" className="text-[11px] text-slate-600 leading-tight">
                      He leído y acepto el <a href="#aviso-legal" className="text-sky-600 underline">Aviso Legal y la Política de Privacidad</a> de protección de datos.
                    </Label>
                  </div>

                  <Button type="submit" className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold h-11 rounded-xl shadow-md">
                    <Send className="w-4 h-4 mr-2" />
                    Enviar Solicitud
                  </Button>
                </form>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 text-xs py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-white font-bold text-lg">
                <Stethoscope className="w-5 h-5 text-sky-400" />
                <span>GALLARDO PODÓLOGO</span>
              </div>
              <p className="text-slate-400 leading-relaxed text-xs">
                Clínica podológica especializada en cirugía del pie, ecografía avanzada y estudios biomecánicos de la pisada en Antequera (Málaga).
              </p>
            </div>

            <div>
              <h4 className="text-slate-200 font-bold text-sm mb-3">Especialidades</h4>
              <ul className="space-y-2">
                <li><a href="#cirugia" className="hover:text-white transition-colors">Cirugía Podológica Avanzada</a></li>
                <li><a href="#tratamientos" className="hover:text-white transition-colors">Estudio Biomecánico 3D</a></li>
                <li><a href="#tratamientos" className="hover:text-white transition-colors">Tratamiento de Uña Encarnada</a></li>
                <li><a href="#tratamientos" className="hover:text-white transition-colors">Quiropodia y Dermopodología</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-slate-200 font-bold text-sm mb-3">Contacto Antequera</h4>
              <ul className="space-y-2">
                <li>Teléfono: <a href="tel:+34952701501" className="text-sky-400 hover:underline">952 70 15 01</a></li>
                <li>WhatsApp: <a href="https://wa.me/34628824563" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">628 824 563</a></li>
                <li>Email: info@gallardopodologo.com</li>
                <li>Ubicación: Calle Lucena 18, 29200 Antequera (Málaga)</li>
              </ul>
            </div>

            <div id="aviso-legal">
              <h4 className="text-slate-200 font-bold text-sm mb-3">Información Legal</h4>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Los datos personales recogidos serán tratados conforme a la normativa de Protección de Datos para atender sus consultas y gestión de citas. Puedes ejercer tus derechos de acceso, rectificación y supresión.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} Gallardo Podólogo Antequera. Todos los derechos reservados.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-slate-400">Aviso Legal</a>
              <a href="#" className="hover:text-slate-400">Política de Privacidad</a>
              <a href="#" className="hover:text-slate-400">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;

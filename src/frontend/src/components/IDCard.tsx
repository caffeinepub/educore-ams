import { Button } from "@/components/ui/button";
import { Download, GraduationCap } from "lucide-react";
import { useSchoolSettings } from "../hooks/useQueries";

interface IDCardData {
  type: "student" | "teacher" | "parent" | "admin";
  id: string | number;
  name: string;
  subInfo?: string; // grade/class for student, subject for teacher, role for admin/parent
  email?: string;
  phone?: string;
  photoUrl?: string;
  rollNo?: string;
  address?: string;
}

interface IDCardProps {
  data: IDCardData;
  printId?: string;
}

const typeLabels: Record<string, string> = {
  student: "STUDENT IDENTITY CARD",
  teacher: "TEACHER IDENTITY CARD",
  parent: "PARENT IDENTITY CARD",
  admin: "ADMIN IDENTITY CARD",
};

const typeColors: Record<string, { from: string; to: string; accent: string }> =
  {
    student: { from: "#1e3a8a", to: "#1d4ed8", accent: "#f97316" },
    teacher: { from: "#064e3b", to: "#065f46", accent: "#10b981" },
    parent: { from: "#581c87", to: "#7c3aed", accent: "#a78bfa" },
    admin: { from: "#7c2d12", to: "#b45309", accent: "#fbbf24" },
  };

export default function IDCard({
  data,
  printId = "id-card-print",
}: IDCardProps) {
  const { data: settings } = useSchoolSettings();

  const schoolName =
    settings?.schoolName || "Knowledge Group of Educations - Satna";
  const schoolAddress =
    settings?.address || "Satna, Madhya Pradesh, India - 485001";
  const schoolPhone = settings?.phone || "+91-7000000000";
  const logoUrl = settings?.logoUrl || "";
  const principalName = settings?.principalName || "Principal";
  const academicYear = settings?.academicYear || "2025-26";
  const primaryColor = settings?.primaryColor || typeColors[data.type].from;
  const accentColor = settings?.accentColor || typeColors[data.type].accent;

  const qrData = JSON.stringify({
    type: data.type,
    id: data.id,
    name: data.name,
    subInfo: data.subInfo,
    school: schoolName,
    valid: academicYear,
  });
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qrData)}&size=90x90&bgcolor=ffffff&color=1e293b&margin=8`;

  const handlePrint = () => {
    const el = document.getElementById(printId);
    if (!el) return;
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>${data.name} ID Card</title>
      <style>
        body{margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#f0f0f0;font-family:sans-serif;}
        @media print{body{background:white;}}
      </style></head>
      <body>${el.outerHTML}</body></html>
    `);
    win.document.close();
    setTimeout(() => {
      win.print();
    }, 300);
  };

  const initials = data.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        id={printId}
        className="w-full max-w-[360px] rounded-2xl overflow-hidden shadow-2xl"
        style={{
          background: `linear-gradient(145deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`,
        }}
      >
        {/* Header */}
        <div
          className="px-5 py-4 flex items-center gap-3"
          style={{ borderBottom: `2px solid ${accentColor}40` }}
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={schoolName}
              className="w-12 h-12 rounded-xl object-contain bg-white p-1 flex-shrink-0"
            />
          ) : (
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                backgroundColor: `${accentColor}30`,
                border: `2px solid ${accentColor}60`,
              }}
            >
              <GraduationCap size={22} className="text-white" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-white font-bold text-sm leading-tight truncate">
              {schoolName}
            </p>
            <p className="text-white/70 text-[10px] leading-tight">
              {schoolAddress}
            </p>
            <p className="text-white/60 text-[10px]">{schoolPhone}</p>
          </div>
        </div>

        {/* Accent Strip */}
        <div
          className="py-1.5 px-5 text-center text-xs font-bold tracking-widest"
          style={{ backgroundColor: accentColor, color: primaryColor }}
        >
          {typeLabels[data.type]}
        </div>

        {/* Body */}
        <div className="px-5 py-4 flex items-start gap-4">
          {/* Photo */}
          <div
            className="flex-shrink-0 w-20 h-24 rounded-xl overflow-hidden flex items-center justify-center"
            style={{
              border: `2px solid ${accentColor}`,
              backgroundColor: `${accentColor}20`,
            }}
          >
            {data.photoUrl ? (
              <img
                src={data.photoUrl}
                alt={data.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white font-bold text-2xl">{initials}</span>
            )}
          </div>

          {/* Fields */}
          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <p className="text-white/60 text-[9px] uppercase tracking-widest">
                Full Name
              </p>
              <p className="text-white font-bold text-sm leading-tight">
                {data.name}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {data.rollNo && (
                <div>
                  <p className="text-white/60 text-[9px] uppercase tracking-widest">
                    Roll / ID
                  </p>
                  <p className="text-white text-xs font-medium">
                    {data.rollNo}
                  </p>
                </div>
              )}
              {data.subInfo && (
                <div>
                  <p className="text-white/60 text-[9px] uppercase tracking-widest">
                    {data.type === "student"
                      ? "Grade/Class"
                      : data.type === "teacher"
                        ? "Subject"
                        : "Role"}
                  </p>
                  <p className="text-white text-xs font-medium">
                    {data.subInfo}
                  </p>
                </div>
              )}
              {data.email && (
                <div className="col-span-2">
                  <p className="text-white/60 text-[9px] uppercase tracking-widest">
                    Email
                  </p>
                  <p className="text-white text-xs truncate">{data.email}</p>
                </div>
              )}
              {data.phone && (
                <div>
                  <p className="text-white/60 text-[9px] uppercase tracking-widest">
                    Phone
                  </p>
                  <p className="text-white text-xs">{data.phone}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer: QR + Validity */}
        <div
          className="px-5 py-3 flex items-end justify-between"
          style={{
            backgroundColor: "rgba(0,0,0,0.25)",
            borderTop: `1px solid ${accentColor}30`,
          }}
        >
          <div className="flex flex-col items-center gap-1">
            <div className="bg-white rounded-lg p-1 w-[52px] h-[52px] flex items-center justify-center">
              <img
                src={qrUrl}
                alt="QR Code"
                className="w-full h-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
            <p className="text-white/60 text-[9px]">Scan QR</p>
          </div>
          <div className="text-right">
            <p className="text-white/60 text-[9px] uppercase tracking-widest">
              Validity
            </p>
            <p className="text-white text-xs font-semibold">{academicYear}</p>
            <div className="mt-2 border-t border-white/30 pt-1">
              <p className="text-white/70 text-[10px]">{principalName}</p>
              <p className="text-white/50 text-[9px]">Principal's Signature</p>
            </div>
          </div>
        </div>
      </div>

      <Button
        onClick={handlePrint}
        variant="outline"
        size="sm"
        data-ocid="idcard.print.button"
      >
        <Download size={13} className="mr-1.5" /> Print / Download
      </Button>
    </div>
  );
}

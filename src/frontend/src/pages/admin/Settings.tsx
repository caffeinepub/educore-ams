import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  CreditCard,
  Database,
  Eye,
  EyeOff,
  Palette,
  Plus,
  Save,
  School,
  Shield,
  X as XIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useBooks,
  useIsStripeConfigured,
  useSavePaymentConfig,
  useSaveSchoolBranding,
  useSaveSchoolSettings,
  useSchoolSettings,
  useStudents,
  useTeachers,
} from "../../hooks/useQueries";
import { useUserProfile } from "../../hooks/useUserProfile";

function bigintToDateStr(ts: bigint): string {
  if (!ts) return "";
  return new Date(Number(ts) / 1_000_000).toISOString().split("T")[0];
}

interface SettingsForm {
  schoolName: string;
  academicYear: string;
  currentTerm: string;
  termStartDate: string;
  termEndDate: string;
  principalName: string;
  address: string;
  phone: string;
}

const defaultForm: SettingsForm = {
  schoolName: "Knowledge Group of Educations - Satna",
  academicYear: "2025-26",
  currentTerm: "Term 1",
  termStartDate: "",
  termEndDate: "",
  principalName: "Principal",
  address: "Satna, Madhya Pradesh, India - 485001",
  phone: "+91-7000000000",
};

export default function Settings() {
  const { data: settings, isLoading } = useSchoolSettings();
  const { adminEmails, saveAdminEmails } = useUserProfile();
  const [newAdminEmail, setNewAdminEmail] = useState("");

  const handleAddAdminEmail = () => {
    const email = newAdminEmail.trim().toLowerCase();
    if (!email || adminEmails.includes(email)) return;
    saveAdminEmails([...adminEmails, email]);
    setNewAdminEmail("");
    toast.success("Admin email added");
  };

  const handleRemoveAdminEmail = (email: string) => {
    saveAdminEmails(adminEmails.filter((e) => e !== email));
    toast.success("Admin email removed");
  };
  const { data: stripeConfigured } = useIsStripeConfigured();
  const saveMut = useSaveSchoolSettings();
  const brandingMut = useSaveSchoolBranding();
  const paymentMut = useSavePaymentConfig();
  const { data: allStudents } = useStudents();
  const { data: allTeachers } = useTeachers();
  const { data: allBooks } = useBooks();

  // Backup state
  const [backupStartDate, setBackupStartDate] = useState("");
  const [backupEndDate, setBackupEndDate] = useState("");
  const [backupFormat, setBackupFormat] = useState("json");
  const [backupScopes, setBackupScopes] = useState({
    students: true,
    teachers: true,
    books: true,
    settings: true,
  });
  const [backupLoading, setBackupLoading] = useState(false);

  const handleDownloadBackup = async () => {
    setBackupLoading(true);
    try {
      const data: Record<string, unknown> = {};
      if (backupScopes.students) data.students = allStudents ?? [];
      if (backupScopes.teachers) data.teachers = allTeachers ?? [];
      if (backupScopes.books) data.books = allBooks ?? [];
      if (backupScopes.settings)
        data.settings = {
          schoolName: form.schoolName,
          academicYear: form.academicYear,
          address: form.address,
          phone: form.phone,
          principalName: form.principalName,
        };
      data.exportedAt = new Date().toISOString();
      data.exportedBy = "Admin";
      if (backupStartDate) data.dateFrom = backupStartDate;
      if (backupEndDate) data.dateTo = backupEndDate;

      const dateStr = new Date().toISOString().split("T")[0];
      const fileName = `educore-backup-${dateStr}`;

      if (backupFormat === "json") {
        const blob = new Blob(
          [
            JSON.stringify(
              data,
              (_, v) => (typeof v === "bigint" ? String(v) : v),
              2,
            ),
          ],
          { type: "application/json" },
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileName}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // CSV format
        const students =
          (data.students as Array<{
            name: string;
            email: string;
            grade: string;
            classSection: string;
          }>) ?? [];
        const teachers =
          (data.teachers as Array<{
            name: string;
            email: string;
            subject: string;
          }>) ?? [];
        let csv = "";
        if (backupScopes.students && students.length > 0) {
          csv += "--- STUDENTS ---\n";
          csv += "ID,Name,Email,Grade,Class\n";
          students.forEach((s, i) => {
            csv += `${i + 1},${s.name},${s.email},${s.grade},${s.classSection}\n`;
          });
          csv += "\n";
        }
        if (backupScopes.teachers && teachers.length > 0) {
          csv += "--- TEACHERS ---\n";
          csv += "ID,Name,Email,Subject\n";
          teachers.forEach((t, i) => {
            csv += `${i + 1},${t.name},${t.email},${t.subject}\n`;
          });
          csv += "\n";
        }
        csv += `\nExported: ${new Date().toISOString()}\n`;
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${fileName}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
      const st = (allStudents ?? []).length;
      const te = (allTeachers ?? []).length;
      const bk = (allBooks ?? []).length;
      toast.success(
        `Backup downloaded: ${st} students, ${te} teachers, ${bk} books`,
      );
    } catch {
      toast.error("Backup failed");
    } finally {
      setBackupLoading(false);
    }
  };

  // General settings form
  const [form, setForm] = useState<SettingsForm>(defaultForm);

  // Branding form
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#2563EB");
  const [accentColor, setAccentColor] = useState("#10B981");
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Payment form
  const [stripePubKey, setStripePubKey] = useState("");
  const [stripeSecretKey, setStripeSecretKey] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [razorpayKeyId, setRazorpayKeyId] = useState("");
  const [razorpayKeySecret, setRazorpayKeySecret] = useState("");
  const [showRazorSecret, setShowRazorSecret] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        schoolName:
          settings.schoolName || "Knowledge Group of Educations - Satna",
        academicYear: settings.academicYear || "2025-26",
        currentTerm: settings.currentTerm || "Term 1",
        termStartDate: bigintToDateStr(settings.termStartDate),
        termEndDate: bigintToDateStr(settings.termEndDate),
        principalName: settings.principalName || "Principal",
        address: settings.address || "Satna, Madhya Pradesh, India - 485001",
        phone: settings.phone || "+91-7000000000",
      });
      if (settings.logoUrl) setLogoUrl(settings.logoUrl);
      if (settings.primaryColor) setPrimaryColor(settings.primaryColor);
      if (settings.accentColor) setAccentColor(settings.accentColor);
      if (settings.stripePublishableKey)
        setStripePubKey(settings.stripePublishableKey);
      if (settings.razorpayKeyId) setRazorpayKeyId(settings.razorpayKeyId);
    }
  }, [settings]);

  const handleSave = async () => {
    if (!form.schoolName) {
      toast.error("School name required");
      return;
    }
    const startTs = form.termStartDate
      ? BigInt(new Date(form.termStartDate).getTime()) * 1_000_000n
      : BigInt(0);
    const endTs = form.termEndDate
      ? BigInt(new Date(form.termEndDate).getTime()) * 1_000_000n
      : BigInt(0);
    await saveMut.mutateAsync({
      schoolName: form.schoolName,
      academicYear: form.academicYear,
      currentTerm: form.currentTerm,
      termStartDate: startTs,
      termEndDate: endTs,
      principalName: form.principalName,
      address: form.address,
      phone: form.phone,
    });
    toast.success("Settings saved");
  };

  const handleSaveBranding = async () => {
    await brandingMut.mutateAsync({ logoUrl, primaryColor, accentColor });
    toast.success("Branding saved");
  };

  const handleSavePayment = async () => {
    await paymentMut.mutateAsync({
      stripePublishableKey: stripePubKey,
      stripeSecretKey,
      razorpayKeyId,
      razorpayKeySecret,
    });
    toast.success("Payment configuration saved");
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl" data-ocid="settings.page">
      <Tabs defaultValue="general">
        <TabsList className="flex w-full overflow-x-auto scrollbar-none gap-1 pb-1">
          <TabsTrigger
            value="general"
            className="flex-shrink-0 whitespace-nowrap"
            data-ocid="settings.general.tab"
          >
            <School size={14} className="mr-1.5" />
            General
          </TabsTrigger>
          <TabsTrigger
            value="branding"
            className="flex-shrink-0 whitespace-nowrap"
            data-ocid="settings.branding.tab"
          >
            <Palette size={14} className="mr-1.5" />
            Branding
          </TabsTrigger>
          <TabsTrigger
            value="payment"
            className="flex-shrink-0 whitespace-nowrap"
            data-ocid="settings.payment.tab"
          >
            <CreditCard size={14} className="mr-1.5" />
            Payment
          </TabsTrigger>
          <TabsTrigger
            value="backup"
            className="flex-shrink-0 whitespace-nowrap"
            data-ocid="settings.backup.tab"
          >
            <Database size={14} className="mr-1.5" />
            Backup
          </TabsTrigger>
        </TabsList>

        {/* ── General Tab ── */}
        <TabsContent value="general" className="space-y-4 mt-4">
          {settings && (
            <Card className="rounded-xl border border-border shadow-xs">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Current Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                {(
                  [
                    ["School Name", settings.schoolName],
                    ["Academic Year", settings.academicYear],
                    ["Current Term", settings.currentTerm],
                    ["Principal", settings.principalName],
                    ["Phone", settings.phone],
                    ["Address", settings.address],
                  ] as [string, string][]
                ).map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-medium text-sm">{value || "—"}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">
                Edit School Settings
              </CardTitle>
              <Button
                onClick={handleSave}
                disabled={saveMut.isPending}
                data-ocid="settings.save.button"
              >
                <Save size={14} className="mr-1" />
                {saveMut.isPending ? "Saving..." : "Save Settings"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>School Name</Label>
                  <Input
                    data-ocid="settings.schoolname.input"
                    value={form.schoolName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, schoolName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Academic Year</Label>
                  <Input
                    data-ocid="settings.year.input"
                    value={form.academicYear}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, academicYear: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Current Term</Label>
                  <Input
                    data-ocid="settings.term.input"
                    value={form.currentTerm}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, currentTerm: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Principal Name</Label>
                  <Input
                    data-ocid="settings.principal.input"
                    value={form.principalName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, principalName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Term Start Date</Label>
                  <Input
                    data-ocid="settings.startdate.input"
                    type="date"
                    value={form.termStartDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, termStartDate: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Term End Date</Label>
                  <Input
                    data-ocid="settings.enddate.input"
                    type="date"
                    value={form.termEndDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, termEndDate: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    data-ocid="settings.phone.input"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Address</Label>
                  <Input
                    data-ocid="settings.address.input"
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, address: e.target.value }))
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Admin Email Access */}
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Shield size={16} className="text-blue-500" />
                Admin Email Access
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Users who set their profile email to one of these addresses will
                automatically receive Admin access.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="admin@school.edu"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddAdminEmail()}
                  data-ocid="settings.admin_email.input"
                />
                <Button
                  size="sm"
                  onClick={handleAddAdminEmail}
                  data-ocid="settings.admin_email.primary_button"
                >
                  <Plus size={14} className="mr-1" /> Add
                </Button>
              </div>
              {adminEmails.length === 0 ? (
                <p
                  className="text-xs text-muted-foreground"
                  data-ocid="settings.admin_emails.empty_state"
                >
                  No admin emails configured. Add an email above.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {adminEmails.map((email, i) => (
                    <div
                      key={email}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50"
                      data-ocid={`settings.admin_email.item.${i + 1}`}
                    >
                      <span className="text-sm">{email}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAdminEmail(email)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                        data-ocid={`settings.admin_email.delete_button.${i + 1}`}
                      >
                        <XIcon size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Branding Tab ── */}
        <TabsContent value="branding" className="space-y-4 mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">
                School Branding
              </CardTitle>
              <Button
                onClick={handleSaveBranding}
                disabled={brandingMut.isPending}
                data-ocid="settings.branding.save_button"
              >
                <Save size={14} className="mr-1" />
                {brandingMut.isPending ? "Saving..." : "Save Branding"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo */}
              <div className="space-y-3">
                <Label>School Logo</Label>
                <div className="flex items-center gap-4">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="School logo preview"
                      className="w-16 h-16 rounded-xl object-contain border border-border bg-muted"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl border-2 border-dashed border-border flex items-center justify-center text-muted-foreground">
                      <School size={24} />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <Input
                      data-ocid="settings.logo_url.input"
                      placeholder="Paste logo URL (https://...)"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter a direct URL to your school logo image (PNG, JPG,
                      SVG).
                    </p>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            const result = ev.target?.result;
                            if (typeof result === "string") setLogoUrl(result);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => logoInputRef.current?.click()}
                      data-ocid="settings.logo.upload_button"
                    >
                      Upload from device
                    </Button>
                  </div>
                </div>
              </div>

              {/* Colors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Open primary color picker"
                      className="w-10 h-10 rounded-lg border border-border flex-shrink-0 cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                      onClick={() =>
                        document.getElementById("primaryColorPicker")?.click()
                      }
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        document.getElementById("primaryColorPicker")?.click()
                      }
                    />
                    <input
                      id="primaryColorPicker"
                      type="color"
                      className="sr-only"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                    />
                    <Input
                      data-ocid="settings.primary_color.input"
                      value={primaryColor}
                      maxLength={7}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) setPrimaryColor(v);
                      }}
                      placeholder="#2563EB"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used for navigation highlights and buttons.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Accent Color</Label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Open accent color picker"
                      className="w-10 h-10 rounded-lg border border-border flex-shrink-0 cursor-pointer"
                      style={{ backgroundColor: accentColor }}
                      onClick={() =>
                        document.getElementById("accentColorPicker")?.click()
                      }
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        document.getElementById("accentColorPicker")?.click()
                      }
                    />
                    <input
                      id="accentColorPicker"
                      type="color"
                      className="sr-only"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                    />
                    <Input
                      data-ocid="settings.accent_color.input"
                      value={accentColor}
                      maxLength={7}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) setAccentColor(v);
                      }}
                      placeholder="#10B981"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Used for badges, status indicators, and accents.
                  </p>
                </div>
              </div>

              {/* Preview */}
              <div className="rounded-xl border border-border p-4 bg-muted/30">
                <p className="text-xs font-medium text-muted-foreground mb-3">
                  Preview
                </p>
                <div className="flex items-center gap-3">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Logo"
                      className="w-9 h-9 rounded-lg object-contain"
                    />
                  ) : (
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <School size={16} className="text-white" />
                    </div>
                  )}
                  <span className="font-bold text-sm">
                    {form.schoolName || "EduCore AMS"}
                  </span>
                  <span
                    className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    Admin
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Payment Tab ── */}
        <TabsContent value="payment" className="space-y-4 mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <CardTitle className="text-base font-semibold">
                  Payment Gateway — Stripe
                </CardTitle>
                {stripeConfigured && (
                  <Badge
                    className="bg-emerald-100 text-emerald-700 border-emerald-200 flex items-center gap-1"
                    variant="outline"
                    data-ocid="settings.stripe_configured.success_state"
                  >
                    <CheckCircle2 size={12} />
                    Stripe Configured
                  </Badge>
                )}
              </div>
              <Button
                onClick={handleSavePayment}
                disabled={paymentMut.isPending}
                data-ocid="settings.payment.save_button"
              >
                <Save size={14} className="mr-1" />
                {paymentMut.isPending ? "Saving..." : "Save Keys"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
                <p className="font-semibold mb-1">
                  How to get your Stripe keys
                </p>
                <p className="text-xs">
                  Log in to{" "}
                  <a
                    href="https://dashboard.stripe.com/apikeys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    dashboard.stripe.com/apikeys
                  </a>{" "}
                  and copy your Publishable key (starts with <code>pk_</code>)
                  and Secret key (starts with <code>sk_</code>).
                </p>
              </div>

              <div className="space-y-2">
                <Label>Stripe Publishable Key</Label>
                <Input
                  data-ocid="settings.stripe_pub_key.input"
                  placeholder="pk_live_... or pk_test_..."
                  value={stripePubKey}
                  onChange={(e) => setStripePubKey(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Stripe Secret Key</Label>
                <div className="relative">
                  <Input
                    data-ocid="settings.stripe_secret_key.input"
                    type={showSecret ? "text" : "password"}
                    placeholder="sk_live_... or sk_test_..."
                    value={stripeSecretKey}
                    onChange={(e) => setStripeSecretKey(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowSecret((s) => !s)}
                    data-ocid="settings.stripe_secret.toggle"
                    aria-label={
                      showSecret ? "Hide secret key" : "Show secret key"
                    }
                  >
                    {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Your secret key is stored securely and never exposed to the
                  frontend.
                </p>
              </div>

              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                <p className="font-semibold mb-1">
                  Supported payment countries
                </p>
                <p>
                  India (₹ INR) · United States ($ USD) · United Kingdom (£ GBP)
                </p>
                <p className="mt-1">
                  Fees can be paid online using Stripe Checkout. The "Pay Now"
                  button appears on pending fee records.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Razorpay */}
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Payment Gateway — Razorpay
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
                <p className="font-semibold mb-1">
                  How to get your Razorpay keys
                </p>
                <p className="text-xs">
                  Log in to{" "}
                  <a
                    href="https://dashboard.razorpay.com/app/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    dashboard.razorpay.com/app/keys
                  </a>{" "}
                  and copy your Key ID and Key Secret.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Razorpay Key ID</Label>
                <Input
                  data-ocid="settings.razorpay_key_id.input"
                  placeholder="rzp_live_... or rzp_test_..."
                  value={razorpayKeyId}
                  onChange={(e) => setRazorpayKeyId(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Razorpay Key Secret</Label>
                <div className="relative">
                  <Input
                    data-ocid="settings.razorpay_key_secret.input"
                    type={showRazorSecret ? "text" : "password"}
                    placeholder="Your Razorpay Key Secret"
                    value={razorpayKeySecret}
                    onChange={(e) => setRazorpayKeySecret(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowRazorSecret((s) => !s)}
                    aria-label={showRazorSecret ? "Hide secret" : "Show secret"}
                    data-ocid="settings.razorpay_secret.toggle"
                  >
                    {showRazorSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Used for server-side payment verification (₹ INR supported).
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Backup Tab ── */}
        <TabsContent value="backup" className="space-y-4 mt-4">
          <Card className="rounded-xl border border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Database size={16} />
                Data Backup &amp; Export
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
                <p className="font-semibold">
                  Download all school data as JSON or CSV
                </p>
                <p className="text-xs mt-1">
                  Includes students, teachers, books, and institution settings
                  with timestamp.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date Range — From</Label>
                  <Input
                    type="date"
                    value={backupStartDate}
                    onChange={(e) => setBackupStartDate(e.target.value)}
                    data-ocid="settings.backup_start.input"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date Range — To</Label>
                  <Input
                    type="date"
                    value={backupEndDate}
                    onChange={(e) => setBackupEndDate(e.target.value)}
                    data-ocid="settings.backup_end.input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Data Scope</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {(["students", "teachers", "books", "settings"] as const).map(
                    (scope) => (
                      <label
                        key={scope}
                        className="flex items-center gap-2 cursor-pointer p-2 rounded-lg border border-border hover:bg-muted/50"
                      >
                        <input
                          type="checkbox"
                          checked={backupScopes[scope]}
                          onChange={(e) =>
                            setBackupScopes((p) => ({
                              ...p,
                              [scope]: e.target.checked,
                            }))
                          }
                          className="rounded"
                          data-ocid={`settings.backup_${scope}.checkbox`}
                        />
                        <span className="text-sm capitalize">{scope}</span>
                      </label>
                    ),
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Export Format</Label>
                <div className="flex gap-3">
                  {[
                    { value: "json", label: "JSON" },
                    { value: "csv", label: "CSV / Excel" },
                  ].map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex items-center gap-2 cursor-pointer p-2 rounded-lg border border-border hover:bg-muted/50"
                    >
                      <input
                        type="radio"
                        name="backupFormat"
                        value={value}
                        checked={backupFormat === value}
                        onChange={() => setBackupFormat(value)}
                        data-ocid={`settings.backup_format_${value}.radio`}
                      />
                      <span className="text-sm font-medium">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-1">
                <p className="text-xs text-muted-foreground mb-3">
                  Summary: {(allStudents ?? []).length} students ·{" "}
                  {(allTeachers ?? []).length} teachers ·{" "}
                  {(allBooks ?? []).length} books
                </p>
                <Button
                  onClick={handleDownloadBackup}
                  disabled={backupLoading}
                  data-ocid="settings.backup.primary_button"
                >
                  <Database size={14} className="mr-2" />
                  {backupLoading
                    ? "Preparing..."
                    : `Download Backup (.${backupFormat})`}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

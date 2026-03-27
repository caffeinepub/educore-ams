import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useSaveSchoolSettings,
  useSchoolSettings,
} from "../../hooks/useQueries";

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
  schoolName: "EduCore Academy",
  academicYear: new Date().getFullYear().toString(),
  currentTerm: "Term 1",
  termStartDate: "",
  termEndDate: "",
  principalName: "",
  address: "",
  phone: "",
};

export default function Settings() {
  const { data: settings, isLoading } = useSchoolSettings();
  const saveMut = useSaveSchoolSettings();

  const [form, setForm] = useState<SettingsForm>(defaultForm);

  useEffect(() => {
    if (settings) {
      setForm({
        schoolName: settings.schoolName,
        academicYear: settings.academicYear,
        currentTerm: settings.currentTerm,
        termStartDate: bigintToDateStr(settings.termStartDate),
        termEndDate: bigintToDateStr(settings.termEndDate),
        principalName: settings.principalName,
        address: settings.address,
        phone: settings.phone,
      });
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

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl" data-ocid="settings.page">
      {/* Current settings card */}
      {settings && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Current Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            {[
              ["School Name", settings.schoolName],
              ["Academic Year", settings.academicYear],
              ["Current Term", settings.currentTerm],
              ["Principal", settings.principalName],
              ["Phone", settings.phone],
              ["Address", settings.address],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="font-medium text-sm">{value || "—"}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Edit form */}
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
    </div>
  );
}

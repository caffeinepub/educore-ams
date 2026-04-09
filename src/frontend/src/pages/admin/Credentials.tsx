import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, EyeOff, KeyRound, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateCredential,
  useDeleteCredential,
  useListCredentials,
} from "../../hooks/useQueries";

const ROLE_BADGE: Record<string, string> = {
  teacher: "bg-blue-100 text-blue-700",
  student: "bg-emerald-100 text-emerald-700",
  parent: "bg-purple-100 text-purple-700",
  admin: "bg-amber-100 text-amber-700",
};

interface CredForm {
  username: string;
  password: string;
  role: string;
}

const emptyForm: CredForm = { username: "", password: "", role: "student" };

/** Simple hash so raw password isn't stored. Uses SubtleCrypto SHA-256. */
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function Credentials() {
  const { data: credentials, isLoading } = useListCredentials();
  const createMut = useCreateCredential();
  const deleteMut = useDeleteCredential();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteUsername, setDeleteUsername] = useState<string | null>(null);
  const [form, setForm] = useState<CredForm>(emptyForm);
  const [showPassword, setShowPassword] = useState(false);

  const handleCreate = async () => {
    if (!form.username.trim() || !form.password || !form.role) {
      toast.error("Username, password, and role are required");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    const hashed = await hashPassword(form.password);
    const success = await createMut.mutateAsync({
      username: form.username.trim().toLowerCase(),
      hashedPassword: hashed,
      role: form.role,
      principalId: "",
    });
    if (success) {
      toast.success(`Credential created for @${form.username}`);
      setDialogOpen(false);
      setForm(emptyForm);
    } else {
      toast.error("Username already exists or creation failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteUsername) return;
    await deleteMut.mutateAsync(deleteUsername);
    toast.success(`Credential @${deleteUsername} deleted`);
    setDeleteUsername(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-ocid="credentials.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <KeyRound size={16} /> User Credentials
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Create login credentials for teachers, students, and parents.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setForm(emptyForm);
              setDialogOpen(true);
            }}
            data-ocid="credentials.add.open_modal_button"
          >
            <Plus size={14} className="mr-1" /> Add Credential
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody data-ocid="credentials.table">
                {(credentials ?? []).length === 0 ? (
                  <TableRow data-ocid="credentials.empty_state">
                    <TableCell
                      colSpan={3}
                      className="text-center text-muted-foreground py-10"
                    >
                      No credentials created yet. Add one to allow users to log
                      in.
                    </TableCell>
                  </TableRow>
                ) : (
                  (credentials ?? []).map((cred, i) => (
                    <TableRow
                      key={cred.username}
                      data-ocid={`credentials.item.${i + 1}`}
                    >
                      <TableCell className="font-mono font-medium">
                        @{cred.username}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            ROLE_BADGE[cred.role.toLowerCase()] ??
                            "bg-muted text-muted-foreground"
                          }
                        >
                          {cred.role.charAt(0).toUpperCase() +
                            cred.role.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => setDeleteUsername(cred.username)}
                          data-ocid={`credentials.delete_button.${i + 1}`}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Credential Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="credentials.dialog">
          <DialogHeader>
            <DialogTitle>Add Credential</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-muted/50 border border-border p-3 text-xs text-muted-foreground">
              <p className="font-medium text-foreground mb-1">
                How credentials work
              </p>
              <p>
                Admin creates a username + password for a teacher, student, or
                parent. They use these credentials on the login page to access
                their role dashboard.
              </p>
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input
                data-ocid="credentials.username.input"
                value={form.username}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    username: e.target.value.toLowerCase().replace(/\s/g, ""),
                  }))
                }
                placeholder="e.g. alice.johnson"
              />
              <p className="text-xs text-muted-foreground">
                Lowercase, no spaces.
              </p>
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <div className="relative">
                <Input
                  data-ocid="credentials.password.input"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, password: e.target.value }))
                  }
                  placeholder="Min. 6 characters"
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  data-ocid="credentials.password.toggle"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={form.role}
                onValueChange={(v) => setForm((p) => ({ ...p, role: v }))}
              >
                <SelectTrigger data-ocid="credentials.role.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="parent">Parent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="credentials.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createMut.isPending}
              data-ocid="credentials.dialog.submit_button"
            >
              {createMut.isPending ? "Creating..." : "Create Credential"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <AlertDialog
        open={deleteUsername !== null}
        onOpenChange={() => setDeleteUsername(null)}
      >
        <AlertDialogContent data-ocid="credentials.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Credential</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the credential for{" "}
              <strong>@{deleteUsername}</strong>. The user will no longer be
              able to log in.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="credentials.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="credentials.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

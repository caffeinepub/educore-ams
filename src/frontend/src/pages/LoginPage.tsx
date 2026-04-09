import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Award,
  BookOpen,
  Fingerprint,
  GraduationCap,
  Lock,
  LogIn,
  Shield,
  Users,
} from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn, isInitializing, loginError } =
    useInternetIdentity();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(135deg, #0F172A 0%, #1E293B 60%, #0F172A 100%)",
      }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ backgroundColor: "#2563EB" }}
          >
            <GraduationCap size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">EduCore AMS</h1>
          <p className="text-blue-400 font-semibold text-lg mb-1">
            Knowledge Group Satna
          </p>
          <p className="text-slate-400 text-sm">Academic Management System</p>
        </div>

        <Card
          className="border shadow-2xl"
          style={{
            backgroundColor: "rgba(255,255,255,0.05)",
            borderColor: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(20px)",
          }}
        >
          <CardContent className="p-8">
            <h2 className="text-xl font-semibold text-white mb-1">
              Welcome back
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Sign in securely to access your dashboard
            </p>

            <div className="space-y-3 mb-6">
              {[
                {
                  icon: Users,
                  text: "Multi-role dashboards for Admin, Teachers & Students",
                },
                {
                  icon: BookOpen,
                  text: "Library, LMS, Attendance & Grade management",
                },
                {
                  icon: Award,
                  text: "Exams, Fees, Timetable & Notifications",
                },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: "rgba(37,99,235,0.2)" }}
                  >
                    <Icon size={14} style={{ color: "#60A5FA" }} />
                  </div>
                  <p className="text-slate-300 text-sm">{text}</p>
                </div>
              ))}
            </div>

            {/* How it works */}
            <div
              className="mb-6 p-4 rounded-xl"
              style={{
                backgroundColor: "rgba(37,99,235,0.08)",
                border: "1px solid rgba(37,99,235,0.2)",
              }}
            >
              <p className="text-xs font-semibold text-blue-400 mb-3 uppercase tracking-wide">
                How it works
              </p>
              <div className="space-y-2">
                {[
                  "Click Sign In below",
                  "Authenticate with Internet Identity",
                  "Access your personalized dashboard",
                ].map((step, i) => (
                  <div key={step} className="flex items-center gap-3">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: "#2563EB" }}
                    >
                      {i + 1}
                    </div>
                    <p className="text-slate-300 text-xs">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {loginError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <p className="text-red-400 text-sm">{loginError.message}</p>
              </div>
            )}

            <Button
              className="w-full h-12 text-base font-semibold flex items-center justify-center gap-2"
              style={{ backgroundColor: "#2563EB" }}
              onClick={login}
              disabled={isLoggingIn || isInitializing}
              data-ocid="login.submit_button"
            >
              <LogIn size={18} />
              {isLoggingIn
                ? "Connecting..."
                : isInitializing
                  ? "Loading..."
                  : "Sign in with Internet Identity"}
            </Button>

            <div className="flex items-center justify-center gap-1.5 mt-4">
              <Shield size={11} className="text-slate-500" />
              <p className="text-center text-xs text-slate-500">
                Secured by Internet Computer Protocol
              </p>
              <Lock size={11} className="text-slate-500" />
            </div>

            <div className="flex items-center justify-center gap-1.5 mt-2">
              <Fingerprint size={13} className="text-blue-500/60" />
              <p className="text-center text-xs text-slate-600">
                Powered by Internet Identity
              </p>
            </div>
          </CardContent>
        </Card>
        <p className="text-center text-xs text-slate-600 mt-6">
          © KgeSatna {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}

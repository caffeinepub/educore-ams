import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MicOff, Phone, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type CallStatus = "idle" | "requesting" | "waiting" | "connected" | "ended";

interface WebRTCCallProps {
  role?: string;
}

export default function WebRTCCall({ role = "Student" }: WebRTCCallProps) {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const t of streamRef.current.getTracks()) {
          t.stop();
        }
      }
    };
  }, []);

  const startLocalVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      return true;
    } catch {
      toast.error("Could not access camera/microphone");
      return false;
    }
  };

  const handleRequestCall = async () => {
    setStatus("requesting");
    const ok = await startLocalVideo();
    if (!ok) {
      setStatus("idle");
      return;
    }
    setStatus("waiting");
    toast.info("Call request sent to teacher");
    // Simulate connection after 3s
    setTimeout(() => {
      setStatus("connected");
      toast.success("Connected to teacher!");
    }, 3000);
  };

  const handleEndCall = () => {
    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) {
        t.stop();
      }
      streamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    setStatus("ended");
  };

  const toggleMic = () => {
    if (streamRef.current) {
      for (const t of streamRef.current.getAudioTracks()) {
        t.enabled = micMuted;
      }
    }
    setMicMuted((m) => !m);
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      for (const t of streamRef.current.getVideoTracks()) {
        t.enabled = videoOff;
      }
    }
    setVideoOff((v) => !v);
  };

  return (
    <div className="space-y-6" data-ocid="webrtc.page">
      <Card className="rounded-xl border border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Video size={16} />
            Video Communication — {role} Portal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {status === "idle" && (
            <div className="text-center py-10 space-y-4">
              <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                <Phone size={36} className="text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-lg">Request a Video Call</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Connect with your teacher for a one-on-one session
                </p>
              </div>
              <Button
                onClick={handleRequestCall}
                className="bg-blue-600 hover:bg-blue-700"
                data-ocid="webrtc.call.primary_button"
              >
                <Phone size={14} className="mr-2" /> Request Call with Teacher
              </Button>
            </div>
          )}

          {status === "requesting" && (
            <div className="text-center py-10">
              <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto animate-pulse">
                <Video size={36} className="text-blue-600" />
              </div>
              <p className="mt-4 font-semibold">Starting camera...</p>
            </div>
          )}

          {status === "waiting" && (
            <div className="text-center py-10 space-y-4">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full bg-amber-100 animate-ping" />
                <div className="relative w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center">
                  <Phone size={36} className="text-amber-600" />
                </div>
              </div>
              <p className="font-semibold">Waiting for teacher to accept...</p>
              <p className="text-sm text-muted-foreground">
                Call request sent. Please wait.
              </p>
              <Button
                variant="outline"
                onClick={handleEndCall}
                data-ocid="webrtc.cancel.button"
              >
                <PhoneOff size={14} className="mr-2" /> Cancel
              </Button>
            </div>
          )}

          {status === "connected" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Remote (simulated) */}
                <div className="relative rounded-xl overflow-hidden bg-slate-800 aspect-video">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center mx-auto mb-2">
                        <span className="text-2xl font-bold">T</span>
                      </div>
                      <p className="text-sm">Teacher</p>
                      <p className="text-xs opacity-60">
                        Video not available (demo)
                      </p>
                    </div>
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className="bg-black/50 text-white text-xs px-2 py-0.5 rounded">
                      Teacher
                    </span>
                  </div>
                </div>
                {/* Local */}
                <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`w-full h-full object-cover ${videoOff ? "hidden" : ""}`}
                  />
                  {videoOff && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                      <VideoOff size={36} className="text-white opacity-50" />
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <span className="bg-black/50 text-white text-xs px-2 py-0.5 rounded">
                      You
                    </span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className={`rounded-full h-12 w-12 ${micMuted ? "bg-red-50 border-red-300" : ""}`}
                  onClick={toggleMic}
                  data-ocid="webrtc.mic.toggle"
                >
                  <MicOff
                    size={18}
                    className={micMuted ? "text-red-500" : ""}
                  />
                </Button>
                <Button
                  size="icon"
                  className="rounded-full h-14 w-14 bg-red-600 hover:bg-red-700"
                  onClick={handleEndCall}
                  data-ocid="webrtc.end_call.button"
                >
                  <PhoneOff size={20} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className={`rounded-full h-12 w-12 ${videoOff ? "bg-red-50 border-red-300" : ""}`}
                  onClick={toggleVideo}
                  data-ocid="webrtc.video.toggle"
                >
                  <VideoOff
                    size={18}
                    className={videoOff ? "text-red-500" : ""}
                  />
                </Button>
              </div>

              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-sm font-medium px-3 py-1 rounded-full border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Connected (Demo Mode)
                </span>
              </div>
            </div>
          )}

          {status === "ended" && (
            <div className="text-center py-10 space-y-4">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                <PhoneOff size={36} className="text-slate-400" />
              </div>
              <p className="font-semibold">Call Ended</p>
              <p className="text-sm text-muted-foreground">
                The session has ended.
              </p>
              <Button
                onClick={() => setStatus("idle")}
                data-ocid="webrtc.new_call.button"
              >
                <Phone size={14} className="mr-2" /> New Call
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border shadow-xs">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> This is a demo WebRTC interface. In
            production, real-time signaling would be handled by a dedicated
            WebRTC signaling server. The local camera preview is real; the
            remote stream is simulated.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

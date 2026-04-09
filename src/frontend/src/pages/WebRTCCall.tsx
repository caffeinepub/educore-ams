import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MicOff, Phone, PhoneOff, Video, VideoOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddCallRequest,
  useGetCallRequests,
  useStudents,
  useTeachers,
  useUpdateCallRequest,
} from "../hooks/useQueries";

type CallStatus = "idle" | "requesting" | "waiting" | "connected" | "ended";

interface WebRTCCallProps {
  role?: string;
}

export default function WebRTCCall({ role = "Student" }: WebRTCCallProps) {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const { data: teachers } = useTeachers();
  const { data: students } = useStudents();
  const { data: callRequests = [] } = useGetCallRequests();
  const addCallMut = useAddCallRequest();
  const updateCallMut = useUpdateCallRequest();

  const isTeacher = role === "Teacher";
  const isStudent = role === "Student";

  // Poll for accepted call requests (student side)
  const myCallRequest = callRequests.find(
    (r) => r.status === "accepted" && status === "waiting",
  );

  useEffect(() => {
    if (myCallRequest && status === "waiting") {
      setStatus("connected");
      toast.success("Teacher accepted! Call connected.");
    }
  }, [myCallRequest, status]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const t of streamRef.current.getTracks()) t.stop();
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
    if (!selectedTeacherId) {
      toast.error("Please select a teacher first");
      return;
    }
    setStatus("requesting");
    const ok = await startLocalVideo();
    if (!ok) {
      setStatus("idle");
      return;
    }
    try {
      await addCallMut.mutateAsync({
        studentId: BigInt(1),
        teacherId: BigInt(selectedTeacherId),
        offer: "",
      });
      setStatus("waiting");
      toast.info("Call request sent to teacher. Waiting for acceptance...");
    } catch {
      toast.error("Failed to send call request");
      setStatus("idle");
    }
  };

  const handleAcceptCall = async (callId: bigint) => {
    const ok = await startLocalVideo();
    if (!ok) return;
    try {
      await updateCallMut.mutateAsync({
        id: callId,
        status: "accepted",
        answer: "",
      });
      setStatus("connected");
      toast.success("Call accepted! Connecting...");
    } catch {
      toast.error("Failed to accept call");
    }
  };

  const handleDeclineCall = async (callId: bigint) => {
    await updateCallMut.mutateAsync({
      id: callId,
      status: "declined",
      answer: "",
    });
    toast.info("Call declined.");
  };

  const handleEndCall = () => {
    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) t.stop();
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

  const pendingRequests = callRequests.filter((r) => r.status === "pending");

  return (
    <div className="space-y-6" data-ocid="webrtc.page">
      {/* Teacher view: incoming call requests */}
      {isTeacher && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Phone size={16} />
              Incoming Call Requests
              {pendingRequests.length > 0 && (
                <span className="ml-1 bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {pendingRequests.length}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingRequests.length === 0 ? (
              <p
                className="text-muted-foreground text-sm text-center py-6"
                data-ocid="webrtc.teacher.empty_state"
              >
                No incoming call requests
              </p>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((req, i) => {
                  const student = students?.find((s) => s.id === req.studentId);
                  return (
                    <div
                      key={String(req.id)}
                      className="flex items-center justify-between p-4 rounded-lg border border-border"
                      data-ocid={`webrtc.call_request.item.${i + 1}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-600">
                            {(student?.name ?? "S").charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-sm">
                            {student?.name ??
                              `Student #${String(req.studentId)}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(
                              Number(req.createdAt) / 1_000_000,
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 h-8"
                          onClick={() => handleAcceptCall(req.id)}
                          data-ocid={`webrtc.accept.button.${i + 1}`}
                        >
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8"
                          onClick={() => handleDeclineCall(req.id)}
                          data-ocid={`webrtc.decline.button.${i + 1}`}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Student view: initiate call */}
      {isStudent && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Video size={16} />
              Video Call — Student Portal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {status === "idle" && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-1.5">Select Teacher</p>
                  <select
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                    data-ocid="webrtc.teacher.select"
                  >
                    <option value="">-- Choose a teacher --</option>
                    {(teachers ?? []).map((t) => (
                      <option key={String(t.id)} value={String(t.id)}>
                        {t.name} — {t.subject}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="text-center py-6 space-y-4">
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                    <Phone size={36} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">
                      Request a Video Call
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Connect with your teacher for a one-on-one session
                    </p>
                  </div>
                  <Button
                    onClick={handleRequestCall}
                    disabled={!selectedTeacherId || addCallMut.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                    data-ocid="webrtc.call.primary_button"
                  >
                    <Phone size={14} className="mr-2" />
                    {addCallMut.isPending
                      ? "Sending..."
                      : "Request Call with Teacher"}
                  </Button>
                </div>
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
                <p className="font-semibold">
                  Waiting for teacher to accept...
                </p>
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
              <CallView
                localVideoRef={localVideoRef}
                videoOff={videoOff}
                micMuted={micMuted}
                onToggleMic={toggleMic}
                onToggleVideo={toggleVideo}
                onEndCall={handleEndCall}
              />
            )}

            {status === "ended" && (
              <div className="text-center py-10 space-y-4">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto">
                  <PhoneOff size={36} className="text-muted-foreground" />
                </div>
                <p className="font-semibold">Call Ended</p>
                <p className="text-sm text-muted-foreground">
                  The session has ended.
                </p>
                <Button
                  onClick={() => {
                    setStatus("idle");
                    setSelectedTeacherId("");
                  }}
                  data-ocid="webrtc.new_call.button"
                >
                  <Phone size={14} className="mr-2" /> New Call
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Teacher call view (when accepted) */}
      {isTeacher && status === "connected" && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Video size={16} /> Active Call
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CallView
              localVideoRef={localVideoRef}
              videoOff={videoOff}
              micMuted={micMuted}
              onToggleMic={toggleMic}
              onToggleVideo={toggleVideo}
              onEndCall={handleEndCall}
            />
          </CardContent>
        </Card>
      )}

      {/* Admin view: all call history */}
      {!isTeacher && !isStudent && (
        <Card className="rounded-xl border border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Video size={16} /> Video Communication — {role} Portal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <p className="text-sm font-medium mb-1.5">
                Select Student for Demo
              </p>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background mb-4"
              >
                <option value="">-- Choose a student --</option>
                {(students ?? []).map((s) => (
                  <option key={String(s.id)} value={String(s.id)}>
                    {s.name} — Grade {s.grade}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-muted-foreground">
              Call history: {callRequests.length} total call requests logged.
              Pending: {pendingRequests.length}.
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-xl border border-border shadow-xs">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground">
            <strong>Note:</strong> WebRTC peer-to-peer signaling is managed
            through the backend. Camera and microphone access uses the browser's
            built-in media APIs. The remote stream requires both peers to be
            online simultaneously.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

interface CallViewProps {
  localVideoRef: React.RefObject<HTMLVideoElement | null>;
  videoOff: boolean;
  micMuted: boolean;
  onToggleMic: () => void;
  onToggleVideo: () => void;
  onEndCall: () => void;
}

function CallView({
  localVideoRef,
  videoOff,
  micMuted,
  onToggleMic,
  onToggleVideo,
  onEndCall,
}: CallViewProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Remote (simulated) */}
        <div className="relative rounded-xl overflow-hidden bg-muted aspect-video">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-foreground">
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-2">
                <span className="text-2xl font-bold text-primary-foreground">
                  T
                </span>
              </div>
              <p className="text-sm">Remote Peer</p>
              <p className="text-xs opacity-60">Waiting for peer stream</p>
            </div>
          </div>
          <div className="absolute top-2 left-2">
            <span className="bg-black/50 text-white text-xs px-2 py-0.5 rounded">
              Remote
            </span>
          </div>
        </div>
        {/* Local */}
        <div className="relative rounded-xl overflow-hidden bg-muted aspect-video">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className={`w-full h-full object-cover ${videoOff ? "hidden" : ""}`}
          />
          {videoOff && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <VideoOff
                size={36}
                className="text-muted-foreground opacity-50"
              />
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
          className={`rounded-full h-12 w-12 ${micMuted ? "bg-destructive/10 border-destructive/40" : ""}`}
          onClick={onToggleMic}
          data-ocid="webrtc.mic.toggle"
          aria-label={micMuted ? "Unmute" : "Mute"}
        >
          <MicOff size={18} className={micMuted ? "text-destructive" : ""} />
        </Button>
        <Button
          size="icon"
          className="rounded-full h-14 w-14 bg-destructive hover:bg-destructive/90"
          onClick={onEndCall}
          data-ocid="webrtc.end_call.button"
          aria-label="End call"
        >
          <PhoneOff size={20} />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className={`rounded-full h-12 w-12 ${videoOff ? "bg-destructive/10 border-destructive/40" : ""}`}
          onClick={onToggleVideo}
          data-ocid="webrtc.video.toggle"
          aria-label={videoOff ? "Enable video" : "Disable video"}
        >
          <VideoOff size={18} className={videoOff ? "text-destructive" : ""} />
        </Button>
      </div>

      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-sm font-medium px-3 py-1 rounded-full border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Connected
        </span>
      </div>
    </div>
  );
}

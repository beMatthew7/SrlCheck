import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Mail,
  MapPinned,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

const DEMO_OTP = "260524";

interface Props {
  onAuthenticated: () => void;
}

export function LoginScreen({ onAuthenticated }: Props) {
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [email, setEmail] = useState("demo@imocheck.ro");
  const [password, setPassword] = useState("demo2026");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setError("Completeaza emailul si parola pentru contul demo.");
      return;
    }
    setError(null);
    setStep("otp");
  }

  function submitOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (otp !== DEMO_OTP && otp !== "123456") {
      setError("Codul 2FA nu este corect. Pentru demo foloseste 260524.");
      return;
    }
    setError(null);
    onAuthenticated();
  }

  return (
    <main className="min-h-screen bg-background text-foreground grid lg:grid-cols-[1fr_0.95fr]">
      <section className="flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-11 w-11 rounded-lg bg-primary grid place-items-center text-primary-foreground">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-semibold leading-tight">ImoCheck</h1>
              <p className="text-xs text-muted-foreground">Due diligence imobiliar</p>
            </div>
          </div>

          <Card className="p-6 sm:p-7 bg-card border-border">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge
                  variant="secondary"
                  className="bg-primary/15 text-primary border border-primary/30"
                >
                  Autentificare securizata
                </Badge>
                <h2 className="text-2xl font-semibold tracking-tight mt-4">
                  {step === "credentials" ? "Intra in platforma" : "Verifica accesul 2FA"}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {step === "credentials"
                    ? "Continua cu contul demo pregatit pentru prezentare."
                    : "Introdu codul temporar pentru a deschide analiza."}
                </p>
              </div>
              <div className="h-11 w-11 rounded-lg bg-primary/10 grid place-items-center text-primary">
                {step === "credentials" ? (
                  <LockKeyhole className="h-5 w-5" />
                ) : (
                  <ShieldCheck className="h-5 w-5" />
                )}
              </div>
            </div>

            {step === "credentials" ? (
              <form onSubmit={submitCredentials} className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="h-11 pl-10 bg-background border-border"
                      autoComplete="email"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Parola</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="h-11 pl-10 bg-background border-border"
                      autoComplete="current-password"
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-destructive">{error}</p>}

                <Button type="submit" className="w-full h-11 bg-primary text-primary-foreground">
                  Continua <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            ) : (
              <form onSubmit={submitOtp} className="mt-6 space-y-5">
                <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-sm">
                  <div className="flex items-center gap-2 text-primary font-medium">
                    <Fingerprint className="h-4 w-4" />
                    Cod demo 2FA
                  </div>
                  <p className="text-muted-foreground mt-1">
                    Foloseste <span className="font-semibold text-foreground">{DEMO_OTP}</span>{" "}
                    pentru prezentare.
                  </p>
                </div>

                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup className="gap-2">
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="h-12 w-11 rounded-md border border-border bg-background text-base"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>

                {error && <p className="text-xs text-destructive">{error}</p>}

                <div className="grid grid-cols-[auto_1fr] gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11"
                    onClick={() => setStep("credentials")}
                  >
                    Inapoi
                  </Button>
                  <Button type="submit" className="h-11 bg-primary text-primary-foreground">
                    Deschide analiza
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      </section>

      <section className="hidden lg:flex min-h-screen items-center border-l border-border bg-sidebar/55 px-10 py-10">
        <div className="w-full max-w-xl mx-auto">
          <div className="mb-7">
            <Badge variant="secondary" className="bg-secondary text-muted-foreground">
              Cluj Hackathon 2026
            </Badge>
            <h2 className="text-4xl font-semibold tracking-tight mt-4">
              Risc financiar, retea si lucrari pe harta intr-un singur flux.
            </h2>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-2xl shadow-black/20">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="text-sm font-medium">Demo dezvoltator</span>
              </div>
              <span className="text-xs text-muted-foreground">2FA activ</span>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  ["Scor", "82/100", "text-primary"],
                  ["Finalizate", "9", "text-destructive"],
                  ["In lucru", "4", "text-amber-300"],
                ].map(([label, value, tone]) => (
                  <div key={label} className="rounded-lg border border-border bg-background/70 p-3">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className={`text-xl font-semibold mt-1 ${tone}`}>{value}</p>
                  </div>
                ))}
              </div>

              <div className="relative h-72 rounded-lg border border-border bg-background overflow-hidden">
                <svg viewBox="0 0 500 290" className="h-full w-full" aria-hidden="true">
                  <rect width="500" height="290" fill="#0d1f1c" />
                  <path
                    d="M30 220 C120 180 205 178 288 140 C358 108 408 95 470 62"
                    fill="none"
                    stroke="rgba(29,158,117,0.32)"
                    strokeWidth="44"
                    strokeLinecap="round"
                  />
                  <path
                    d="M42 180 C130 152 226 135 338 105 C390 91 438 73 480 42"
                    fill="none"
                    stroke="rgba(226,232,240,0.18)"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d="M72 238 C145 190 230 162 330 122 C390 98 438 70 480 35"
                    fill="none"
                    stroke="rgba(226,232,240,0.15)"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <polygon
                    points="108,176 145,167 160,191 128,207"
                    fill="rgba(229,72,77,0.72)"
                    stroke="#ff6b70"
                    strokeWidth="2"
                  />
                  <polygon
                    points="238,135 276,128 292,153 256,170"
                    fill="rgba(229,72,77,0.72)"
                    stroke="#ff6b70"
                    strokeWidth="2"
                  />
                  <polygon
                    points="350,95 388,88 405,114 365,129"
                    fill="rgba(232,179,57,0.76)"
                    stroke="#f7c948"
                    strokeWidth="2"
                  />
                  <polygon
                    points="394,142 432,130 449,156 414,174"
                    fill="rgba(232,179,57,0.76)"
                    stroke="#f7c948"
                    strokeWidth="2"
                  />
                </svg>
                <div className="absolute left-3 bottom-3 flex items-center gap-2 rounded-md bg-background/85 px-3 py-2 text-xs text-muted-foreground backdrop-blur">
                  <MapPinned className="h-3.5 w-3.5 text-primary" />
                  Zone construite si santiere active
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Autentificare cu doi pasi inainte de accesul la date.
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

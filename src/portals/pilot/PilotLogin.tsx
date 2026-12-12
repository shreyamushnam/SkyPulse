import { useState, type FormEvent } from "react";
import heroPoster from "../../../assets/hero-poster.jpg";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { Icon } from "../../components/ui/Icons";
import { useSkyPulse } from "../../context/SkyPulseContext";

interface PilotLoginProps {
  onBackToLauncher: () => void;
  onSwitchToAdmin: () => void;
  onLoginSuccess?: () => void;
}

export function PilotLogin({
  onBackToLauncher,
  onSwitchToAdmin,
  onLoginSuccess,
}: PilotLoginProps) {
  const { pilots, loginPilot } = useSkyPulse();
  const [selectedPilotId, setSelectedPilotId] = useState(pilots[0]?.id || "pil-1");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const res = loginPilot(email, password, selectedPilotId);
    if (!res.ok) {
      setError(res.error || "Unable to sign in.");
    } else {
      setError("");
      onLoginSuccess?.();
    }
  }

  function fillPilotDemo(pilotId = selectedPilotId) {
    const pilot = pilots.find((p) => p.id === pilotId) || pilots[0];
    if (!pilot) return;
    setSelectedPilotId(pilot.id);
    setEmail(pilot.email);
    setPassword("pilot2026");
    setError("");
  }

  return (
    <div className="sp-auth-page">
      <section className="sp-auth-visual sp-auth-visual-pilot">
        <img src={heroPoster} alt="" className="sp-auth-bg-img" />
        <BrandLogo light onClick={onBackToLauncher} />

        <div className="sp-auth-visual-content">
          <span className="sp-pill">SkyPulse Partner Cockpit</span>
          <h1>
            Clear skies, <em>every mission.</em>
          </h1>
          <p>
            Review assigned shoots, complete DGCA pre-flight checklists, update live mission status,
            and manage your flight availability from mobile or desktop.
          </p>
        </div>

        <div className="sp-auth-metrics">
          <div className="sp-auth-metric">
            <strong>DGCA</strong>
            <span>RPC Verified Fleet</span>
          </div>
          <div className="sp-auth-metric">
            <strong>48 hr</strong>
            <span>Fast Partner Payouts</span>
          </div>
          <div className="sp-auth-metric">
            <strong>24/7</strong>
            <span>Airspace Dispatch</span>
          </div>
        </div>
      </section>

      <section className="sp-auth-panel">
        <div className="sp-auth-card">
          <div className="sp-card-head">
            <span className="sp-pill">Pilot Partner App</span>
            <button type="button" className="sp-button sp-button-sm sp-button-ghost" onClick={onBackToLauncher}>
              Customer Website
            </button>
          </div>

          <div>
            <h2>Pilot Sign In</h2>
            <p className="sp-auth-sub">Sign in with your certified SkyPulse Partner credentials.</p>
          </div>

          {error && <div className="sp-error-banner">{error}</div>}

          <form className="sp-form" onSubmit={handleSubmit}>
            <label className="sp-field">
              Quick-Switch Demo Pilot Profile
              <select
                value={selectedPilotId}
                onChange={(e) => fillPilotDemo(e.target.value)}
              >
                {pilots.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.city} ({p.specialties[0]})
                  </option>
                ))}
              </select>
            </label>

            <label className="sp-field">
              Partner Email
              <input
                type="email"
                placeholder="aarav.mehta@skypulse.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>

            <label className="sp-field">
              Pilot Access Code
              <div className="sp-password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter access code"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="sp-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide access code" : "Show access code"}
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
                </button>
              </div>
            </label>

            <button type="submit" className="sp-button">
              Enter Pilot Cockpit
              <Icon name="arrow" size={16} />
            </button>
          </form>

          <div className="sp-demo-box">
            <strong>Demo Pilot Sign-In</strong>
            <span>Select any pilot above or click below to populate credentials.</span>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="sp-button sp-button-sm sp-button-dark"
                onClick={() => fillPilotDemo(selectedPilotId)}
              >
                Fill Pilot Credentials
              </button>
              <button
                type="button"
                className="sp-button sp-button-sm sp-button-outline"
                onClick={onSwitchToAdmin}
              >
                Admin Login →
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

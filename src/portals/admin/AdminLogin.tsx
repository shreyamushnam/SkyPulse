import { useState, type FormEvent } from "react";
import heroPoster from "../../../assets/hero-poster.jpg";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { Icon } from "../../components/ui/Icons";
import { useSkyPulse } from "../../context/SkyPulseContext";

interface AdminLoginProps {
  onBackToLauncher: () => void;
  onSwitchToPilot?: () => void;
  onLoginSuccess?: () => void;
}

export function AdminLogin({
  onBackToLauncher,
  onSwitchToPilot,
  onLoginSuccess,
}: AdminLoginProps) {
  const { loginAdmin, adminProfile, demoAdminPassword } = useSkyPulse();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setError(res.error || "Unable to sign in.");
    } else {
      setError("");
      onLoginSuccess?.();
    }
  }

  function fillDemo() {
    setEmail(adminProfile.email || "ops@skypulse.in");
    setPassword(demoAdminPassword || "skypulse2026");
    setError("");
  }

  return (
    <div className="sp-auth-page">
      <section className="sp-auth-visual">
        <img src={heroPoster} alt="" className="sp-auth-bg-img" />
        <BrandLogo light onClick={onBackToLauncher} />

        <div className="sp-auth-visual-content">
          <span className="sp-pill">SkyPulse Operations Command</span>
          <h1>
            Flight dispatch, <em>beyond sight.</em>
          </h1>
          <p>
            Coordinate certified DGCA pilots, active aerial shoots, LED light-show fleets, and
            client settlements from one unified SkyPulse command console.
          </p>
        </div>

        <div className="sp-auth-metrics">
          <div className="sp-auth-metric">
            <strong>6</strong>
            <span>Active Hub Cities</span>
          </div>
          <div className="sp-auth-metric">
            <strong>98.4%</strong>
            <span>On-Time Dispatch</span>
          </div>
          <div className="sp-auth-metric">
            <strong>150+</strong>
            <span>Swarm Units Ready</span>
          </div>
        </div>
      </section>

      <section className="sp-auth-panel">
        <div className="sp-auth-card">
          <div className="sp-card-head">
            <span className="sp-pill sp-pill-powder">Admin Portal</span>
            <button type="button" className="sp-button sp-button-sm sp-button-ghost" onClick={onBackToLauncher}>
              Customer Website
            </button>
          </div>

          <div>
            <h2>Operator Sign In</h2>
            <p className="sp-auth-sub">Access SkyPulse Admin Dashboard & Dispatch Controls.</p>
          </div>

          {error && <div className="sp-error-banner">{error}</div>}

          <form className="sp-form" onSubmit={handleSubmit}>
            <label className="sp-field">
              Operator Email
              <input
                type="email"
                placeholder="ops@skypulse.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>

            <label className="sp-field">
              Password
              <div className="sp-password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter operator password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="sp-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
                </button>
              </div>
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Keep operator session active on this browser
            </label>

            <button type="submit" className="sp-button">
              Sign In to Admin Console
              <Icon name="arrow" size={16} />
            </button>
          </form>

          <div className="sp-demo-box">
            <strong>Demo Operator Credentials</strong>
            <span>
              Email: {adminProfile.email || "ops@skypulse.in"} · Password:{" "}
              {demoAdminPassword || "skypulse2026"}
            </span>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="sp-button sp-button-sm sp-button-dark" onClick={fillDemo}>
                Fill Demo Credentials
              </button>
              {onSwitchToPilot && (
                <button type="button" className="sp-button sp-button-sm sp-button-outline" onClick={onSwitchToPilot}>
                  Pilot Partner Login →
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

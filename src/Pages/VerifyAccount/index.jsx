import React, { useState, useEffect, useContext } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser } from "react-icons/fa";
import { MyContext } from "../../App";
import { fetchDataFromApi, postData } from "../../utils/api";
import CircularProgress from "@mui/material/CircularProgress";
import OtpBox from "../../Components/OtpBox";

const maskLocalEmail = (email) => {
  if (!email || !email.includes("@")) return "";
  return email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + "*".repeat(Math.min(Math.max(b.length, 2), 6)) + c);
};

const VerifyAccount = () => {
  const context = useContext(MyContext);
  const history = useNavigate();
  const location = useLocation();

  const initialEmail = location.state?.email || localStorage.getItem("userEmail") || "";
  const initialUsername = location.state?.username || "";
  const initialMasked = location.state?.maskedEmail || localStorage.getItem("userMaskedEmail") || "";
  const initialIdentifier =
    location.state?.identifier ||
    initialEmail ||
    initialUsername ||
    localStorage.getItem("userIdentifier") ||
    "";
  const actionType = location.state?.actionType || localStorage.getItem("actionType") || "register";

  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [editingIdentifier, setEditingIdentifier] = useState(!initialIdentifier);
  const [email, setEmail] = useState(initialEmail);
  const [username, setUsername] = useState(initialUsername);
  const [maskedEmail, setMaskedEmail] = useState(initialMasked);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(initialIdentifier ? 45 : 0);

  useEffect(() => {
    fetchDataFromApi("/api/logo").then((res) => {
      const logoUrl = res?.logo?.[0]?.logo;
      if (logoUrl) localStorage.setItem("logo", logoUrl);
    });
  }, []);

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
      localStorage.setItem("userEmail", location.state.email);
    }
    if (location.state?.username) {
      setUsername(location.state.username);
    }
    if (location.state?.maskedEmail) {
      setMaskedEmail(location.state.maskedEmail);
      localStorage.setItem("userMaskedEmail", location.state.maskedEmail);
    }
    if (location.state?.actionType) {
      localStorage.setItem("actionType", location.state.actionType);
    }
  }, [location.state]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOtpChange = (value) => setOtp(value);

  const verifyOTP = async (e) => {
    e.preventDefault();
    const cleanId = String(identifier || email || username || "").trim();
    if (!cleanId) {
      setEditingIdentifier(true);
      return context.alertBox("error", "Please enter your email or username");
    }
    if (!otp || otp.length < 6) {
      return context.alertBox("error", "Please enter the complete 6-digit OTP");
    }

    setIsLoading(true);
    try {
      const endpoint =
        actionType !== "forgot-password"
          ? "/api/user/verify-email"
          : "/api/user/verify-forgot-password-otp";

      const res = await postData(endpoint, {
        identifier: cleanId,
        email: email || (cleanId.includes("@") ? cleanId : undefined),
        otp: otp.trim(),
      });

      if (res?.error === false) {
        if (actionType === "forgot-password") {
          const resolvedEmail = res?.data?.email || email;
          const resolvedUser = res?.data?.username || username;
          if (resolvedEmail) localStorage.setItem("userEmail", resolvedEmail);
          localStorage.setItem("userIdentifier", resolvedUser || resolvedEmail || cleanId);
          localStorage.setItem("actionType", "forgot-password");
          context.alertBox("success", res?.message || "OTP verified! Set your new password.");
          history("/change-password", {
            replace: true,
            state: {
              email: resolvedEmail,
              username: resolvedUser,
              identifier: resolvedUser || resolvedEmail || cleanId,
            },
          });
        } else {
          const loginHint = res?.data?.user?.username || username || res?.data?.user?.email || email || cleanId;
          localStorage.removeItem("userEmail");
          localStorage.removeItem("userIdentifier");
          localStorage.removeItem("userMaskedEmail");
          localStorage.removeItem("actionType");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          context.alertBox("success", res?.message || "Email verified! Please login.");
          history("/login", { replace: true, state: { identifier: loginHint } });
        }
      } else {
        context.alertBox("error", res?.message || "Verification failed. Please try again.");
      }
    } catch {
      context.alertBox("error", "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    const cleanId = String(identifier || email || username || "").trim();
    if (!cleanId) {
      setEditingIdentifier(true);
      return context.alertBox("error", "Enter your email or username first");
    }
    if (countdown > 0 || resendLoading) return;

    setResendLoading(true);
    try {
      const res = await postData("/api/user/resend-otp", {
        identifier: cleanId,
        email: email || (cleanId.includes("@") ? cleanId : undefined),
        actionType,
      });
      if (res?.error !== true) {
        if (res?.data?.email) {
          setEmail(res.data.email);
          localStorage.setItem("userEmail", res.data.email);
        }
        if (res?.data?.username) setUsername(res.data.username);
        if (res?.data?.maskedEmail) {
          setMaskedEmail(res.data.maskedEmail);
          localStorage.setItem("userMaskedEmail", res.data.maskedEmail);
        }
        localStorage.setItem("userIdentifier", cleanId);
        setEditingIdentifier(false);
        context.alertBox("success", res?.message || "New OTP sent to your registered email!");
        setOtp("");
        setCountdown(60);
      } else {
        context.alertBox("error", res?.message || "Failed to resend OTP.");
      }
    } catch {
      context.alertBox("error", "Something went wrong. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const displayEmail = maskedEmail || maskLocalEmail(email || (identifier.includes("@") ? identifier : ""));
  const displayUsername = username || (identifier && !identifier.includes("@") ? identifier : "");

  return (
    <section className="verify-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        .verify-page { min-height:100vh; background:#0a0a0f; font-family:'Sora',sans-serif; display:flex; flex-direction:column; position:relative; overflow-x:hidden; }
        .bg-grid { position:fixed; inset:0; background-image:linear-gradient(rgba(99,102,241,0.06) 1px, transparent 1px),linear-gradient(90deg, rgba(99,102,241,0.06) 1px, transparent 1px); background-size:48px 48px; pointer-events:none; z-index:0; }
        .bg-glow { position:fixed; width:600px; height:600px; border-radius:50%; background:radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%); top:-100px; right:-100px; pointer-events:none; z-index:0; }
        .bg-glow-2 { position:fixed; width:400px; height:400px; border-radius:50%; background:radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%); bottom:-100px; left:-100px; pointer-events:none; z-index:0; }
        .verify-header { position:fixed; top:0; left:0; right:0; padding:16px 32px; display:flex; align-items:center; justify-content:space-between; z-index:50; background:rgba(10,10,15,0.8); backdrop-filter:blur(16px); border-bottom:1px solid rgba(99,102,241,0.1); }
        .verify-header img { height:36px; object-fit:contain; }
        .header-nav { display:flex; gap:4px; }
        .nav-btn { display:flex; align-items:center; gap:6px; padding:8px 18px; border-radius:100px; font-family:'Sora',sans-serif; font-size:14px; font-weight:500; color:rgba(255,255,255,0.7); background:transparent; border:1px solid transparent; cursor:pointer; transition:all 0.2s; text-decoration:none; }
        .nav-btn:hover { color:#fff; background:rgba(99,102,241,0.1); border-color:rgba(99,102,241,0.3); }
        .verify-container { position:relative; z-index:10; width:100%; max-width:500px; margin:0 auto; padding:116px 24px 60px; }
        .verify-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:6px; padding:48px 36px; backdrop-filter:blur(20px); box-shadow:0 0 0 1px rgba(99,102,241,0.05),0 32px 64px rgba(0,0,0,0.4),inset 0 1px 0 rgba(255,255,255,0.05); text-align:center; animation:verifyFade 0.35s ease both; }
        @keyframes verifyFade { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
        .verify-icon-wrapper { position:relative; width:76px; height:76px; margin:0 auto 24px; }
        .verify-icon-ring { position:absolute; inset:0; border-radius:50%; border:2px solid rgba(99,102,241,0.3); animation:pulse-ring 2s ease-out infinite; }
        @keyframes pulse-ring { 0%{transform:scale(1);opacity:0.6;} 100%{transform:scale(1.4);opacity:0;} }
        .verify-icon { width:76px; height:76px; background:linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%); border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 8px 32px rgba(99,102,241,0.4); position:relative; z-index:1; }
        .verify-title { font-size:25px; font-weight:800; color:#fff; margin:0 0 8px; letter-spacing:-0.5px; }
        .verify-subtitle { font-size:13.5px; color:rgba(255,255,255,0.45); margin:0 0 6px; }
        .badges-row { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:8px; margin:12px 0 8px; }
        .email-badge { display:inline-flex; align-items:center; gap:6px; background:rgba(99,102,241,0.12); border:1px solid rgba(99,102,241,0.25); border-radius:100px; padding:4px 14px; font-size:12.5px; font-weight:600; color:#a5b4fc; font-family:'JetBrains Mono',monospace; }
        .user-badge { display:inline-flex; align-items:center; gap:5px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.28); border-radius:100px; padding:4px 12px; font-size:12px; font-weight:600; color:#6ee7b7; font-family:'JetBrains Mono',monospace; }
        .switch-btn { background:none; border:none; color:#94a3b8; font-size:12px; font-weight:600; cursor:pointer; text-decoration:underline; margin-bottom:22px; }
        .switch-btn:hover { color:#e2e8f0; }
        .id-input { width:100%; height:46px; border-radius:6px; border:1px solid rgba(255,255,255,0.14); background:rgba(255,255,255,0.06); color:#fff; padding:0 14px; font-size:13.5px; outline:none; margin:12px 0 22px; font-family:'Sora',sans-serif; }
        .id-input:focus { border-color:#818cf8; box-shadow:0 0 0 3px rgba(99,102,241,0.18); }
        .id-input::placeholder { color:rgba(255,255,255,0.3); }
        .otp-section { display:flex; flex-direction:column; align-items:center; gap:24px; }
        .otp-section input { background:rgba(255,255,255,0.05) !important; border:1px solid rgba(255,255,255,0.12) !important; border-radius:6px !important; color:#fff !important; font-family:'JetBrains Mono',monospace !important; font-size:20px !important; font-weight:700 !important; transition:all 0.2s !important; }
        .otp-section input:focus { border-color:rgba(99,102,241,0.7) !important; background:rgba(99,102,241,0.1) !important; box-shadow:0 0 0 4px rgba(99,102,241,0.15) !important; outline:none !important; }
        .verify-btn { width:100%; height:50px; background:linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%); border:none; border-radius:6px; font-family:'Sora',sans-serif; font-size:15px; font-weight:700; color:#fff; cursor:pointer; transition:all 0.2s; display:flex; align-items:center; justify-content:center; letter-spacing:0.3px; box-shadow:0 8px 24px rgba(99,102,241,0.35); }
        .verify-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 12px 32px rgba(99,102,241,0.5); }
        .verify-btn:disabled { opacity:0.45; cursor:not-allowed; transform:none; box-shadow:none; }
        .resend-section { margin-top:20px; font-size:13px; color:rgba(255,255,255,0.45); }
        .resend-btn { background:none; border:none; font-family:'Sora',sans-serif; font-size:13px; font-weight:600; cursor:pointer; transition:color 0.2s; padding:0; margin-left:4px; }
        .resend-btn:disabled { color:rgba(255,255,255,0.25); cursor:not-allowed; }
        .resend-btn:not(:disabled) { color:#818cf8; }
        .resend-btn:not(:disabled):hover { color:#a5b4fc; text-decoration:underline; }
        .countdown-badge { display:inline-flex; align-items:center; justify-content:center; min-width:26px; height:22px; padding:0 6px; background:rgba(99,102,241,0.18); border-radius:6px; font-size:11px; font-weight:700; color:#a5b4fc; font-family:'JetBrains Mono',monospace; margin-left:6px; vertical-align:middle; }
        .expiry-note { font-size:11.5px; color:rgba(255,255,255,0.3); margin-top:10px; font-family:'JetBrains Mono',monospace; }
        @media(max-width:600px){ .verify-header{padding:14px 20px;} .header-nav{display:none;} .verify-card{padding:36px 20px;border-radius:6px;} .verify-title{font-size:21px;} }
      `}</style>

      <div className="bg-grid" />
      <div className="bg-glow" />
      <div className="bg-glow-2" />

      <header className="verify-header">
        <Link to="/"><img src={localStorage.getItem("logo") || "/icon.svg"} alt="Logo" /></Link>
        <nav className="header-nav">
          <NavLink to="/login" className="nav-btn"><CgLogIn size={16} /> Login</NavLink>
          <NavLink to="/sign-up" className="nav-btn"><FaRegUser size={14} /> Sign Up</NavLink>
        </nav>
      </header>

      <div className="verify-container">
        <div className="verify-card">
          <div className="verify-icon-wrapper">
            <div className="verify-icon-ring" />
            <div className="verify-icon">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </div>
          </div>

          <h1 className="verify-title">
            {actionType === "forgot-password" ? "Verify Reset OTP" : "Verify your account"}
          </h1>
          <p className="verify-subtitle">
            Enter the 6-digit OTP sent to your registered email (check spam/junk too)
          </p>

          {!editingIdentifier ? (
            <>
              <div className="badges-row">
                {displayEmail && <div className="email-badge">✉ {displayEmail}</div>}
                {displayUsername && <div className="user-badge">@{displayUsername}</div>}
              </div>
              <button
                type="button"
                className="switch-btn"
                onClick={() => setEditingIdentifier(true)}
              >
                Switch email / username
              </button>
            </>
          ) : (
            <input
              type="text"
              className="id-input"
              placeholder="Enter email or username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (e.target.value.includes("@")) setEmail(e.target.value.trim());
              }}
              autoComplete="username"
            />
          )}

          <form onSubmit={verifyOTP}>
            <div className="otp-section">
              <OtpBox length={6} value={otp} onChange={handleOtpChange} disabled={isLoading} />
              <button type="submit" className="verify-btn" disabled={!otp || otp.length < 6 || isLoading}>
                {isLoading ? <CircularProgress size={22} sx={{ color: "#fff" }} /> : "Verify & Continue"}
              </button>
            </div>
          </form>

          <div className="resend-section">
            Didn't receive the code?
            <button
              className="resend-btn"
              onClick={handleResendOtp}
              disabled={countdown > 0 || resendLoading}
              type="button"
            >
              {resendLoading ? <CircularProgress size={12} sx={{ color: "#818cf8" }} /> : "Resend OTP"}
            </button>
            {countdown > 0 && <span className="countdown-badge">{countdown}s</span>}
          </div>

          <p className="expiry-note">⏱ OTP expires in 10 minutes</p>
        </div>
      </div>
    </section>
  );
};

export default VerifyAccount;

import { Button, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser, FaRegEye, FaEyeSlash } from "react-icons/fa";
import { postData } from "../../utils/api";
import OtpBox from "../../Components/OtpBox";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(1); // 1: Email/Username, 2: OTP, 3: New Password
  const [identifier, setIdentifier] = useState(() => location.state?.identifier || "");
  const [resolvedEmail, setResolvedEmail] = useState("");
  const [resolvedUsername, setResolvedUsername] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const logo = localStorage.getItem("logo") || "/icon.svg";

  // Step 1: Send OTP using email OR username
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanId = identifier.trim();
    if (!cleanId) {
      setError("Please enter your email or username");
      return;
    }

    setLoading(true);
    try {
      const response = await postData("/api/user/forgot-password", {
        identifier: cleanId,
        email: cleanId,
      });

      if (response?.success || response?.error === false) {
        setResolvedEmail(response?.data?.email || (cleanId.includes("@") ? cleanId : ""));
        setResolvedUsername(response?.data?.username || (!cleanId.includes("@") ? cleanId : ""));
        setMaskedEmail(response?.data?.maskedEmail || "");
        setOtp("");
        setCountdown(60);
        setSuccess(response?.message || "OTP sent to your registered email!");
        setStep(2);
      } else {
        setError(response?.message || "Failed to send OTP. Please try again.");
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      setError("Please enter the complete 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const response = await postData("/api/user/verify-forgot-password-otp", {
        identifier: resolvedEmail || identifier.trim(),
        email: resolvedEmail || undefined,
        otp: cleanOtp,
      });

      if (response?.success || response?.error === false) {
        if (response?.data?.email) setResolvedEmail(response.data.email);
        if (response?.data?.username) setResolvedUsername(response.data.username);
        setSuccess("OTP verified! Create your new password.");
        setStep(3);
      } else {
        setError(response?.message || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Change Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!newPassword.trim() || !confirmPassword.trim()) {
      setError("Please enter both password fields");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const response = await postData("/api/user/forgot-password/change-password", {
        identifier: resolvedEmail || identifier.trim(),
        email: resolvedEmail || undefined,
        newPassword,
        confirmPassword,
      });

      if (response?.success || response?.error === false) {
        setSuccess("Password reset successfully! Redirecting to login...");
        const loginHint = resolvedUsername || resolvedEmail || identifier.trim();
        setTimeout(() => {
          navigate("/login", { replace: true, state: { identifier: loginHint } });
        }, 900);
      } else {
        setError(response?.message || "Failed to reset password. Please try again.");
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0 || loading) return;
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await postData("/api/user/forgot-password", {
        identifier: resolvedEmail || identifier.trim(),
        email: resolvedEmail || undefined,
      });
      if (response?.success || response?.error === false) {
        setOtp("");
        setCountdown(60);
        setSuccess("New OTP sent to your registered email!");
      } else {
        setError(response?.message || "Failed to resend OTP");
      }
    } catch (err) {
      setError(err?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#f8fafc] w-full flex flex-col">
      <header data-zd-top-bar="true" className="w-full fixed top-0 left-0 px-6 py-3 flex items-center justify-between z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <Link to="/">
          <img src={logo} alt="Logo" className="h-[34px] object-contain" />
        </Link>
        <div className="flex items-center gap-2">
          <NavLink to="/login">
            <Button className="!rounded-full !text-[rgba(0,0,0,0.8)] !px-4 flex gap-1">
              <CgLogIn className="text-[18px]" /> Login
            </Button>
          </NavLink>
          <NavLink to="/sign-up">
            <Button className="!rounded-full !text-[rgba(0,0,0,0.8)] !px-4 flex gap-1">
              <FaRegUser className="text-[14px]" /> Sign Up
            </Button>
          </NavLink>
        </div>
      </header>

      <div className="w-full max-w-[520px] mx-auto px-4 pt-28 pb-16 relative z-10">
        <div className="bg-white rounded-[6px] shadow-lg border border-gray-100 p-7 sm:p-9">
          <div className="text-center mb-4">
            <img src="/icon.svg" alt="Icon" className="m-auto h-10" />
          </div>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-3 mb-6">
            {[
              { n: 1, label: "Account" },
              { n: 2, label: "OTP" },
              { n: 3, label: "Reset" },
            ].map((item, idx) => (
              <div key={item.n} className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5 ${step >= item.n ? "text-indigo-600" : "text-gray-400"}`}>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 text-xs font-bold ${
                      step >= item.n ? "border-indigo-600 bg-indigo-50" : "border-gray-300"
                    }`}
                  >
                    {step > item.n ? "✓" : item.n}
                  </div>
                  <span className="text-xs font-semibold hidden sm:inline">{item.label}</span>
                </div>
                {idx < 2 && <div className="w-8 sm:w-10 h-0.5 bg-gray-200" />}
              </div>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-[5px] text-red-700 text-sm font-medium">
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-[5px] text-green-700 text-sm font-medium">
              ✓ {success}
            </div>
          )}

          {step === 1 && (
            <>
              <h1 className="text-center text-2xl sm:text-3xl font-extrabold text-gray-900">
                Reset your password
              </h1>
              <p className="text-center text-sm text-gray-500 mt-1.5">
                Enter your registered email address or username
              </p>

              <form className="w-full mt-6" onSubmit={handleSendOTP}>
                <div className="mb-5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Email or Username
                  </label>
                  <input
                    type="text"
                    placeholder="you@example.com or username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    disabled={loading}
                    autoComplete="username"
                    className="w-full h-[48px] border border-gray-300 rounded-[6px] focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none px-3.5 text-sm disabled:bg-gray-100"
                  />
                </div>

                <Button
                  type="submit"
                  className="!bg-indigo-600 hover:!bg-indigo-700 !text-white !rounded-[6px] !h-[48px] !font-bold w-full !normal-case !text-sm"
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={22} color="inherit" /> : "Send OTP"}
                </Button>

                <div className="text-center mt-5 text-sm text-gray-600">
                  Remember your password?{" "}
                  <Link to="/login" className="text-indigo-600 font-bold hover:underline">
                    Sign In
                  </Link>
                </div>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-center text-2xl font-extrabold text-gray-900">Enter OTP</h1>
              <p className="text-center text-sm text-gray-500 mt-1.5">
                We sent a 6-digit code to{" "}
                <strong className="text-gray-800">{maskedEmail || resolvedEmail || identifier}</strong>
                {resolvedUsername ? <span className="block text-xs text-indigo-600 mt-0.5">@{resolvedUsername}</span> : null}
              </p>

              <form className="w-full mt-6" onSubmit={handleVerifyOTP}>
                <div className="mb-6">
                  <OtpBox length={6} value={otp} onChange={setOtp} disabled={loading} />
                </div>

                <Button
                  type="submit"
                  className="!bg-indigo-600 hover:!bg-indigo-700 !text-white !rounded-[6px] !h-[48px] !font-bold w-full !normal-case !text-sm"
                  disabled={loading || otp.length < 6}
                >
                  {loading ? <CircularProgress size={22} color="inherit" /> : "Verify OTP"}
                </Button>

                <div className="text-center flex flex-col items-center gap-2 mt-5 text-sm text-gray-600">
                  <span>
                    Didn't receive the code?{" "}
                    <button
                      type="button"
                      onClick={handleResendOTP}
                      disabled={loading || countdown > 0}
                      className="text-indigo-600 font-bold hover:underline disabled:opacity-50"
                    >
                      {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
                    </button>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setOtp("");
                      setError("");
                      setSuccess("");
                    }}
                    className="text-gray-500 text-xs font-semibold hover:underline"
                  >
                    ← Change Email / Username
                  </button>
                </div>
              </form>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-center text-2xl font-extrabold text-gray-900">Create New Password</h1>
              <p className="text-center text-sm text-gray-500 mt-1.5">Choose a strong new password</p>

              <form className="w-full mt-6" onSubmit={handleResetPassword}>
                <div className="mb-4">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      placeholder="Min. 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={loading}
                      className="w-full h-[48px] border border-gray-300 rounded-[6px] focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none px-3.5 pr-11 text-sm disabled:bg-gray-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-600"
                    >
                      {showNewPass ? <FaEyeSlash /> : <FaRegEye />}
                    </button>
                  </div>
                </div>

                <div className="mb-5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? "text" : "password"}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={loading}
                      className="w-full h-[48px] border border-gray-300 rounded-[6px] focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none px-3.5 pr-11 text-sm disabled:bg-gray-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-600"
                    >
                      {showConfirmPass ? <FaEyeSlash /> : <FaRegEye />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="!bg-indigo-600 hover:!bg-indigo-700 !text-white !rounded-[6px] !h-[48px] !font-bold w-full !normal-case !text-sm"
                  disabled={loading}
                >
                  {loading ? <CircularProgress size={22} color="inherit" /> : "Reset Password"}
                </Button>

                <div className="text-center mt-5">
                  <Link to="/login" className="text-indigo-600 font-bold text-sm hover:underline">
                    ← Back to Sign In
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default ForgotPassword;

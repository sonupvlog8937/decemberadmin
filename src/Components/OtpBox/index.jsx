import React, { useEffect, useRef, useState } from "react";

const OtpBox = ({ length = 6, value, onChange, disabled = false }) => {
  const [otp, setOtp] = useState(() => new Array(length).fill(""));
  const inputsRef = useRef([]);

  useEffect(() => {
    if (value === undefined) return;
    const digits = String(value || "").replace(/\D/g, "").slice(0, length);
    const next = new Array(length).fill("");
    for (let i = 0; i < digits.length; i++) {
      next[i] = digits[i];
    }
    setOtp(next);
  }, [value, length]);

  const updateOtp = (next) => {
    setOtp(next);
    onChange?.(next.join(""));
  };

  const handleChange = (element, index) => {
    const raw = element.value.replace(/\D/g, "");
    if (!raw) {
      const next = [...otp];
      next[index] = "";
      updateOtp(next);
      return;
    }

    const next = [...otp];
    if (raw.length > 1) {
      const chars = raw.slice(0, length - index).split("");
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      updateOtp(next);
      const focusIdx = Math.min(index + chars.length, length - 1);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    next[index] = raw;
    updateOtp(next);
    if (index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = (event.clipboardData?.getData("text") || "")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;
    const next = new Array(length).fill("");
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    updateOtp(next);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  return (
    <div style={{ display: "flex", gap: "8px", justifyContent: "center" }} className="otpBox">
      {otp.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          id={`otp-input-${index}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={length}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(e.target, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className="w-[42px] h-[46px] sm:w-[48px] sm:h-[52px] text-center text-[18px] sm:text-[20px] font-bold"
        />
      ))}
    </div>
  );
};

export default OtpBox;

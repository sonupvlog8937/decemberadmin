import { Button } from "@mui/material";
import React, { useContext, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CgLogIn } from "react-icons/cg";
import { FaRegUser } from "react-icons/fa6";
import { FaRegEye, FaEyeSlash } from "react-icons/fa";
import CircularProgress from "@mui/material/CircularProgress";
import { MyContext } from "../../App.jsx";
import { fetchDataFromApi, postData } from "../../utils/api.js";

const ChangePassword = () => {
  const context = useContext(MyContext);
  const history = useNavigate();
  const location = useLocation();

  const [isPasswordShow, setisPasswordShow] = useState(false);
  const [isPasswordShow2, setisPasswordShow2] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formFields, setFormsFields] = useState({
    identifier:
      location.state?.identifier ||
      location.state?.email ||
      localStorage.getItem("userIdentifier") ||
      localStorage.getItem("userEmail") ||
      "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetchDataFromApi("/api/logo").then((res) => {
      const logoUrl = res?.logo?.[0]?.logo;
      if (logoUrl) localStorage.setItem("logo", logoUrl);
    });
  }, []);

  const onChangeInput = (e) => {
    const { name, value } = e.target;
    setFormsFields((prev) => ({ ...prev, [name]: value }));
  };

  const valideValue =
    formFields.identifier.trim() !== "" &&
    formFields.newPassword !== "" &&
    formFields.confirmPassword !== "";

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanId = formFields.identifier.trim();
    if (!cleanId) {
      context.alertBox("error", "Please enter your email or username");
      return;
    }
    if (formFields.newPassword.length < 6) {
      context.alertBox("error", "Password must be at least 6 characters");
      return;
    }
    if (formFields.confirmPassword !== formFields.newPassword) {
      context.alertBox("error", "Password and confirm password do not match");
      return;
    }

    setIsLoading(true);
    try {
      const res = await postData("/api/user/forgot-password/change-password", {
        identifier: cleanId,
        email: cleanId.includes("@") ? cleanId : location.state?.email || localStorage.getItem("userEmail") || undefined,
        newPassword: formFields.newPassword,
        confirmPassword: formFields.confirmPassword,
      });
      if (res?.error === false) {
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userIdentifier");
        localStorage.removeItem("userMaskedEmail");
        localStorage.removeItem("actionType");
        context.alertBox("success", res?.message || "Password updated successfully!");
        history("/login", { replace: true, state: { identifier: cleanId } });
      } else {
        context.alertBox("error", res?.message || "Failed to update password");
      }
    } catch {
      context.alertBox("error", "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-white w-full">
      <header data-zd-top-bar="true" className="w-full static lg:fixed top-0 left-0 px-4 py-3 flex items-center justify-center sm:justify-between z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <Link to="/">
          <img src={localStorage.getItem("logo") || "/icon.svg"} alt="Logo" className="h-[34px] object-contain" />
        </Link>

        <div className="hidden sm:flex items-center gap-1">
          <NavLink to="/login">
            <Button className="!rounded-full !text-[rgba(0,0,0,0.8)] !px-5 flex gap-1">
              <CgLogIn className="text-[18px]" /> Login
            </Button>
          </NavLink>
          <NavLink to="/sign-up">
            <Button className="!rounded-full !text-[rgba(0,0,0,0.8)] !px-5 flex gap-1">
              <FaRegUser className="text-[15px]" /> Sign Up
            </Button>
          </NavLink>
        </div>
      </header>

      <div className="loginBox card w-full md:w-[540px] h-auto px-4 pb-20 mx-auto pt-8 lg:pt-28 relative z-10">
        <div className="text-center">
          <img src="/icon.svg" alt="Icon" className="m-auto h-10" />
        </div>

        <h1 className="text-center text-[22px] sm:text-[30px] font-[800] mt-4">
          Set New Password
        </h1>
        <p className="text-center text-sm text-gray-500 mt-1">
          Update the password for your account
        </p>

        <form className="w-full px-2 sm:px-6 mt-6" onSubmit={handleSubmit}>
          <div className="form-group mb-4 w-full">
            <h4 className="text-[13px] font-[600] mb-1 text-gray-700">Email or Username</h4>
            <input
              type="text"
              className="w-full h-[48px] border border-gray-300 rounded-[5px] focus:border-indigo-600 focus:outline-none px-3 text-sm"
              name="identifier"
              placeholder="you@example.com or username"
              value={formFields.identifier}
              disabled={isLoading}
              onChange={onChangeInput}
              autoComplete="username"
            />
          </div>

          <div className="form-group mb-4 w-full">
            <h4 className="text-[13px] font-[600] mb-1 text-gray-700">New Password</h4>
            <div className="relative w-full">
              <input
                type={isPasswordShow ? "text" : "password"}
                className="w-full h-[48px] border border-gray-300 rounded-[5px] focus:border-indigo-600 focus:outline-none px-3 pr-11 text-sm"
                name="newPassword"
                value={formFields.newPassword}
                disabled={isLoading}
                onChange={onChangeInput}
              />
              <Button
                type="button"
                className="!absolute top-[6px] right-[8px] z-10 !rounded-full !w-[35px] !h-[35px] !min-w-[35px] !text-gray-600"
                onClick={() => setisPasswordShow((v) => !v)}
              >
                {isPasswordShow ? <FaEyeSlash className="text-[17px]" /> : <FaRegEye className="text-[17px]" />}
              </Button>
            </div>
          </div>

          <div className="form-group mb-5 w-full">
            <h4 className="text-[13px] font-[600] mb-1 text-gray-700">Confirm Password</h4>
            <div className="relative w-full">
              <input
                type={isPasswordShow2 ? "text" : "password"}
                className="w-full h-[48px] border border-gray-300 rounded-[5px] focus:border-indigo-600 focus:outline-none px-3 pr-11 text-sm"
                name="confirmPassword"
                value={formFields.confirmPassword}
                disabled={isLoading}
                onChange={onChangeInput}
              />
              <Button
                type="button"
                className="!absolute top-[6px] right-[8px] z-10 !rounded-full !w-[35px] !h-[35px] !min-w-[35px] !text-gray-600"
                onClick={() => setisPasswordShow2((v) => !v)}
              >
                {isPasswordShow2 ? <FaEyeSlash className="text-[17px]" /> : <FaRegEye className="text-[17px]" />}
              </Button>
            </div>
          </div>

          <Button type="submit" disabled={!valideValue || isLoading} className="btn-blue btn-lg w-full">
            {isLoading ? <CircularProgress size={22} color="inherit" /> : "Change Password"}
          </Button>
        </form>
      </div>
    </section>
  );
};

export default ChangePassword;

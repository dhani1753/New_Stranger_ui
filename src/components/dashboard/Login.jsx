import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import icon from "../../assets/Images/stranger.png";
import v1 from "../../assets/Images/v1.png";
import toast, { Toaster } from "react-hot-toast";

const Login = () => {
  const [loginId, setLoginId] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!loginId || !pin) {
      toast.error("Please enter both UserID and PIN");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/login`, // ✅ updated URL
        { loginId, pin },
        { withCredentials: true } // ✅ allow cookies from backend
      );

      const { token, user, message } = response.data;
      const role = user?.role;

      // ✅ role now comes from user (tokenPayload) not top-level
      if (role !== "OT") {
        toast.error("Access Denied: Only OT users can log in");
        setLoading(false);
        return;
      }

      // ✅ Store token & user details
      if (token) {
        localStorage.setItem("token", token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }

      if (user) {
        localStorage.setItem("userRole", role);
        localStorage.setItem("userDetails", JSON.stringify(user));
        localStorage.setItem("user", JSON.stringify(user)); // for compatibility
      }

      toast.success(message || "Login successful!");

      // ✅ Navigate to dashboard after login
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error(
        "Login error:",
        error.response?.data?.message || error.message
      );
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="w-full flex h-screen">
      <Toaster position="top-center" reverseOrder={false} />

      <div className="w-[42vw] h-full flex justify-center items-center bg-zinc-900">
        <img className="w-full h-full object-cover" src={v1} alt="" />
      </div>

      <div className="w-[58vw] h-full bg-[#131318] flex flex-col justify-center items-center p-20">
        <img className="w-[25vw] h-auto object-contain" src={icon} alt="" />

        <input
          className="text-white mt-5 text-sm border border-white rounded-2xl w-[20vw] px-8 py-4 bg-transparent focus:outline-none focus:border-[#6F5FE7] transition-colors"
          placeholder="Enter UserID"
          type="text"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={loading}
        />
        <input
          className="text-white text-sm border border-white rounded-2xl w-[20vw] px-8 py-4 mt-4 bg-transparent focus:outline-none focus:border-[#6F5FE7] transition-colors"
          placeholder="Password"
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={loading}
        />

        <button
          className="text-white text-sm font-semibold rounded-2xl w-[20vw] px-8 py-4 bg-[#6F5FE7] mt-5 flex justify-center items-center hover:bg-[#5A4DD3] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Log in"}
        </button>

        <button
          className="text-white text-sm font-semibold rounded-2xl w-[20vw] px-8 py-4 mt-5 hover:bg-[#333] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "#222" }}
          onClick={() => navigate("/signin")}
          disabled={loading}
        >
          Login With OTP
        </button>
      </div>
    </div>
  );
};

export default Login;

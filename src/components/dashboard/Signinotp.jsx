import axios from "axios";
import React, { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import img from "../../assets/Images/v1.png";
import icon from "../../assets/Images/stranger.png";
const SigninOtp = () => {
    const [mobileNumber, setMobileNumber] = useState("");
    const [otp, setOtp] = useState("");
    const [step, setStep] = useState(1); // 1: enter mobile, 2: enter OTP
    const navigate = useNavigate();

    const handleRequestOtp = async () => {
        try {
            const response = await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/api/users/login/request-otp`,
                { mobileNumber }
            );
            toast.success(response.data.message || "OTP sent!");
            setStep(2);
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send OTP");
        }
    };

    const handleVerifyOtp = async () => {
        try {
            let normalizedMobile = mobileNumber.toString().trim().replace(/^(\+91|91)/, '');
            const response = await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/api/users/login/verify-otp`,
                { mobileNumber: normalizedMobile, otp: otp.toString().trim() }
            );
            const { token, role } = response.data;
            if (role !== "OT") {
                toast.error("Access Denied");
                return;
            }
            localStorage.setItem("token", token);
            navigate("/dashboard");
        } catch (error) {
            toast.error(error.response?.data?.message || "OTP verification failed");
        }
    };

    return (
        <div className="w-full flex h-screen flex-col md:flex-row">
            <Toaster position="top-center" reverseOrder={false} />
            {/* Left image section */}
            <div className="w-full md:w-[42vw] h-[30vh] md:h-full flex justify-center items-center bg-zinc-900">
                <img className="w-full h-full object-cover" src={img} alt="" />
            </div>
            {/* Right form section */}
            <div className="w-full md:w-[58vw] h-full bg-[#131318] flex flex-col justify-center items-center p-6 md:p-20">
                <img className="w-[25vw] h-auto object-contain" src={icon} alt="" />
                {/* <img className="w-[40vw] md:w-[25vw] h-auto object-contain mb-4 md:mb-8" src={img} alt="Stranger" /> */}
                <div className="w-full mt-10 max-w-md flex flex-col items-center">
                    {step === 1 && (
                        <div className="w-full flex flex-col items-center">
                            <input
                                type="text"
                                placeholder="Enter Mobile Number"
                                className="text-white text-sm border border-white rounded-2xl w-full md:w-[20vw] px-8 py-4 mb-4 bg-transparent"
                                value={mobileNumber}
                                onChange={(e) => setMobileNumber(e.target.value)}
                            />
                            <button
                                className="text-white text-sm font-semibold rounded-2xl w-full md:w-[20vw] px-8 py-4 bg-[#6F5FE7] mb-4"
                                onClick={handleRequestOtp}
                            >
                                Request OTP
                            </button>
                        </div>
                    )}
                    {step === 2 && (
                        <div className="w-full flex flex-col items-center">
                            <input
                                type="text"
                                placeholder="Enter OTP"
                                className="text-white text-sm border border-white rounded-2xl w-full md:w-[20vw] px-8 py-4 mb-4 bg-transparent"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                            <button
                                className="text-white text-sm font-semibold rounded-2xl w-full md:w-[20vw] px-8 py-4 bg-[#6F5FE7] mb-4"
                                onClick={handleVerifyOtp}
                            >
                                Verify OTP & Sign in
                            </button>
                            <button
                                className="text-white text-xs font-semibold rounded-2xl w-full md:w-[20vw] px-8 py-3 mb-2"
                                style={{ background: "#222" }}
                                onClick={() => setStep(1)}
                            >
                                Change Mobile Number
                            </button>
                        </div>
                    )}
                    {/* <button
                        className="text-white text-xs font-semibold rounded-2xl w-full md:w-[20vw] px-8 py-3 mt-2"
                        style={{ background: "#222" }}
                        onClick={() => navigate("/login")}
                    >
                        Login with PIN
                    </button> */}
                </div>
            </div>
        </div>
    );
};

export default SigninOtp;
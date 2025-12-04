import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import icon from "../assets/Images/stranger_icon.png";

const Desktop = () => {
  const navigate = useNavigate();
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        navigate("/signin"); // Navigate after fade-out
      }, 1000);
    }, 2000); // Show for 2 seconds before fade-out starts

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex flex-col gap-4 bg-[#0D0D11] justify-center items-center min-h-screen text-white">
      <motion.img
        src={icon}
        alt="Stranger Icon"
        className="w-126"
        animate={{
          scale: [1, 1.05, 1],
          opacity: [1, 0.8, 1]
        }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: "easeInOut"
        }}
      />
    </div>
  );
};

export default Desktop;

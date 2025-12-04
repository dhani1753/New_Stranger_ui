import React from "react";
import { motion } from "framer-motion";
import icon from "../assets/Images/stranger.png";

const Loader = () => {
  return (
    <div className="flex flex-col gap-4 bg-[#0D0D11] justify-center items-center min-h-screen text-white">
      <motion.img
        src={icon}
        alt="Stranger Icon"
        className="w-66"
        animate={{
          scale: [1.2, 1.05, 1.2],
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

export default Loader;

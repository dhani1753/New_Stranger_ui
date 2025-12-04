import React, { useState, useEffect } from "react";
import Loader from "./Loader";

const LoaderWrapper = ({ children }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000); // Simulates a short loading delay
    return () => clearTimeout(timer);
  }, []);

  return loading ? <Loader /> : children;
};

export default LoaderWrapper;

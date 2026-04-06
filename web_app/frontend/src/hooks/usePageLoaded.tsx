// hooks/usePageLoaded.ts
import { useState, useEffect } from "react";

export const usePageLoaded = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const checkReady = async () => {
      // Wait for page load
      if (document.readyState !== "complete") {
        await new Promise((resolve) => {
          window.addEventListener("load", resolve, { once: true });
        });
      }

      // Wait for fonts to be ready
      await document.fonts.ready;

      // Wait one frame to ensure rendering
      await new Promise((resolve) => requestAnimationFrame(resolve));

      setTimeout(() => setIsLoaded(true), 100);
    };

    checkReady();
  }, []);

  return isLoaded;
};

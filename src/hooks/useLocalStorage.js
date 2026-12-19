
import { useEffect, useState } from "react";

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const storedValue = localStorage.getItem(key);

      if (storedValue === null) {
        return initialValue;
      }

      // Support old theme data
      if (key === "postflow-theme") {
        if (storedValue === "dark") return true;
        if (storedValue === "light") return false;
      }

      return JSON.parse(storedValue);
    } catch (error) {
      console.error("Storage read error:", error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Storage save error:", error);
    }
  }, [key, value]);

  return [value, setValue];
}

export default useLocalStorage;

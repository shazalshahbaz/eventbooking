import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import ToastViewport from "./components/ui/ToastViewport.jsx";
import "./index.css";
import { WishlistProvider } from "./context/WishlistContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
         <AuthProvider>
            <WishlistProvider>
              <MotionConfig reducedMotion="user">
                <App />
              <ToastViewport />
            </MotionConfig>
          </WishlistProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
   </BrowserRouter>
 </StrictMode>
);
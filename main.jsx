import React from "react";
import { createRoot } from "react-dom/client";
import MoneySplitDashboard from "./MoneySplitDashboard.jsx";
import "./src/index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MoneySplitDashboard />
  </React.StrictMode>,
);

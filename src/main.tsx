import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./Routes/Home";
import { StatsProvider } from "./context/StatsProvider";
import Upgrades from "./Routes/Upgrades";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/upgrades",
        element: <Upgrades />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StatsProvider>
      <RouterProvider router={router} />
    </StatsProvider>
  </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./Routes/Home";
import { StatsProvider } from "./context/StatsProvider";
import { MusicProvider } from "./context/MusicContext";
import Upgrades from "./Routes/Upgrades";
import Start from "./Routes/Start";
import NewLanguages from "./Routes/NewLanguages";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: <Start />,
      },
      {
        path: "/home",
        element: <Home />,
      },
      {
        path: "/upgrades",
        element: <Upgrades />,
      },
      {
        path: "/newLanguages",
        element: <NewLanguages />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StatsProvider>
      <MusicProvider>
        <RouterProvider router={router} />
      </MusicProvider>
    </StatsProvider>
  </StrictMode>,
);

import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { Home } from "./components/HomePage.tsx";

// Single page. Old routes (/about, /experience, /resume, ...) still resolve:
// Home scrolls to the matching section or opens the résumé PDF.
function App() {
  return (
    <Router basename={process.env.PUBLIC_URL}>
      <Routes>
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  );
}

export default App;

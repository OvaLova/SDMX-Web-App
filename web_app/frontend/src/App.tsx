import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import SearchResults from "./pages/SearchFlows";
import ExploreFlows from "./pages/ExploreFlows";
import Layout from "./components/Layout";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/explore" element={<ExploreFlows />} />
          <Route
            path="/explore/:providerId/:flowId"
            element={<ExploreFlows />}
          />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;

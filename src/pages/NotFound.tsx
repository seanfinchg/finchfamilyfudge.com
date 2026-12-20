// src/pages/NotFound.tsx
import type React from "react";
import { Link } from "react-router";
import { usePageMeta } from "../hooks/usePageMeta";

const NotFound: React.FC = () => {
  usePageMeta({ title: "Page not found", description: "This page does not exist." });

  return (
    <div className="container mx-auto p-4 animate-fadeIn text-center">
      <h1 className="text-3xl font-bold mb-4 text-lightText">Page not found</h1>
      <p className="mb-6 text-lightText">That page doesn't exist. It may have moved.</p>
      <Link to="/products" className="text-finchGold hover:underline font-semibold">
        Browse our fudge
      </Link>
    </div>
  );
};

export default NotFound;

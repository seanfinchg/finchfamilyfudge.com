// src/pages/Home.tsx
import type React from "react";
import { Link } from "react-router";
import { usePageMeta } from "../hooks/usePageMeta";

const Home: React.FC = () => {
  usePageMeta({});

  return (
    <div className="container mx-auto my-16 p-4 animate-fadeIn flex flex-col items-center text-center">
      <h1 className="text-4xl font-bold mb-4 text-lightText">Welcome to Finch Family Fudge</h1>
      <p className="mb-6 text-lightText">
        Indulge in our delicious, handcrafted fudge made with love and the finest ingredients.
      </p>
      {/* A link styled as the primary button, not a button inside a link (one tab stop). */}
      <Link
        to="/products"
        className="bg-finchGold text-darkBg hover:bg-yellow-600 hover:text-darkBg hover:scale-105 my-2 px-6 py-3 rounded-lg transition-transform duration-200 flex items-center justify-center"
      >
        Browse Products
      </Link>
    </div>
  );
};

export default Home;

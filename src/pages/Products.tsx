// src/pages/Products.tsx
import type React from "react";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";
import { usePageMeta } from "../hooks/usePageMeta";

const Products: React.FC = () => {
  usePageMeta({
    title: "Products",
    description:
      "Shop handcrafted fudge: almond roca chocolate, rum cherry chocolate, butterscotch pecan and peppermint, in 1, 2 and 3 packs.",
  });

  return (
    <div className="container mx-auto p-4 animate-fadeIn">
      <h1 className="text-2xl font-bold mb-4 text-lightText">Our Products</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Products;

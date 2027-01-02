// src/pages/Home.tsx
import type React from "react";
import { Link } from "react-router";
import ProductImage from "../components/ProductImage";
import { products } from "../data/products";
import { usePageMeta } from "../hooks/usePageMeta";
import { featuredProducts, lowestPrice } from "../lib/featured";

const steps = [
  { title: "Pick your fudge", text: "Choose flavors and pack sizes and add them to your cart." },
  {
    title: "Pay with Venmo",
    text: "Checkout gives you an order code and opens Venmo with the total filled in.",
  },
  {
    title: "We reach out",
    text: "We message you on Instagram or by text to sort out getting it to you.",
  },
];

const Home: React.FC = () => {
  usePageMeta({});
  const featured = featuredProducts(products, 3);
  const hero = featured[0];

  return (
    <div className="animate-fadeIn">
      <section className="relative overflow-hidden">
        {hero?.images[0] && (
          <div aria-hidden="true" className="absolute inset-0">
            <ProductImage
              src={hero.images[0]}
              alt=""
              sizes="100vw"
              priority
              className="w-full h-full object-cover opacity-30 blur-[2px] scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-darkBg/40 via-darkBg/70 to-darkBg" />
          </div>
        )}
        <div className="relative container mx-auto px-4 py-20 md:py-28 flex flex-col items-center text-center">
          <p className="uppercase tracking-[0.2em] text-sm text-finchGold mb-3">
            Small batch, made at home
          </p>
          <h1 className="text-4xl md:text-6xl font-bold mb-4 text-lightText">
            Welcome to Finch Family Fudge
          </h1>
          <p className="mb-8 max-w-xl text-lg text-lightText">
            Indulge in our delicious, handcrafted fudge made with love and the finest ingredients.
          </p>
          <Link
            to="/products"
            className="bg-finchGold text-darkBg hover:bg-yellow-600 px-6 py-3 rounded-lg font-semibold transition-transform duration-200 hover:scale-105"
          >
            Browse Products
          </Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="flavors-heading" className="container mx-auto px-4 py-12">
          <h2 id="flavors-heading" className="text-2xl font-bold mb-6 text-lightText text-center">
            Flavors
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {featured.map((product) => (
              <li key={product.id}>
                <Link
                  to={`/products/${product.slug}`}
                  className="group block rounded-lg overflow-hidden bg-gray-800 shadow-lg transition-transform duration-200 hover:scale-[1.02]"
                >
                  {product.images[0] && (
                    <ProductImage
                      src={product.images[0]}
                      alt=""
                      sizes="(min-width: 640px) 33vw, 100vw"
                      className="w-full aspect-[4/3] object-cover"
                    />
                  )}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-lightText group-hover:text-finchGold">
                      {product.name}
                    </h3>
                    <p className="text-gray-300">From ${lowestPrice(product)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center">
            <Link to="/products" className="text-finchGold underline">
              See every flavor
            </Link>
          </p>
        </section>
      )}

      <section aria-labelledby="how-heading" className="container mx-auto px-4 py-12">
        <h2 id="how-heading" className="text-2xl font-bold mb-6 text-lightText text-center">
          How ordering works
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-lg border border-gray-700 p-6 text-lightText">
              <span
                aria-hidden="true"
                className="inline-flex w-9 h-9 items-center justify-center rounded-full bg-finchGold text-darkBg font-bold mb-3"
              >
                {i + 1}
              </span>
              <h3 className="text-lg font-semibold mb-1">{step.title}</h3>
              <p className="text-gray-300">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

export default Home;

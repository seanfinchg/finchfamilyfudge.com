// src/pages/ProductPage.tsx
import type React from "react";
import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import type { Product, Size } from "../types";
import { useCart } from "../context/cart";
import Button from "../components/Button";
import { FaArrowLeft } from "react-icons/fa";
import { products } from "../data/products";
import ProductImage from "../components/ProductImage";
import { usePageMeta } from "../hooks/usePageMeta";

const ProductPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const product = products.find((p) => p.slug === slug);

  usePageMeta(
    product
      ? {
          title: product.name,
          description: `${product.description} ${product.allergens ?? ""}`.trim(),
          ...(product.images[0] ? { image: product.images[0] } : {}),
          type: "product",
        }
      : { title: "Product not found" },
  );

  if (!product) {
    return (
      <div className="container mx-auto p-6 animate-fadeIn flex flex-col min-h-screen">
        <h1 className="text-2xl font-bold mb-6 text-lightText">Product Not Found</h1>
        <Button
          variant="back"
          onClick={() => {
            void navigate("/products");
          }}
        >
          Back to Products
        </Button>
      </div>
    );
  }

  // Keyed by slug so size and image selection reset when the product changes.
  return <ProductDetails key={product.slug} product={product} />;
};

const ProductDetails: React.FC<{ product: Product }> = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<Size | undefined>(product.sizes[0]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleAddToCart = () => {
    if (selectedSize) {
      addToCart({ ...product, size: selectedSize, quantity: 1 });
    }
  };

  const handleImageChange = (direction: "prev" | "next") => {
    const totalImages = product.images.length;
    setCurrentImageIndex((prev) =>
      direction === "prev" ? (prev - 1 + totalImages) % totalImages : (prev + 1) % totalImages,
    );
  };

  // Determine product status for display
  const productStatus = product.inStock
    ? "In Stock"
    : product.backorder
      ? "Backorder Available"
      : "Out of Stock";

  // Determine the button label and disabled state
  const buttonLabel = product.inStock
    ? "Add to Cart"
    : product.backorder
      ? "Backorder"
      : "Unavailable";
  const isDisabled = !product.inStock && !product.backorder;

  return (
    <div className="container mx-auto p-6 animate-fadeIn flex flex-col min-h-screen">
      <div className="mb-10">
        <Button
          variant="back"
          onClick={() => {
            void navigate("/products");
          }}
        >
          <FaArrowLeft className="mr-2" />
          Back to Products
        </Button>
      </div>
      <div className="flex flex-col md:flex-row">
        {/* Images Section */}
        <div className="md:w-1/2 flex flex-col items-center md:mr-10">
          {product.images[currentImageIndex] && (
            <ProductImage
              key={currentImageIndex}
              src={product.images[currentImageIndex]}
              alt={`${product.name} Image ${currentImageIndex + 1}`}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="rounded-lg mb-4 h-auto w-full"
              priority
            />
          )}
          {product.images.length > 1 && (
            <div className="flex space-x-4 mt-4">
              <button
                onClick={() => {
                  handleImageChange("prev");
                }}
                className="p-2 bg-gray-700 text-white rounded-sm hover:bg-gray-900"
              >
                Previous
              </button>
              <button
                onClick={() => {
                  handleImageChange("next");
                }}
                className="p-2 bg-gray-700 text-white rounded-sm hover:bg-gray-900"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="md:w-1/2 flex flex-col justify-center mt-6 md:mt-0">
          <h1 className="text-3xl font-bold mb-4 text-lightText">{product.name}</h1>
          <p className="mb-4 text-lightText">{product.description}</p>

          {product.allergens && (
            <p className="mb-4 text-lightText">
              <strong>Allergens:</strong> {product.allergens}
            </p>
          )}

          <p
            className={`mb-4 ${
              product.inStock
                ? "text-green-500"
                : product.backorder
                  ? "text-yellow-500"
                  : "text-red-500"
            }`}
          >
            {productStatus}
          </p>

          <label htmlFor="size" className="block mb-2 text-lightText font-semibold">
            Select Size:
          </label>
          <select
            id="size"
            value={selectedSize?.label}
            onChange={(e) => {
              const size = product.sizes.find((s) => s.label === e.target.value);
              if (size) setSelectedSize(size);
            }}
            className="w-full p-3 border rounded-lg bg-gray-700 text-lightText mb-2"
          >
            {product.sizes.map((size) => (
              <option key={size.label} value={size.label}>
                {size.label} - ${size.price}
              </option>
            ))}
          </select>

          {selectedSize && (
            <p className="mb-6 text-lightText">
              <strong>Estimated Size:</strong> {selectedSize.estimatedSize}
            </p>
          )}

          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button variant="primary" onClick={handleAddToCart} disabled={isDisabled}>
              {buttonLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;

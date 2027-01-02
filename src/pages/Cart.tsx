// src/pages/Cart.tsx
import type React from "react";
import { useCart } from "../context/cart";
import { Link, useNavigate } from "react-router";
import Button from "../components/Button";
import ProductImage from "../components/ProductImage";
import { MAX_QUANTITY } from "../lib/cart";
import { usePageMeta } from "../hooks/usePageMeta";

const Cart: React.FC = () => {
  usePageMeta({ title: "Cart", description: "Review the fudge in your cart before checkout." });

  const { cartItems, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const handleClearCart = () => {
    clearCart();
  };

  // Check if any item is backordered (out of stock but in cart)
  const hasBackorderedItems = cartItems.some((item) => !item.inStock);

  return (
    <div className="container mx-auto p-4 animate-fadeIn">
      <h1 className="text-2xl font-bold mb-6 text-lightText">Your Cart</h1>
      {cartItems.length === 0 ? (
        <p className="text-lightText">
          Your cart is empty.{" "}
          <Link to="/products" className="text-finchGold hover:underline">
            Shop now
          </Link>
          .
        </p>
      ) : (
        <div>
          <ul className="space-y-6">
            {cartItems.map((item, index) => (
              <li
                key={`${item.id}-${item.size.label}`}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-800 p-4 rounded-sm space-y-4 sm:space-y-0"
              >
                <div className="flex items-center space-x-6">
                  {item.images[0] && (
                    <ProductImage
                      src={item.images[0]}
                      alt={item.name}
                      sizes="96px"
                      className="w-24 h-24 object-cover rounded-sm"
                    />
                  )}
                  <div className="flex flex-col space-y-2">
                    <h2 className="text-xl font-semibold text-lightText">{item.name}</h2>
                    <p className="text-lightText">
                      {item.size.label} - ${item.size.price}
                    </p>
                    <p className="text-lightText">{item.inStock ? "In Stock" : "Backordered"}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <input
                    type="number"
                    min="1"
                    max={MAX_QUANTITY}
                    aria-label={`Quantity of ${item.name} (${item.size.label})`}
                    value={item.quantity}
                    onChange={(e) => {
                      updateQuantity(index, parseInt(e.target.value) || 1);
                    }}
                    className="w-16 p-2 border rounded-sm bg-gray-700 text-lightText"
                    disabled={!item.inStock}
                  />
                  <Button
                    variant="red" // Red for Remove button
                    onClick={() => {
                      removeFromCart(index);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center">
            <span className="text-xl font-semibold text-lightText">
              Total: ${totalPrice.toFixed(2)}
            </span>
            <div className="flex space-x-4 mt-4 sm:mt-0">
              <Button variant="red" onClick={handleClearCart}>
                Clear Cart
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  void navigate("/checkout");
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
          {hasBackorderedItems && (
            <div className="mt-6 p-4 bg-yellow-200 rounded-lg">
              <p className="text-yellow-800 font-semibold">
                Note: Some items in your cart are backordered. Delivery for these items may be
                delayed.
              </p>
            </div>
          )}
          <div>
            <p className="my-3 font-bold text-red-400">
              *Your order will not be processed unless the payment successfully goes through on
              Venmo.
            </p>
            <p className="my-3 font-bold text-red-400">
              *At checkout you get an order code. Your Instagram handle or phone number is sent to
              us privately and never goes in the Venmo message, which can be public. If providing a
              phone number, expect contact from a <span className="underline">714 area code</span>.
            </p>

            <p className="my-3 text-lightText">Cash is also accepted if purchased in person.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;

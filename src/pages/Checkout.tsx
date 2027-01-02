// src/pages/Checkout.tsx
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/cart";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import ProductImage from "../components/ProductImage";
import { usePageMeta } from "../hooks/usePageMeta";
import {
  buildOrderFormBody,
  buildVenmoLink,
  isValidContact,
  makeOrderRef,
  normalizeContact,
} from "../lib/order";

type SendState = "idle" | "sending" | "sent" | "failed";

const Checkout: React.FC = () => {
  usePageMeta({ title: "Checkout", description: "Check out and pay for your fudge with Venmo." });

  const { cartItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [contactInfo, setContactInfo] = useState("");
  const [error, setError] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [orderRef] = useState(() => makeOrderRef());
  const [sendState, setSendState] = useState<SendState>("idle");
  // Set once the buyer opens Venmo: the cart is emptied (it is saved between visits, so an
  // old cart must not linger) and the page keeps the code and the Venmo link on screen.
  const [placed, setPlaced] = useState<{ ref: string; link: string } | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const sendingRef = useRef(false);

  // Move focus into the confirm dialog when it opens, keep Tab inside it, and close it on
  // Escape. Focus goes back to whatever opened it (the Pay with Venmo button).
  useEffect(() => {
    if (!showConfirmModal) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowConfirmModal(false);
        return;
      }
      const dialog = dialogRef.current;
      if (e.key !== "Tab" || !dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        "button:not(:disabled), a[href], input:not(:disabled)",
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !dialog.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (opener?.isConnected) opener.focus();
    };
  }, [showConfirmModal]);

  const handlePayWithVenmo = () => {
    if (!contactInfo.trim()) {
      setError("Please enter your Instagram handle or phone number.");
      return;
    }

    const contact = normalizeContact(contactInfo);
    if (!isValidContact(contact)) {
      setError(
        "Please enter a valid Instagram handle (starting with @) or a 10-digit phone number.",
      );
      return;
    }

    setContactInfo(contact);
    setError("");
    setShowConfirmModal(true);
  };

  // The buyer's contact goes to the seller privately (Netlify Forms), never into the Venmo
  // note, which anyone can read when the payment is public.
  const handleProceed = async () => {
    // One submission per click: a second click while sending would file the order twice.
    if (sendingRef.current || sendState === "sent") return;
    sendingRef.current = true;
    setSendState("sending");
    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: buildOrderFormBody(orderRef, cartItems, totalPrice, contactInfo),
      });
      setSendState(response.ok ? "sent" : "failed");
    } catch {
      setSendState("failed");
    } finally {
      sendingRef.current = false;
    }
  };

  const venmoLink = buildVenmoLink(orderRef, cartItems, totalPrice);

  const handleCancel = () => {
    setShowConfirmModal(false);
    setSendState("idle");
    void navigate("/cart");
  };

  return (
    <div className="container mx-auto p-4 animate-fadeIn">
      <h1 className="text-2xl font-bold mb-6 text-lightText">Checkout</h1>
      {placed ? (
        <div className="text-lightText space-y-4" role="status">
          <p className="text-xl font-semibold">
            Thanks! Your order code is{" "}
            <strong className="font-mono text-finchGold">{placed.ref}</strong>.
          </p>
          <p>
            Finish paying in Venmo. If the Venmo tab did not open,{" "}
            <a
              href={placed.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-finchGold underline"
            >
              open Venmo again
            </a>
            .
          </p>
        </div>
      ) : cartItems.length === 0 ? (
        <p className="text-lightText">
          Your cart is empty.{" "}
          <button
            onClick={() => {
              void navigate("/products");
            }}
            className="text-finchGold hover:underline"
          >
            Shop now
          </button>
          .
        </p>
      ) : (
        <div>
          <ul className="space-y-6">
            {cartItems.map((item) => (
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
                      className="w-24 h-24 object-contain rounded-sm"
                    />
                  )}
                  <div className="flex flex-col space-y-2">
                    <h2 className="text-xl font-semibold text-lightText">{item.name}</h2>
                    <p className="text-lightText">
                      {item.size.label} - ${item.size.price}
                    </p>
                    <p className="text-lightText font-bold">Quantity: {item.quantity}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <label htmlFor="contact" className="block text-lightText font-semibold mb-2">
              Instagram Handle or Phone Number (Required)
            </label>
            <input
              id="contact"
              type="text"
              value={contactInfo}
              onChange={(e) => {
                setContactInfo(e.target.value);
              }}
              placeholder="e.g., @username or 1234567890"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "contact-error" : undefined}
              className="w-full p-3 border rounded-lg bg-gray-700 text-lightText"
            />
            {error && (
              <p id="contact-error" className="text-red-400 mt-2">
                {error}
              </p>
            )}
          </div>
          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center">
            <span className="text-xl font-semibold text-lightText">
              Total: ${totalPrice.toFixed(2)}
            </span>
            <div className="flex space-x-4 mt-4 sm:mt-0">
              <Button
                variant="red"
                onClick={() => {
                  void navigate("/cart");
                }}
              >
                Back to Cart
              </Button>
              <Button variant="venmo" onClick={handlePayWithVenmo}>
                Pay with Venmo
              </Button>
            </div>
          </div>
          {showConfirmModal && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-venmo-title"
                tabIndex={-1}
                className="bg-gray-800 p-6 rounded-lg w-11/12 md:w-1/3 focus:outline-hidden"
              >
                <h2 id="confirm-venmo-title" className="text-xl font-semibold mb-4 text-lightText">
                  Confirm Venmo Payment
                </h2>
                <p className="text-lightText mb-4">
                  Your order code is{" "}
                  <strong className="font-mono text-finchGold">{orderRef}</strong>. We send your
                  Instagram handle or phone number to us privately; the Venmo note only has the
                  order code and items.
                </p>
                <p className="text-lightText mb-6">
                  If you are on a mobile device and the Venmo message is empty, type the order code
                  and your items in it.{" "}
                  <strong>Do not put your phone number or handle in the Venmo message</strong>:
                  Venmo notes can be public. If providing a phone number, expect contact from a{" "}
                  <strong>714 area code</strong>.
                </p>
                {sendState === "failed" && (
                  <p className="text-red-400 mb-4">
                    We could not send your order details. Please try again.
                  </p>
                )}
                <div className="flex justify-end space-x-4">
                  <Button variant="red" onClick={handleCancel}>
                    Cancel
                  </Button>
                  {sendState === "sent" ? (
                    <a
                      href={venmoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        setPlaced({ ref: orderRef, link: venmoLink });
                        setShowConfirmModal(false);
                        clearCart();
                      }}
                      className="bg-blue-700 text-white hover:bg-blue-800 px-6 py-3 rounded-lg flex items-center justify-center"
                    >
                      Continue to Venmo
                    </a>
                  ) : (
                    <Button
                      variant="primary"
                      disabled={sendState === "sending"}
                      aria-busy={sendState === "sending"}
                      onClick={() => {
                        void handleProceed();
                      }}
                    >
                      {sendState === "sending" ? "Sending..." : "Proceed"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="mt-6">
            <p className="font-bold text-red-400">
              *Your order will not be processed unless the payment successfully goes through on
              Venmo.
            </p>
            <p className="font-bold text-red-400 mt-2">
              *If you are on mobile and the Venmo "Message" is empty, type your order code{" "}
              <strong>{orderRef}</strong> and the products you are purchasing. Never put your phone
              number or Instagram handle in the Venmo message. If providing a phone number, expect
              contact from a <strong>714 area code</strong>. Orders without a matching code will be
              refunded.
            </p>
            <p className="mt-2 text-lightText">Cash is also accepted if purchased in person.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;

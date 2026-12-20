// src/components/Button.tsx
import type React from "react";
import { IoLogoVenmo } from "react-icons/io5";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "red" | "purple" | "venmo" | "back";
}

const Button: React.FC<ButtonProps> = ({ children, variant = "primary", ...props }) => {
  let variantClass = "";
  switch (variant) {
    case "primary":
      variantClass = "bg-finchGold text-darkBg hover:bg-yellow-600 hover:scale-105 my-2";
      break;
    case "red":
      variantClass = "bg-red-700 text-white hover:bg-red-800 hover:scale-105 my-2";
      break;
    case "purple":
      variantClass = "bg-purple-700 text-white hover:bg-purple-800 hover:scale-105 my-2";
      break;
    case "venmo":
      variantClass = "bg-blue-700 text-white hover:bg-blue-800 hover:scale-105 my-2";
      break;
    case "back":
      variantClass = "bg-blue-700 text-white hover:bg-blue-800 hover:scale-105 my-2 mx-auto";
      break;
  }

  return (
    <button
      className={`${variantClass} px-6 py-3 rounded-lg transition-transform duration-200 focus:outline-hidden flex items-center justify-center`}
      {...props}
    >
      {variant === "venmo" && <IoLogoVenmo className="mr-2 w-5 h-5" />}
      {children}
    </button>
  );
};

export default Button;

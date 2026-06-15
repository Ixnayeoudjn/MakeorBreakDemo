import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "terminal";
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  className = "",
  ...props
}) => {
  const baseStyle = "px-4 py-2 font-bold rounded-lg transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-cyan-primary text-workspace hover:bg-cyan-light shadow-md shadow-cyan-primary/10",
    secondary: "bg-amber-primary text-workspace hover:bg-amber-light shadow-md shadow-amber-primary/10",
    danger: "bg-coral-primary text-workspace hover:bg-coral-light shadow-md shadow-coral-primary/10",
    terminal: "bg-terminal border border-zinc-800 text-foreground hover:bg-zinc-800 hover:border-zinc-700",
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

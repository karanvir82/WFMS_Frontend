import React from "react";
import { Loader2 } from "lucide-react";

const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "filter";
    size?: "xs" | "sm" | "md" | "lg";
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Button = ({
    className,
    variant = "primary",
    size = "md",
    isLoading = false,
    leftIcon,
    rightIcon,
    children,
    disabled,
    ...props
}: ButtonProps) => {

    const variants = {
        primary: "bg-orange-500 text-white hover:bg-orange-600 border border-transparent shadow-sm",
        
        secondary: "bg-[#1763D0] text-white hover:bg-[#124ea3] border border-transparent shadow-sm",
        
        outline: "bg-white border border-[#e5e5e5] text-[#5C5C5C] hover:bg-gray-50",
        
        filter: "bg-[#FAFAFA] border border-[#e5e5e5] text-[#5C5C5C] hover:bg-gray-100",
        
        danger: "bg-white border border-red-600 text-red-600 hover:bg-red-50",
        
        ghost: "bg-transparent hover:bg-gray-100 text-[#5C5C5C]",
    };

    // 2. Define Sizes
    const sizes = {
        xs: "text-xs px-2 py-1 h-6",      // For tiny table actions
        sm: "text-sm px-3 py-1 h-8",      // For Filters
        md: "text-sm px-4 py-2 h-9",      // Default
        lg: "text-base px-6 py-3 h-11",
    };

    return (
        <button
            disabled={isLoading || disabled}
            className={cn(
                "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-gray-200",
                variants[variant],
                sizes[size],
                isLoading && "opacity-70 cursor-not-allowed",
                className
            )}
            {...props}
        >
            {isLoading && <Loader2 className="animate-spin" size={16} />}
            {!isLoading && leftIcon}
            {children}
            {!isLoading && rightIcon}
        </button>
    );
};
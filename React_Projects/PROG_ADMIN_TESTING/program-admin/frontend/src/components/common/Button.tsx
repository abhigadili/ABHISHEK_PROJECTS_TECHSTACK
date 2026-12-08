interface ButtonProps {
  label: string;
  loadingLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary';
  fullWidth?: boolean;
  onClick?: () => void;
}

export default function Button({
  label,
  loadingLabel,
  isLoading = false,
  disabled = false,
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  onClick
}: ButtonProps) {
  const baseStyles = "relative rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variantStyles = {
    primary: "w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#FF6B00] hover:bg-[#E65A00] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF6B00] transition-colors disabled:opacity-50",
    secondary: "text-[#FF6B00] hover:text-[#E65A00] font-medium"
  };
  const widthStyles = fullWidth ? "w-full" : "";

  return (
    <button
  type={type}
  disabled={disabled || isLoading}
  onClick={onClick}
  className={`${baseStyles} ${variantStyles[variant]} ${widthStyles} disabled:cursor-not-allowed relative`}
>
  {isLoading ? (
    <>
      <span className="flex-1 text-center">{loadingLabel ?? label}</span>
      <div className="absolute right-4">
        <svg
          className="animate-spin h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      </div>
    </>
  ) : (
    label
  )}
</button>

  );
}

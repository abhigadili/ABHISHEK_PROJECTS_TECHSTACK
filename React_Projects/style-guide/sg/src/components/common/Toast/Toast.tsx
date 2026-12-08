import {
    AlertCircle,
    AlertTriangle,
    CheckCircle,
    Info,
    X
} from "lucide-react";
import { useTheme } from "../../../theme/ThemeContext";

import React, { useEffect, useState } from "react";
export const Toast: React.FC<{
    type: "success" | "info" | "warning" | "error";
    message: string;
    onClose?: () => void;
    duration?: number;
}> = ({ type, message, onClose, duration = 5000 }) => {
    const [visible, setVisible] = useState(true);
    const { theme } = useTheme();
    useEffect(() => {
        const timer = setTimeout(() => {
            
            setTimeout(() => onClose?.(), 300);
        }, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose, visible]);



    const getStyles = (type: string) => {
        switch (type) {
            case "success":
                return "bg-[--md-sys-color-success] text-[--md-sys-color-on-success]";
            case "info":
                return theme === 'dark'
                    ? "bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary]"
                    : "bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]";
            case "warning":
                return theme === 'dark'
                    ? "bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]"
                    : "bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary]";
            case "error":
                return "bg-[--md-sys-color-error] text-[--md-sys-color-on-error]";
            default:
                return "bg-[--md-sys-color-surface] text-[--md-sys-color-on-surface]";
        }
    };
    const getIcon = (type: string) => {
        switch (type) {
            case "success":
                return <CheckCircle className="w-5 h-5 shrink-0" />;
            case "info":
                return <Info className="w-5 h-5 shrink-0" />;
            case "warning":
                return <AlertTriangle className="w-5 h-5 shrink-0" />;
            case "error":
                return <AlertCircle className="w-5 h-5 shrink-0" />;
            default:
                return <Info className="w-5 h-5 shrink-0" />;
        }
    };
    return (
        <div
            className={
                "fixed bottom-4 left-1/2 -translate-x-1/2 max-w-md w-full md:w-auto transition-all duration-300 z-50 " +
                (visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4")
            }
            role="alert"
            aria-live="polite"
            aria-label={type + " notification"}
        >
            <div
                className={
                    "flex items-center gap-3 p-4 rounded shadow-lg " + getStyles(type)
                }
            >
                {getIcon(type)}
                <div className="flex-1">{message}</div>
                <button
                    onClick={() => {
                        setVisible(false);
                        setTimeout(() => onClose?.(), 300);
                    }}
                    className="p-1 transition-colors rounded-full hover:bg-black/10"
                    aria-label="Close notification"
                >
                    <X className="w-4 h-4 text-current" />
                </button>
            </div>
        </div>
    );
};
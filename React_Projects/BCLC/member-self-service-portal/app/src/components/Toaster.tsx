import { X } from "lucide-react";
import { useAppContext } from "./AppContext";

const Toaster = ({ message }: { message: string | null }) => {
    const { showError } = useAppContext();

    if (!message) return null; // Do not render if there's no message

    const handleClose = () => {
        showError(''); // Clear the error message
    };

    return (
        <div className="fixed bottom-5 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-md shadow-lg z-50 text-center flex items-center space-x-4">
            <p>{message}</p>
            <button
                onClick={handleClose}
                className="bg-transparent hover:text-gray-200 focus:outline-none"
            >
                <X className="w-4 h-4 text-gray-50" />
            </button>
        </div>
    );
};

export default Toaster;

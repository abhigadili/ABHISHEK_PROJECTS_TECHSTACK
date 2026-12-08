import { useAppContext } from '../context/AppContext';

const ErrorDisplay: React.FC = () => {
  const { error, clearError } = useAppContext();

  if (!error) return null;

  return (
    <div className="fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded shadow-lg">
      <p>{error}</p>
      <button onClick={clearError} className="ml-2 font-bold">&times;</button>
    </div>
  );
};

export default ErrorDisplay;

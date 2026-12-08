import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-sm w-full">
        <h1 className="text-6xl font-bold text-red-500">404</h1>
        <p className="mt-4 text-xl text-gray-700">Oops! The page you're looking for doesn't exist.</p>
        <p className="mt-4 text-lg text-gray-600">It might have been removed or you might have typed the URL incorrectly.</p>
        <Link 
          to="/dashboard" 
          className="mt-6 inline-block px-6 py-3 text-lg font-semibold text-white bg-blue-600 rounded-md shadow-md hover:bg-blue-700 transition duration-200"
        >
          Go Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;

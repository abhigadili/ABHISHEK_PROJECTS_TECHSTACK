import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Form from '../components/forms/Form';
import { loginFormConfig } from '../config/forms';
import { useAuth } from '../hooks/useAuth';
import { usePageTitle } from '../hooks/usePageHook';
import TailwindCarousel from '../carousel/TailwindCarousel';
import { getCaptcha, resetPassword, sendUserId } from '../services/AuthService';


export default function LoginPage() {
  const { login } = useAuth();
  usePageTitle('Login');
  const navigate = useNavigate();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [showForgotUserId, setShowForgotUserId] = useState(false);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const hasRun = useRef(false);

  useEffect(() => {
    // sessionStorage.clear();
    // dispatch(logoutMember());
    if (!hasRun.current) {
      handleCapcha();
      hasRun.current = true;
    }
  }, []);

  const handleCapcha = async () => {
    try {
      const response = await getCaptcha();
      const captchaField = loginFormConfig.fields?.find((field) => field.id === 'txtCaptchaCode');
      if (captchaField) {
        captchaField.ImgUrl = response.captcha;
        captchaField.hideControl = response.captcha ? false : true;
      }
    } catch (error) {
      console.error('Error fetching CAPTCHA:', error);
      return null;
    }
  };

  // Function to handle clicks outside of the modal
  const handleClickOutside = (e: any) => {
    if (modalRef.current && !modalRef?.current?.contains(e.target)) {
      setShowForgotUserId(false);
      // update only forgotPasswordField
      setFormData((prevFormData) => ({
        ...prevFormData,
        ['forgotPassword']: 'false',
      }));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission
    try {
      setIsSubmitting(true);
      const result = await login({ username: formData.txtUsername, password: formData.txtPassword, captcha: formData.txtCaptchaCode ?? '' });
      if (result) {
        setIsSubmitting(false);
        navigate('/policies');
      }
    } catch (error) {
      setIsSubmitting(false);
      console.error('Login failed:', error);
    }
  };

  const handleForgottenUserId = () => {
    setShowForgotUserId(true);
    formData['forgotPassword'] = 'false';
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission
    try {
      const result = await resetPassword(userId);
      if (result) {
        formData['forgotPassword'] = 'false';
      }
    } catch (error) {
      formData['forgotPassword'] = 'true';
      console.error('Login failed:', error);
    }
  };

  const showLogin = () => {
    setShowForgotUserId(false);
  }

  const handleForgotUserId = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent default form submission
    try {
      const result = await sendUserId(email);
      if (result) {
        setShowForgotUserId(false);
      }
    } catch (error) {
      setShowForgotUserId(true);
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="h-screen grid grid-cols-3" onClick={handleClickOutside}>
      <div
        className="col-span-2 bg-cover bg-center flex flex-col justify-center items-center text-white"
        style={{ backgroundImage: "url('/assets/login_bg.png')" }}
      >
        <div className="items-start mb-20">
          <h1 className="text-7xl font-bold">Welcome to</h1>
          <h1 className="text-7xl">Program Admin Portal</h1>
        </div>

        <div className="w-8/12 mt-4 bg-orange-600 p-4 rounded-lg shadow-lg">
          <div className="flex gap-12">
            <img
              src="/assets/slider_image.png"
              alt="Card"
              className="w-1/2 h-auto rounded-l-lg"
            />
            <div className="w-1/2">
              <TailwindCarousel />
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-center items-center bg-gray-100">
        <div className="grid items-center w-2/4 justify-center">
          <img
            src="/assets/logo.png"
            alt="Card"
            className="h-auto rounded-l-lg mb-5"
          />
          <div className='text-2xl mb-5 font-medium'>
            Sign in to your Account
          </div>

        </div>
        <div className='w-2/4 items-center'>
          <hr className="border-t-1 border-gray-300 w-full" />
        </div>
        <Form
          config={loginFormConfig}
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleLogin}
          errors={errors}
          setErrors={setErrors}
          isSubmitting={isSubmitting}
        />
      </div>

      {formData['forgotPassword'] === 'true' && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
          onClick={handleClickOutside}
        >
          <div
            ref={modalRef} // Assign ref to the modal container
            className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-2xl"
          >
            <h2 className="text-xl font-bold mb-4 text-left">Forgotten Password</h2>
            <label className="block mb-4">
              <span className="text-gray-700">User ID:</span>
              <input
                type="text"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </label>
            <div className="grid grid-rows-1">
              <button
                type="button"
                className="text-blue-400 text-sm mb-4 block text-left mt-1"
                onClick={handleForgottenUserId}
              >
                Forgotten User Id
              </button>
            </div>
            <div className="grid grid-rows-1 items-end justify-end">
              <button
                onClick={handleResetPassword}
                className="w-full py-2 bg-orange-500 text-white rounded-md mb-2 px-5 py-3"
              >
                Reset Password
              </button>
            </div>
          </div>
        </div>
      )}

      {showForgotUserId && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
          onClick={handleClickOutside}
        >
          <div
            ref={modalRef} // Assign ref to the modal container
            className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-2xl"
          >
            <h2 className="text-xl font-bold mb-4 text-left">Forgotten User Id</h2>
            <label className="block mb-4">
              <span className="text-gray-700">Email Address:</span>
              <input
                type="email"
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <div className="grid grid-rows-1">
              <button
                type="button"
                className="text-blue-400 text-sm mb-4 block text-left mt-1"
                onClick={showLogin}
              >
                login
              </button>
            </div>
            <div className="grid grid-rows-1 items-end justify-end">
              <button
                onClick={handleForgotUserId}
                className="w-full py-2 bg-orange-500 text-white rounded-md mb-2 px-5 py-3"
              >
                Send user Id
              </button>
            </div>
          </div>
        </div>
      )}

    </div>

  );
}

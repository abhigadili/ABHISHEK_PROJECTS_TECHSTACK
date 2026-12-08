import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/services/auth/useAuth';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AlertIcon from '@mui/icons-material/Warning';
import styles from './Login.module.css'; // Import as a module
import { useUtils } from '@/services/utils/useUtils';
import { sharedConstants } from '@/constants/shared-constants';
import { MdInput } from 'react-icons/md';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Checkbox, TextField } from '@lm-org/rds';
import { setSideBar } from '@/redux/slices/authSlice';
import logoImage from '../../assets/images/reactor_cx_logo.png'; // Import logo image
import { useSnackbar } from '@/components/Snackbar/SnackbarContext';
import { useAppNavigate } from '@/hooks/useAppNavigate';

interface LoginModel {
  username: string;
  password: string;
  locale: string;
}

const Login = () => {
  const navigate = useAppNavigate();
  const auth = useAuth();
  const alert = useSnackbar();
  const utils = useUtils();

  // Form display state
  const [showForm, setShowForm] = useState<
    'Login' | 'ForgotPassword' | 'ForgotUser'
  >('Login');

  // Form values
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  });

  const [forgotPasswordForm, setForgotPasswordForm] = useState({
    userID: '',
  });

  const [forgotUserForm, setForgotUserForm] = useState({
    email: '',
  });

  // Form validation state
  const [loginFormValid, setLoginFormValid] = useState(false);
  const [forgotPasswordFormValid, setForgotPasswordFormValid] = useState(false);
  const [forgotUserFormValid, setForgotUserFormValid] = useState(false);

  // Form touched state for validation
  const [touched, setTouched] = useState({
    username: false,
    password: false,
    userID: false,
    email: false,
  });

  // Messages
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const userPermissionsVal = useSelector(
    (state: any) => state.commonService?.permissions
  );
  const dispatch = useDispatch();

  // Check login status on component mount
  useEffect(() => {
    const checkLoginStatus = async () => {
      if (isLoggedIn()) {
        const perms = utils.checkPerms({ FX_UI: ['read'] });
        if (perms) navigate('/dashboard');
      }
    };

    checkLoginStatus();
  }, []);

  // Validate form fields whenever they change
  useEffect(() => {
    setLoginFormValid(!!loginForm.username && !!loginForm.password);
  }, [loginForm]);

  useEffect(() => {
    setForgotPasswordFormValid(!!forgotPasswordForm.userID);
  }, [forgotPasswordForm]);

  useEffect(() => {
    setForgotUserFormValid(!!forgotUserForm.email);
  }, [forgotUserForm]);

  // Form field handlers
  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginForm(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleForgotPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setForgotPasswordForm(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleForgotUserChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForgotUserForm(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const isLoggedIn = () => {
    return auth.isLoggedIn();
  };

  const clearMessages = () => {
    setInfoMessage(null);
    setErrorMessage(null);
  };

  // Form navigation handlers
  const goToLogin = () => {
    clearMessages();
    setShowForm('Login');
    setTouched({
      username: false,
      password: false,
      userID: false,
      email: false,
    });
  };

  const forgotPassword = () => {
    clearMessages();
    setShowForm('ForgotPassword');
    setTouched({
      username: false,
      password: false,
      userID: false,
      email: false,
    });
  };

  const forgotUser = () => {
    clearMessages();
    setShowForm('ForgotUser');
    setTouched({
      username: false,
      password: false,
      userID: false,
      email: false,
    });
  };

  // Form submission handlers
  const onLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Mark fields as touched for validation
    setTouched({
      username: true,
      password: true,
      userID: false,
      email: false,
    });

    if (!loginFormValid) return;

    const user: LoginModel = {
      username: loginForm.username,
      password: loginForm.password,
      locale: 'en', // Todo: should be based on lang distribution
    };

    try {
      const response: any = await auth.loginUser(user);
      if (response) {
        let permissions = {};
        const org = user.username.split('/')[0];
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem('user', user.username);
        sessionStorage.setItem('org', org);
        if (
          !userPermissionsVal ||
          (userPermissionsVal && Object.keys(userPermissionsVal).length === 0)
        ) {
          permissions = await auth.fetchUserPermissions();
        }
        const perms = utils.checkPerms(
          { FX_UI: ['read'] },
          Object.keys(permissions).length ? permissions : userPermissionsVal
        );
        if (!perms) {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('user');
          sessionStorage.removeItem('org');

          const error =
            'You do not have access to Feedxchange Portal UI. Please contact your system adminstrator for further support';
          setErrorMessage(error);
          alert.errorAlert(error);
        } else {
          setErrorMessage(null);
          await auth.setUser();
          dispatch(setSideBar({ isSideBarOpened: true }));
          navigate('/dashboard');
        }

        // auth.orgPublisher.next(org);
      }
    } catch (e: any) {
      const error =
        e?.errorMessage ||
        e?.response?.data?.message ||
        'Failed to login, please try again';
      setErrorMessage(error);
      alert.errorAlert(error);
    }
  };

  const resetPassword = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();

    setTouched(prev => ({ ...prev, userID: true }));
    if (!forgotPasswordFormValid) return;

    const userID = forgotPasswordForm.userID;
    const params = {
      userID,
      client: 'fxui',
    };

    try {
      const response: any = await auth.resetPassword(params);
      setInfoMessage(
        response.message ||
          'If the user you entered was a valid one, you should receive an email with further instructions.'
      );
    } catch (error: any) {
      setErrorMessage(
        error?.response?.data?.message || sharedConstants.defaultErrorMessage
      );
      alert.errorAlert(errorMessage || '');
    }
  };

  const getUserId = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();

    setTouched(prev => ({ ...prev, email: true }));
    if (!forgotUserFormValid) return;

    const email = forgotUserForm.email;
    const regex =
      /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/;

    if (!regex.test(email)) {
      setErrorMessage('Invalid email address');
      return;
    }

    const params = {
      email,
      client: 'fxui',
      locale: 'en',
    };

    try {
      const response: any = await auth.sendUserId(params);
      setInfoMessage(
        response.message ||
          'If the email you entered was a valid one, you should receive an email with further instructions.'
      );
    } catch (error: any) {
      setErrorMessage(
        error?.response?.data?.message || sharedConstants.defaultErrorMessage
      );
    }
  };

  // If logged in, don't render the login form
  if (isLoggedIn()) {
    return null;
  }

  return (
    <div className="grid lg:grid-cols-[3fr_2fr] min-h-screen w-full">
      {/* Left section - Welcome image with orange background */}
      <div className="hidden lg:flex bg-[#F47B20] opacity-80 items-end p-6 md:p-12 lg:p-20">
        <h1 className="text-white text-2xl md:text-2xl lg:text-4xl font-bold mb-8 md:mb-12 lg:mb-16 pl-4 md:pl-8 lg:pl-12 font-roboto leading-tight">
          WELCOME TO FEEDXCHANGE PORTAL
        </h1>
      </div>

      {/* Right section - Forms */}
      <div className="bg-gray-100 flex justify-center items-center p-4 md:p-6 lg:p-8 min-h-screen lg:min-h-auto">
        <div className="w-full max-w-sm md:max-w-md lg:max-w-lg flex flex-col items-center">
          {/* Logo */}
          <img
            className="w-48 md:w-56 lg:w-64 mb-6 md:mb-8 lg:mb-10"
            src={logoImage}
            alt="ReactorCX FeedX Portal"
          />

          {/* Login Form */}
          {showForm === 'Login' && (
            <div className="w-full md:w-[65%] flex flex-col gap-4 md:gap-5">
              {errorMessage && (
                <div className="text-red-600 text-sm md:text-base font-medium mb-4 flex items-center bg-red-50 p-3 rounded">
                  <InfoOutlinedIcon fontSize="small" className="mr-2" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form
                onSubmit={onLoginSubmit}
                className="w-full space-y-4 md:space-y-5"
              >
                <div className="w-full">
                  <TextField
                    type="text"
                    label=""
                    id="username"
                    name="username"
                    autoComplete="off"
                    placeholder="Username"
                    value={loginForm.username}
                    onChange={handleLoginChange}
                    errorMessage={
                      touched.username && !loginForm.username
                        ? 'Username is required'
                        : ''
                    }
                    error={touched.username && !loginForm.username}
                    onBlur={() => handleBlur('username')}
                    className={`w-full ${
                      touched.username && !loginForm.username
                        ? 'border-red-500 bg-white'
                        : 'border-gray-300'
                    }`}
                  />
                </div>

                <div className="w-full">
                  <TextField
                    id="password"
                    label=""
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={handleLoginChange}
                    onBlur={() => handleBlur('password')}
                    errorMessage={
                      touched.password && !loginForm.password
                        ? 'Password is required'
                        : ''
                    }
                    error={touched.password && !loginForm.password}
                    className={`w-full ${
                      touched.password && !loginForm.password
                        ? 'border-red-500 bg-white'
                        : 'border-gray-300'
                    }`}
                  />
                </div>

                <Button
                  type="submit"
                  variant="filled"
                  className="w-full flex items-center justify-center py-3 text-sm md:text-base font-bold"
                  disabled={!loginFormValid}
                >
                  <span className="mr-2">
                    <MdInput />
                  </span>
                  LOGIN
                </Button>

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 w-full mt-4 md:mt-5">
                  <div className="flex items-center">
                    <Checkbox
                      label="Remember Login"
                      id="rememberMe"
                      // className="text-gray-700 text-xs md:text-sm"
                    />
                  </div>
                  <a
                    href="#"
                    className="text-[#0b4a87] no-underline text-xs md:text-sm font-medium hover:underline"
                    onClick={e => {
                      e.preventDefault();
                      forgotPassword();
                    }}
                  >
                    Forgot Password?
                  </a>
                </div>
              </form>
            </div>
          )}

          {/* Forgot Password Form */}
          {showForm === 'ForgotPassword' && (
            <div className="w-full md:w-[65%] flex flex-col gap-4 md:gap-5">
              {errorMessage && (
                <div className="text-red-600 text-sm md:text-base font-medium mb-4 flex items-center bg-red-50 p-3 rounded">
                  <InfoOutlinedIcon fontSize="small" className="mr-2" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage ? (
                <div className="bg-[#f47b2033] text-[#f47b20] text-sm md:text-base font-semibold p-4 mb-5 rounded flex items-start">
                  <AlertIcon className="mr-2 mt-0.5 flex-shrink-0" />
                  <span>{infoMessage}</span>
                </div>
              ) : (
                <form
                  onSubmit={resetPassword}
                  className="w-full space-y-4 md:space-y-5"
                >
                  <div className="w-full">
                    <TextField
                      type="text"
                      id="userid"
                      label=""
                      name="userID"
                      autoComplete="off"
                      placeholder="Enter UserID"
                      value={forgotPasswordForm.userID}
                      onChange={handleForgotPasswordChange}
                      onBlur={() => handleBlur('userID')}
                      className={`w-full ${
                        touched.userID && !forgotPasswordForm.userID
                          ? 'border-red-500 bg-white'
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.userID && !forgotPasswordForm.userID && (
                      <div className="text-red-600 text-sm font-medium mt-1">
                        Please enter valid User ID
                      </div>
                    )}
                  </div>

                  <Button
                    variant="filled"
                    type="submit"
                    className="w-full py-3 text-sm md:text-base font-bold"
                    disabled={!forgotPasswordFormValid}
                    leftIcon={<LockResetOutlinedIcon  className="w-5 h-5" />}
                  >
                    RESET PASSWORD
                  </Button>
                </form>
              )}

              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 w-full mt-4 md:mt-5">
                <a
                  href="#"
                  className="text-[#0b4a87] no-underline text-xs md:text-sm font-medium hover:underline"
                  onClick={e => {
                    e.preventDefault();
                    goToLogin();
                  }}
                >
                  Back to Login
                </a>
                <a
                  href="#"
                  className="text-[#0b4a87] no-underline text-xs md:text-sm font-medium hover:underline"
                  onClick={e => {
                    e.preventDefault();
                    forgotUser();
                  }}
                >
                  Forgot User
                </a>
              </div>
            </div>
          )}

          {/* Forgot User Form */}
          {showForm === 'ForgotUser' && (
            <div className="w-full md:w-[65%] flex flex-col gap-4 md:gap-5">
              {errorMessage && (
                <div className="text-red-600 text-sm md:text-base font-medium mb-4 flex items-center bg-red-50 p-3 rounded">
                  <InfoOutlinedIcon fontSize="small" className="mr-2" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage ? (
                <div className="bg-[#f47b2033] text-[#f47b20] text-sm md:text-base font-semibold p-4 mb-5 rounded flex items-start">
                  <AlertIcon className="mr-2 mt-0.5 flex-shrink-0" />
                  <span>{infoMessage}</span>
                </div>
              ) : (
                <form
                  onSubmit={getUserId}
                  className="w-full space-y-4 md:space-y-5"
                >
                  <div className="w-full">
                    <TextField
                      type="email"
                      id="email"
                      label=""
                      name="email"
                      autoComplete="off"
                      placeholder="Enter Email"
                      value={forgotUserForm.email}
                      onChange={handleForgotUserChange}
                      onBlur={() => handleBlur('email')}
                      className={`w-full ${
                        touched.email && !forgotUserForm.email
                          ? 'border-red-500 bg-white'
                          : 'border-gray-300'
                      }`}
                    />
                    {touched.email && !forgotUserForm.email && (
                      <div className="text-red-600 text-sm font-medium mt-1">
                        Please enter valid Email
                      </div>
                    )}
                  </div>

                  <Button
                    variant="filled"
                    type="submit"
                    disabled={!forgotUserFormValid}
                    leftIcon={<LockResetOutlinedIcon  className="w-5 h-5" />}
                    className="w-full py-3 text-sm md:text-base font-bold"
                  >
                    SEND USER ID
                  </Button>
                </form>
              )}

              <div className="flex justify-center w-full mt-4 md:mt-5">
                <a
                  href="#"
                  className="text-[#0b4a87] no-underline text-xs md:text-sm font-medium hover:underline"
                  onClick={e => {
                    e.preventDefault();
                    goToLogin();
                  }}
                >
                  Back to Login
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;

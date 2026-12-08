import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/services/auth/useAuth';
import { useAlert } from '@/services/alert/useAlert';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AlertIcon from '@mui/icons-material/Warning';
import styles from './Login.module.css'; // Import as a module
import { useUtils } from '@/services/utils/useUtils';
import { sharedConstants } from '@/constants/shared-constants';
import { MdInput } from 'react-icons/md';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import { useSelector } from 'react-redux';

interface LoginModel {
  username: string;
  password: string;
  locale: string;
}

const Login = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const alert = useAlert();
  const utils = useUtils();

  // Form display state
  const [showForm, setShowForm] = useState<'Login' | 'ForgotPassword' | 'ForgotUser'>('Login');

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
    email: false
  });

  // Messages
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const userPermissionsVal = useSelector((state: any) => state.commonService?.permissions);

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

  const handleForgotPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      email: false
    });
  };

  const forgotPassword = () => {
    clearMessages();
    setShowForm('ForgotPassword');
    setTouched({
      username: false,
      password: false,
      userID: false,
      email: false
    });
  };

  const forgotUser = () => {
    clearMessages();
    setShowForm('ForgotUser');
    setTouched({
      username: false,
      password: false,
      userID: false,
      email: false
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
      email: false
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
        if (!userPermissionsVal || userPermissionsVal && Object.keys(userPermissionsVal).length === 0) {
          permissions = await auth.fetchUserPermissions();
        }
        const perms = utils.checkPerms({ FX_UI: ['read'] }, permissions);
        if (!perms) {
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('user');
          sessionStorage.removeItem('org');

          const error = 'You do not have access to Feedxchange Portal UI. Please contact your system adminstrator for further support';
          setErrorMessage(error);
          alert.errorAlert(error);
        } else {
          setErrorMessage(null);
          await auth.setUser();
          navigate('/dashboard');
        }

        // auth.orgPublisher.next(org);
      }
    } catch (e: any) {
      const error = e.errorMessage || 'Failed to login, please try again';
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
      setErrorMessage(error.errorMessage || sharedConstants.defaultErrorMessage);
      alert.errorAlert(errorMessage || '');
    }
  };

  const getUserId = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();

    setTouched(prev => ({ ...prev, email: true }));
    if (!forgotUserFormValid) return;

    const email = forgotUserForm.email;
    const regex = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/;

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
      setErrorMessage(error.errorMessage || sharedConstants.defaultErrorMessage);
    }
  };

  // If logged in, don't render the login form
  if (isLoggedIn()) {
    return null;
  }

  return (
    <div className={styles.loginContainer}>
      {/* Left section - Welcome image with orange background */}
      <div className={styles.leftPanel}>
        <h1 className={styles.welcomeText}>WELCOME TO FEEDXCHANGE PORTAL</h1>
      </div>

      {/* Right section - Forms */}
      <div className={styles.rightPanel}>
        <div className={styles.formWrapper}>
          {/* Logo */}
          <img
            className={styles.logo}
            src="assets/images/reactor_cx_logo.png"
            alt="ReactorCX FeedX Portal"
          />

          {/* Login Form */}
          {showForm === 'Login' && (
            <div className={styles.form}>
              {errorMessage && (
                <div className={`${styles.errorText} mb-4 flex items-center`}>
                  <InfoOutlinedIcon fontSize="small" className="mr-1" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={onLoginSubmit}>
                <div className={styles.inputGroup}>
                  <input
                    className={`${styles.inputField} ${touched.username && !loginForm.username ? styles.errorInput : ''}`}
                    name="username"
                    placeholder="Username"
                    value={loginForm.username}
                    onChange={handleLoginChange}
                    onBlur={() => handleBlur('username')}
                  />
                  {touched.username && !loginForm.username && (
                    <div className={styles.errorText}>Username is required</div>
                  )}
                </div>

                <div className={styles.inputGroup}>
                  <input
                    className={`${styles.inputField} ${touched.password && !loginForm.password ? styles.errorInput : ''}`}
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={handleLoginChange}
                    onBlur={() => handleBlur('password')}
                  />
                  {touched.password && !loginForm.password && (
                    <div className={styles.errorText}>Password is required</div>
                  )}
                </div>

                <button
                  type="submit"
                  className={`${styles.loginButton} ${(loginForm.username && loginForm.password) ? 'bg-[#0b4a87] text-[#fff]' : ''}`}
                  disabled={!loginFormValid}
                >
                  <span className={styles.lockIcon}>
                    <MdInput className="w-[18px] h-[22px]"></MdInput> </span> LOGIN
                </button>

                <div className={styles.rememberMeSection}>
                  <div className={styles.rememberMe}>
                    <input
                      type="checkbox"
                      id="rememberMe"
                      className={styles.rememberMeCheckbox}
                    />
                    <label htmlFor="rememberMe">Remember Login</label>
                  </div>
                  <a href="#" className={styles.forgotPassword} onClick={(e) => { e.preventDefault(); forgotPassword(); }}>
                    Forgot Password?
                  </a>
                </div>
              </form>
            </div>
          )}

          {/* Forgot Password Form */}
          {showForm === 'ForgotPassword' && (
            <div className={styles.form}>
              {/* ... continue applying styles to all elements ... */}
              {errorMessage && (
                <div className={`${styles.errorText} mb-4 flex items-center`}>
                  <InfoOutlinedIcon fontSize="small" className="mr-1" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage ? (
                <div className="bg-[#f47b2033] text-[#f47b20] text-sm font-semibold p-4 mb-5 rounded flex items-start">
                  <AlertIcon className="mr-2 mt-0.5" />
                  <span>{infoMessage}</span>
                </div>
              ) : (
                <form onSubmit={resetPassword}>
                  <div className={styles.inputGroup}>
                    <input
                      className={`${styles.inputField} ${touched.userID && !forgotPasswordForm.userID ? styles.errorInput : ''}`}
                      name="userID"
                      placeholder="Enter UserID"
                      value={forgotPasswordForm.userID}
                      onChange={handleForgotPasswordChange}
                      onBlur={() => handleBlur('userID')}
                    />
                    {touched.userID && !forgotPasswordForm.userID && (
                      <div className={styles.errorText}>Please enter valid User ID</div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className={`${styles.loginButton} ${(forgotPasswordForm.userID) ? 'bg-[#0b4a87] text-[#fff]' : ''}`}

                    disabled={!forgotPasswordFormValid}
                  >
                    <LockResetOutlinedIcon className={styles.lockIcon} />
                    RESET PASSWORD
                  </button>
                </form>
              )}

              <div className={styles.formFooter}>
                <a href="#" className={styles.forgotPassword} onClick={(e) => { e.preventDefault(); goToLogin(); }}>
                  Back to Login
                </a>
                <a href="#" className={styles.forgotPassword} onClick={(e) => { e.preventDefault(); forgotUser(); }}>
                  Forgot User
                </a>
              </div>
            </div>
          )}

          {/* Forgot User Form */}
          {showForm === 'ForgotUser' && (
            <div className={styles.form}>
              {errorMessage && (
                <div className="errorText mb-4 flex items-center">
                  <InfoOutlinedIcon fontSize="small" className="mr-1" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage ? (
                <div className="bg-[#f47b2033] text-[#f47b20] text-sm font-semibold p-4 mb-5 rounded flex items-start">
                  <AlertIcon className="mr-2 mt-0.5" />
                  <span>{infoMessage}</span>
                </div>
              ) : (
                <form onSubmit={getUserId}>
                  <div className={styles.inputGroup}>
                    <input
                      className={`${styles.inputField} ${touched.email && !forgotUserForm.email ? 'errorInput' : ''}`}
                      name="email"
                      placeholder="Enter Email"
                      value={forgotUserForm.email}
                      onChange={handleForgotUserChange}
                      onBlur={() => handleBlur('email')}
                    />
                    {touched.email && !forgotUserForm.email && (
                      <div className={styles.errorText}>Please enter valid Email</div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className={`${styles.loginButton} ${(forgotUserForm.email) ? 'bg-[#0b4a87] text-[#fff]' : ''}`}
                    disabled={!forgotUserFormValid}
                  >
                    <LockResetOutlinedIcon className={styles.lockIcon} />
                    SEND USER ID
                  </button>
                </form>
              )}

              <div className={styles.formFooter}>
                <a href="#" className={styles.forgotPassword} onClick={(e) => { e.preventDefault(); goToLogin(); }}>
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
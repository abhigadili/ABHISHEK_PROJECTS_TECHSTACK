import FormConfig from "../interfaces/FormConfig";

// const emailPattern = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$';
const passwordMinLength = 6;

export const loginFormConfig: FormConfig = {
  fields: [
    {
      id: 'txtUsername',
      label: 'User Name',
      type: 'username',
      name: 'username',
      autocomplete: "off",
      required: true,
      //pattern: emailPattern,
      // placeholder: 'Enter your email',
      validate: (value) => {
        if (!value || (value && value.length < 4)) {
          return 'Please enter a valid user name';
        }
        return '';
      }
    },
    {
      id: 'txtPassword',
      label: 'Password',
      type: 'password',
      name: 'password',
      autocomplete: "password",
      required: true,
      minLength: passwordMinLength,
      // placeholder: 'Enter your password',
      validate: (value) => {
        if (value.length < passwordMinLength) {
          return `Password must be at least ${passwordMinLength} characters`;
        }
        return '';
      }
    },
    {
      id: 'txtRememberMe',
      label: 'Remember Me',
      type: 'checkbox',
      name: 'rememberMe',
      autocomplete: "off",
      className: 'form-checkbox-input forgot-password-req'
    },
    {
      id: 'txtCaptchaCode',
      label: 'Captcha',
      type: 'text',
      name: 'captcha',
      autocomplete: "off",
      required: false,
      hideControl: true
    }
  ],
  submitButton: {
    label: 'Sign In',
    loadingLabel: 'Signing In...',
    variant: 'primary'
  }
};

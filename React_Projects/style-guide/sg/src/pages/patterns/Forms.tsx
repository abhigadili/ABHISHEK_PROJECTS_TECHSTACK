import {
  FileText,
  Info,
  Mail,
  MapPin,
  Phone,
  Shield,
  User
} from "lucide-react";
import React, { useEffect, useState } from "react";

import { BestPractices } from "../../components/BestPractices";
import { CodeBlock } from "../../components/CodeBlock";
import { Accordion, Card, CardContent, FormLabel, SectionHeader, Select, Stepper, Switch, TextField, Button } from "../../index";
import { PageHeader } from "../../components/PageHeader";
import { ComponentPageSkeleton } from "../../components/ComponentPageSkeleton";
import { PageNavigation } from "../../components/PageNavigation";

// Validation types
interface ValidationErrors {
  [key: string]: string;
}

interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

const Forms: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  // Single Step Form State
  const [singleStepForm, setSingleStepForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  // Single Step Form Validation
  const [singleStepErrors, setSingleStepErrors] = useState<ValidationErrors>(
    {}
  );
  const [singleStepTouched, setSingleStepTouched] = useState<{
    [key: string]: boolean;
  }>({});

  // Multi-Step Form State
  const [multiStepForm, setMultiStepForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    occupation: "",
    company: "",
    website: "",
    linkedin: "",
    timezone: "",
    language: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    postalCode: "",
    password: "",
    confirmPassword: "",
    securityQuestion: "",
    securityAnswer: "",
    terms: false,
    newsletter: false,
    twoFactor: false,
  });

  // Multi-Step Form Validation
  const [multiStepErrors, setMultiStepErrors] = useState<ValidationErrors>({});
  const [multiStepTouched, setMultiStepTouched] = useState<{
    [key: string]: boolean;
  }>({});

  // Interactive Form State
  const [interactiveForm, setInteractiveForm] = useState({
    password: "",
  });

  const [interactiveTouched, setInteractiveTouched] = useState<{
    [key: string]: boolean;
  }>({});

  // Feedback Form State
  const [feedbackForm, setFeedbackForm] = useState({
    name: "",
    email: "",
    rating: 0,
    category: "",
    message: "",
    sendUpdates: false,
  });

  // Feedback Form Validation
  const [feedbackErrors, setFeedbackErrors] = useState<ValidationErrors>({});
  const [feedbackTouched, setFeedbackTouched] = useState<{
    [key: string]: boolean;
  }>({});

  const [currentStep, setCurrentStep] = useState(0);

  // Validate current step when form data changes
  useEffect(() => {
    if (currentStep === 3) {
      // Only validate step 3 (fourth step) to avoid unnecessary validations
      validateCurrentStep();
    } else {
      // Reset validation state for other steps
    }
  }, [
    multiStepForm.password,
    multiStepForm.confirmPassword,
    multiStepForm.terms,
    currentStep,
  ]);

  // Validation functions
  const validateEmail = (email: string): string | null => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    return null;
  };

  const validatePhone = (phone: string): string | null => {
    // Check if contains any non-digit characters (except + at the beginning)
    if (phone && !/^[\+]?[\d]+$/.test(phone)) {
      return "Phone number can only contain numbers and optionally a + at the beginning";
    }

    return null;
  };


  const validateField = (
    value: any,
    rules: ValidationRules,
    fieldName: string
  ): string | null => {
    if (
      rules.required &&
      (!value || (typeof value === "string" && value.trim() === ""))
    ) {
      return `${fieldName} is required`;
    }

    if (value && typeof value === "string") {
      if (rules.minLength && value.length < rules.minLength) {
        return `${fieldName} must be at least ${rules.minLength} characters`;
      }

      if (rules.maxLength && value.length > rules.maxLength) {
        return `${fieldName} must be no more than ${rules.maxLength} characters`;
      }
    }

    if (rules.custom) {
      return rules.custom(value);
    }

    return null;
  };

  // Validation rules for different forms
  const singleStepValidationRules = {
    name: { required: true, minLength: 2, maxLength: 50 },
    email: { required: true, custom: validateEmail },
    phone: { custom: validatePhone },
    message: { minLength: 10, maxLength: 1000 },
  };

  const multiStepValidationRules = {
    firstName: { minLength: 2, maxLength: 30 },
    lastName: { minLength: 2, maxLength: 30 },
    email: { custom: validateEmail },
    phone: { custom: validatePhone },
    age: {
      custom: (value: string) => {
        if (value) {
          const numAge = parseInt(value);
          if (isNaN(numAge) || numAge < 13 || numAge > 120) {
            return "Age must be between 13 and 120";
          }
        }
        return null;
      },
    },
    website: {
      custom: (value: string) => {
        if (value && !/^https?:\/\/.+/.test(value)) {
          return "Please enter a valid URL starting with http:// or https://";
        }
        return null;
      },
    },
    linkedin: {
      custom: (value: string) => {
        if (value && !/^linkedin\.com\/in\/.+/.test(value)) {
          return "Please enter a valid LinkedIn profile URL";
        }
        return null;
      },
    },
    address: { minLength: 5, maxLength: 100 },
    city: { minLength: 2, maxLength: 50 },
    state: { minLength: 2, maxLength: 50 },
    country: {},
    password: {
      custom: (value: string) => {
        if (value && value.length < 8) {
          return "Password must be at least 8 characters long";
        }
        if (value && !/[a-z]/.test(value)) {
          return "Password must contain at least one lowercase letter";
        }
        if (value && !/[A-Z]/.test(value)) {
          return "Password must contain at least one uppercase letter";
        }
        if (value && !/[0-9]/.test(value)) {
          return "Password must contain at least one number";
        }
        if (value && !/[^A-Za-z0-9]/.test(value)) {
          return "Password must contain at least one special character";
        }
        return null;
      },
    },
    confirmPassword: {},
    terms: {
      custom: (value: boolean) => {
        if (value === false) {
          return "You must agree to the terms and conditions";
        }
        return null;
      },
    },
  };

  const feedbackValidationRules = {
    name: { required: true, minLength: 2, maxLength: 50 },
    email: { required: true, custom: validateEmail },
    rating: {},
    category: {},
    message: { minLength: 10, maxLength: 1000 },
  };

  // Form handlers with validation
  const handleSingleStepChange = (field: string, value: any) => {
    // For phone field, only allow numbers and + at the beginning
    if (field === "phone") {
      // Remove any characters that aren't digits or + at the beginning
      const cleanedValue = value.replace(/[^\d+]/g, "");
      // Ensure only one + at the beginning
      const finalValue = cleanedValue
        .replace(/^\+/, "+")
        .replace(/\+/g, (match: string, index: number) =>
          index === 0 ? "+" : ""
        );
      setSingleStepForm((prev) => ({ ...prev, [field]: finalValue }));
    } else {
      setSingleStepForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleSingleStepBlur = (field: string) => {
    setSingleStepTouched((prev) => ({ ...prev, [field]: true }));

    // Validate field on blur
    const rules =
      singleStepValidationRules[
      field as keyof typeof singleStepValidationRules
      ];
    if (rules) {
      const error = validateField(
        singleStepForm[field as keyof typeof singleStepForm],
        rules,
        field
      );
      setSingleStepErrors((prev) => ({
        ...prev,
        [field]: error || "",
      }));
    }
  };

  const hasCurrentStepErrors = () => {
    // Define which fields have validation for each step
    const stepErrorFields: any = {
      0: ['age'],
      1: ['email', 'website', 'linkedin'],
      2: ['address', 'city', 'state', 'country'],
      3: ['password', 'confirmPassword', 'terms']
    };

    const fieldsToCheck = stepErrorFields[currentStep] || [];

    return fieldsToCheck.some((field: number) =>
      multiStepTouched[field] && !!multiStepErrors[field]
    );
  };

  const handleMultiStepChange = (field: string, value: any) => {
    // For phone field, only allow numbers and + at the beginning
    if (field === "phone") {
      // Remove any characters that aren't digits or + at the beginning
      const cleanedValue = value.replace(/[^\d+]/g, "");
      // Ensure only one + at the beginning
      const finalValue = cleanedValue
        .replace(/^\+/, "+")
        .replace(/\+/g, (match: string, index: number) =>
          index === 0 ? "+" : ""
        );
      setMultiStepForm((prev) => ({ ...prev, [field]: finalValue }));
    } else {
      setMultiStepForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleMultiStepBlur = (field: string) => {
    setMultiStepTouched((prev) => ({ ...prev, [field]: true }));

    // Validate email field on blur
    if (field === "email") {
      const rules = multiStepValidationRules[field as keyof typeof multiStepValidationRules];
      if (rules) {
        const error = validateField(
          multiStepForm[field as keyof typeof multiStepForm],
          rules,
          field
        );
        setMultiStepErrors((prev) => ({
          ...prev,
          [field]: error || "",
        }));
      }
    }
  };

  const handleInteractiveChange = (field: string, value: any) => {
    setInteractiveForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleInteractiveBlur = (field: string) => {
    setInteractiveTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleFeedbackChange = (field: string, value: any) => {
    setFeedbackForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFeedbackBlur = (field: string) => {
    setFeedbackTouched((prev) => ({ ...prev, [field]: true }));

    // Validate field on blur
    const rules =
      feedbackValidationRules[field as keyof typeof feedbackValidationRules];
    if (rules) {
      const error = validateField(
        feedbackForm[field as keyof typeof feedbackForm],
        rules,
        field
      );
      setFeedbackErrors((prev) => ({
        ...prev,
        [field]: error || "",
      }));
    }
  };

  // Password strength calculation
  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, label: "", color: "error" };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
    const colors = ["error", "error", "warning", "success", "success"];

    return {
      strength,
      label: labels[strength - 1] || "Very Weak",
      color: colors[strength - 1] || "error",
    };
  };

  const passwordStrength = getPasswordStrength(interactiveForm.password);

  // Multi-step navigation
  const handleNext = () => {
    // Allow navigation between steps without validation
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleMultiStepSubmit = () => {
    try {
      console.log("Multi-step form submitted:", multiStepForm);
      // Reset form
      setMultiStepForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        age: "",
        gender: "",
        occupation: "",
        company: "",
        website: "",
        linkedin: "",
        timezone: "",
        language: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
        postalCode: "",
        password: "",
        confirmPassword: "",
        securityQuestion: "",
        securityAnswer: "",
        terms: false,
        newsletter: false,
        twoFactor: false,
      });
      setMultiStepErrors({});
      setMultiStepTouched({});
      setCurrentStep(0);
    } catch (error) {
      console.error("Error submitting multi-step form:", error);
    }
  };

  // Clear form functions
  const handleSingleStepClear = () => {
    setSingleStepForm({ name: "", email: "", phone: "", message: "" });
    setSingleStepErrors({});
    setSingleStepTouched({});
  };

  const handleFeedbackClear = () => {
    setFeedbackForm({
      name: "",
      email: "",
      rating: 0,
      category: "",
      message: "",
      sendUpdates: false,
    });
    setFeedbackErrors({});
    setFeedbackTouched({});
  };


  const steps = [
    { title: "Personal Info", icon: <User className="w-5 h-5" /> },
    { title: "Contact", icon: <Mail className="w-5 h-5" /> },
    { title: "Address", icon: <MapPin className="w-5 h-5" /> },
    { title: "Security", icon: <Shield className="w-5 h-5" /> },
  ];

  const validateCurrentStep = (): boolean => {
    // Since there are no required fields, always return true
    return true;
  };

  const handleSingleStepSubmit = () => {
    // Mark all fields as touched
    const allFields = Object.keys(singleStepForm);
    setSingleStepTouched((prev) => {
      const touched = { ...prev };
      allFields.forEach((field) => (touched[field] = true));
      return touched;
    });

    // Validate all fields
    const validationErrors: ValidationErrors = {};
    allFields.forEach((field) => {
      const rules =
        singleStepValidationRules[
        field as keyof typeof singleStepValidationRules
        ];
      if (rules) {
        const error = validateField(
          singleStepForm[field as keyof typeof singleStepForm],
          rules,
          field
        );
        if (error) validationErrors[field] = error;
      }
    });

    setSingleStepErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      console.log("Single step form submitted:", singleStepForm);
      // Reset form after successful submission
      setSingleStepForm({ name: "", email: "", phone: "", message: "" });
      setSingleStepErrors({});
      setSingleStepTouched({});
    }
  };

  const handleFeedbackSubmit = () => {
    // Mark all fields as touched
    const allFields = Object.keys(feedbackForm);
    setFeedbackTouched((prev) => {
      const touched = { ...prev };
      allFields.forEach((field) => (touched[field] = true));
      return touched;
    });

    // Validate all fields
    const validationErrors: ValidationErrors = {};
    allFields.forEach((field) => {
      const rules =
        feedbackValidationRules[field as keyof typeof feedbackValidationRules];
      if (rules) {
        const error = validateField(
          feedbackForm[field as keyof typeof feedbackForm],
          rules,
          field
        );
        if (error) validationErrors[field] = error;
      }
    });

    setFeedbackErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setFeedbackForm({ name: '', email: '', rating: 0, category: '', message: '', sendUpdates: false });
      setFeedbackErrors({});
      setFeedbackTouched({});
    }
  };

  if (isLoading) {
    return <ComponentPageSkeleton />;
  }

  return (
    <div className="p-6 mx-auto space-y-12 max-w-7xl">
      {/* Header */}
      <PageHeader
        title="Forms"
        description="Interactive form patterns with intuitive UX and comprehensive examples."
        icon={<FileText className="w-8 h-8" />}
      />

      <div className="space-y-12">
        {/* Single Step Forms */}
        <section id="single-step" className="mb-12">
          <SectionHeader title="Single Step Forms" />

          {/* Contact Form Example */}
          <div className="flex justify-center mb-6">
            <Card className="w-full">
              <CardContent className="p-6">
                <SectionHeader
                  title="Contact Form"
                  description="Simple contact form with all fields visible at once. Perfect for short forms with immediate feedback."
                />
                <div className="flex justify-center">
                  <div className="grid grid-cols-1 gap-4 max-w-[300px] w-full">
                    <div className="space-y-4">
                      <TextField
                        id="name"
                        label="Full Name"
                        placeholder="Enter your full name"
                        value={singleStepForm.name}
                        onChange={(e) =>
                          handleSingleStepChange("name", e.target.value)
                        }
                        onBlur={() => handleSingleStepBlur("name")}
                        error={singleStepTouched.name && !!singleStepErrors.name}
                        helperText={
                          (singleStepTouched.name && singleStepErrors.name) ||
                          undefined
                        }
                        prefix={<User className="w-4 h-4" />}
                        errorMessage="Please enter your full name"
                        size="small"
                        required
                      />
                      <TextField
                        id="email"
                        label="Email Address"
                        type="email"
                        placeholder="your.email@example.com"
                        value={singleStepForm.email}
                        onChange={(e) =>
                          handleSingleStepChange("email", e.target.value)
                        }
                        onBlur={() => handleSingleStepBlur("email")}
                        error={singleStepTouched.email && !!singleStepErrors.email}
                        helperText={
                          (singleStepTouched.email && singleStepErrors.email) ||
                          undefined
                        }
                        errorMessage="Please enter a valid email address"
                        prefix={<Mail className="w-4 h-4" />}
                        size="small"
                        required
                      />
                    </div>
                    <div className="space-y-4">
                      <div>
                        <TextField
                          id="phone"
                          label="Phone Number"
                          type="tel"
                          placeholder="Enter phone number"
                          value={singleStepForm.phone}
                          onChange={(e) =>
                            handleSingleStepChange("phone", e.target.value)
                          }
                          onBlur={() => handleSingleStepBlur("phone")}
                          error={
                            singleStepTouched.phone && !!singleStepErrors.phone
                          }
                          helperText={
                            (singleStepTouched.phone && singleStepErrors.phone) ||
                            undefined
                          }
                          prefix={<Phone className="w-4 h-4" />}
                          size="small"
                        />
                      </div>
                      <div >
                        <FormLabel
                          htmlFor="message"
                          className="text-[--md-sys-color-on-surface]"
                        >
                          Message
                        </FormLabel>
                        <textarea
                          id="message"
                          rows={3}
                          placeholder="Enter your message here..."
                          value={singleStepForm.message}
                          onChange={(e) =>
                            handleSingleStepChange("message", e.target.value)
                          }
                          className="bg-[--md-sys-color-surface-container-lowest] w-full rounded border border-[--md-sys-color-outline-variant] px-3 py-2 text-body-small text-[--md-sys-color-on-surface] focus:outline-none focus:ring-1 focus:ring-[--md-sys-color-primary] resize-y"
                        />
                      </div>
                    </div>
                    <div className="mt-4 flex gap-3 justify-end w-full">
                      <Button
                        variant="outlined"
                        size="medium"
                        onClick={handleSingleStepClear}
                      >
                        Clear Form
                      </Button>
                      <Button
                        variant="filled"
                        size="medium"
                        onClick={handleSingleStepSubmit}
                      >
                        Send Message
                      </Button>
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Contact Form Code Snippet */}
          <div className="mb-12">
            <Accordion
              title="Show Contact Form Code"
              variant="code"
              defaultExpanded={false}
            >
              <div className="space-y-4">
                <div>
                  <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import React, { useState } from 'react';
import { TextField, Button, Card, CardContent, FormLabel } from '@lm-org/rds';
import { User, Mail, Phone } from 'lucide-react';`}
                  />
                </div>

                <div>
                  <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`interface ValidationErrors {
  [key: string]: string;
}
interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}
const [singleStepErrors, setSingleStepErrors] = useState<ValidationErrors>({});
const [singleStepTouched, setSingleStepTouched] = useState<{
  [key: string]: boolean;
}>({});
const [singleStepForm, setSingleStepForm] = useState({
  name: "",
  email: "",
  phone: "",
  message: "",
});

const validateEmail = (email: string): string | null => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email && !emailRegex.test(email)) {
    return "Please enter a valid email address";
  }
  return null;
};

const validatePhone = (phone: string): string | null => {
  // Check if contains any non-digit characters (except + at the beginning)
  if (phone && !/^[+]?[0-9]+$/.test(phone)) {
    return "Phone number can only contain numbers and optionally a + at the beginning";
  }
  return null;
};

const singleStepValidationRules = {
  name: { required: true, minLength: 2, maxLength: 50 },
  email: { required: true, custom: validateEmail },
  phone: { custom: validatePhone },
  message: { minLength: 10, maxLength: 1000 },
};

const validateField = (
  value: any,
  rules: ValidationRules,
  fieldName: string
): string | null => {
  if (
    rules.required &&
    (!value || (typeof value === "string" && value.trim() === ""))
  ) {
    return \`\${fieldName} is required\`;
  }
  if (value && typeof value === "string") {
    if (rules.minLength && value.length < rules.minLength) {
      return \`\${fieldName} must be at least \${rules.minLength} characters\`;
    }
    if (rules.maxLength && value.length > rules.maxLength) {
      return \`\${fieldName} must be no more than \${rules.maxLength} characters\`;
    }
  }
  if (rules.custom) {
    return rules.custom(value);
  }
  return null;
};


const handleSingleStepChange = (field: string, value: any) => {
  // For phone field, only allow numbers and + at the beginning
  if (field === "phone") {
    // Remove any characters that aren't digits or + at the beginning
    const cleanedValue = value.replace(/[^0-9+]/g, "");
    // Ensure only one + at the beginning
    const finalValue = cleanedValue
      .replace(/^\\+/, "+")
      .replace(/\\+/g, (match: string, index: number) =>
        index === 0 ? "+" : ""
      );
    setSingleStepForm((prev) => ({ ...prev, [field]: finalValue }));
  } else {
    setSingleStepForm((prev) => ({ ...prev, [field]: value }));
  }
};

const handleSingleStepBlur = (field: string) => {
  setSingleStepTouched((prev) => ({ ...prev, [field]: true }));
  // Validate field on blur
  const rules =
    singleStepValidationRules[
      field as keyof typeof singleStepValidationRules
    ];
  if (rules) {
    const error = validateField(
      singleStepForm[field as keyof typeof singleStepForm],
      rules,
      field
    );
    setSingleStepErrors((prev) => ({
      ...prev,
      [field]: error || "",
    }));
  }
};

const handleSingleStepClear = () => {
  setSingleStepForm({ name: "", email: "", phone: "", message: "" });
  setSingleStepErrors({});
  setSingleStepTouched({});
};

const handleSingleStepSubmit = () => {
  // Mark all fields as touched
  const allFields = Object.keys(singleStepForm);
  setSingleStepTouched((prev) => {
    const touched = { ...prev };
    allFields.forEach((field) => (touched[field] = true));
    return touched;
  });
  // Validate all fields
  const validationErrors: ValidationErrors = {};
  allFields.forEach((field) => {
    const rules =
      singleStepValidationRules[
        field as keyof typeof singleStepValidationRules
      ];
    if (rules) {
      const error = validateField(
        singleStepForm[field as keyof typeof singleStepForm],
        rules,
        field
      );
      if (error) validationErrors[field] = error;
    }
  });
  setSingleStepErrors(validationErrors);
  if (Object.keys(validationErrors).length === 0) {
    setSingleStepForm({ name: "", email: "", phone: "", message: "" });
    setSingleStepErrors({});
    setSingleStepTouched({});
  }
};`}
                  />
                </div>

                <div>
                  <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this JSX code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags. Make sure you have copied all the previous code sections (imports and implementation) first:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex justify-center">
  <div className="w-full max-w-[1024px] p-6">
    <Card className="w-full">
      <CardContent className="p-6">
        <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-4">
          Contact Form
        </h3>
        <p className="text-[--md-sys-color-on-surface-variant] mb-6">
          Simple contact form with all fields visible at once. Perfect for
          short forms with immediate feedback.
        </p>
        <div className="flex justify-center">
          <div className="grid grid-cols-1 gap-4 max-w-[300px] w-full">
            <div className="space-y-4">
              <TextField
                id="name"
                label="Full Name"
                placeholder="Enter your full name"
                value={singleStepForm.name}
                onChange={(e) =>
                  handleSingleStepChange("name", e.target.value)
                }
                onBlur={() => handleSingleStepBlur("name")}
                error={singleStepTouched.name && !!singleStepErrors.name}
                helperText={
                  (singleStepTouched.name && singleStepErrors.name) ||
                  undefined
                }
                prefix={<User className="w-4 h-4" />}
                errorMessage="Please enter your full name"
                size="small"
                required
              />
              <TextField
                id="email"
                label="Email Address"
                type="email"
                placeholder="your.email@example.com"
                value={singleStepForm.email}
                onChange={(e) =>
                  handleSingleStepChange("email", e.target.value)
                }
                onBlur={() => handleSingleStepBlur("email")}
                error={singleStepTouched.email && !!singleStepErrors.email}
                helperText={
                  (singleStepTouched.email && singleStepErrors.email) ||
                  undefined
                }
                errorMessage="Please enter a valid email address"
                prefix={<Mail className="w-4 h-4" />}
                size="small"
                required
              />
            </div>
            <div className="space-y-4">
              <div>
                <TextField
                  id="phone"
                  label="Phone Number"
                  type="tel"
                  placeholder="Enter phone number"
                  value={singleStepForm.phone}
                  onChange={(e) =>
                    handleSingleStepChange("phone", e.target.value)
                  }
                  onBlur={() => handleSingleStepBlur("phone")}
                  error={
                    singleStepTouched.phone && !!singleStepErrors.phone
                  }
                  helperText={
                    (singleStepTouched.phone && singleStepErrors.phone) ||
                    undefined
                  }
                  prefix={<Phone className="w-4 h-4" />}
                  size="small"
                />
              </div>
              <div >
                <FormLabel
                  htmlFor="message"
                  className="text-[--md-sys-color-on-surface]"
                >
                  Message
                </FormLabel>
                <textarea
                  id="message"
                  rows={3}
                  placeholder="Enter your message here..."
                  value={singleStepForm.message}
                  onChange={(e) =>
                    handleSingleStepChange("message", e.target.value)
                  }
                  className="bg-[--md-sys-color-surface-container-lowest] w-full rounded border border-[--md-sys-color-outline-variant] px-3 py-2 text-body-small text-[--md-sys-color-on-surface] focus:outline-none focus:ring-1 focus:ring-[--md-sys-color-primary] resize-y"
                />
              </div>
            </div>
            <div className="mt-4 flex gap-3 justify-end w-full">
              <Button
                variant="outlined"
                size="medium"
                onClick={handleSingleStepClear}
              >
                Clear Form
              </Button>
              <Button
                variant="filled"
                size="medium"
                onClick={handleSingleStepSubmit}
              >
                Send Message
              </Button>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  </div>
      </div>`}
                  />
                </div>
              </div>
            </Accordion>
          </div>

          {/* Feedback Form Example */}
          <Card className="w-full">
            <CardContent className="p-6">
              <SectionHeader
                title="Feedback Form"
                description="User feedback collection with rating and detailed comments."
              />

              <div className="space-y-4 max-w-[600px] mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextField
                    id="feedback-name"
                    label="Your Name"
                    placeholder="Enter your full name"
                    value={feedbackForm.name}
                    onChange={(e) =>
                      handleFeedbackChange("name", e.target.value)
                    }
                    onBlur={() => handleFeedbackBlur("name")}
                    error={feedbackTouched.name && !!feedbackErrors.name}
                    helperText={
                      (feedbackTouched.name && feedbackErrors.name) || undefined
                    }
                    errorMessage="Please enter your full name"
                    size="small"
                    required
                  />
                  <TextField
                    id="feedback-email"
                    label="Email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={feedbackForm.email}
                    onChange={(e) =>
                      handleFeedbackChange("email", e.target.value)
                    }
                    onBlur={() => handleFeedbackBlur("email")}
                    error={feedbackTouched.email && !!feedbackErrors.email}
                    helperText={
                      (feedbackTouched.email && feedbackErrors.email) ||
                      undefined
                    }
                    size="small"
                    errorMessage="Please enter a valid email address"
                    required
                  />
                </div>

                <div>
                  <label className="block text-body-small font-medium text-[--md-sys-color-on-surface] mb-2">
                    How would you rate your experience?
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <Button
                        key={rating}
                        variant={
                          feedbackForm.rating === rating ? "filled" : "outlined"
                        }
                        className="min-w-[32px] h-8 px-2"
                        onClick={() => handleFeedbackChange("rating", rating)}
                      >
                        {rating}
                      </Button>
                    ))}
                  </div>
                  {feedbackTouched.rating && feedbackErrors.rating && (
                    <div className="text-body-small text-[var(--md-sys-color-error)] mt-1">
                      {feedbackErrors.rating}
                    </div>
                  )}
                </div>

                <Select
                  id="feedback-category"
                  label="Category"
                  value={feedbackForm.category}
                  onChange={(value) => handleFeedbackChange("category", value)}
                  options={[
                    { value: "general", label: "General Feedback" },
                    { value: "bug", label: "Bug Report" },
                    { value: "feature", label: "Feature Request" },
                    { value: "other", label: "Other" },
                  ]}
                />
                {feedbackTouched.category && feedbackErrors.category && (
                  <div className="text-body-small text-[--md-sys-color-error] mt-1">
                    {feedbackErrors.category}
                  </div>
                )}

                <div>
                  <FormLabel htmlFor="feedback-message">
                    Your Feedback
                  </FormLabel>
                  <textarea
                    id="feedback-message"
                    rows={3}
                    placeholder="Please share your thoughts..."
                    value={feedbackForm.message}
                    onChange={(e) =>
                      handleFeedbackChange("message", e.target.value)
                    }
                    className="bg-[--md-sys-color-surface-container-lowest] w-full rounded border border-[--md-sys-color-outline-variant] px-3 py-2 text-body-small text-[--md-sys-color-on-surface] focus:outline-none focus:ring-1 focus:ring-[--md-sys-color-primary] resize-y"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <Switch
                    label="Send me updates about this feedback"
                    checked={feedbackForm.sendUpdates}
                    onChange={(checked) =>
                      handleFeedbackChange("sendUpdates", checked)
                    }
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3 justify-end max-w-[600px] mx-auto">
                <Button
                  variant="outlined"
                  size="medium"
                  onClick={handleFeedbackClear}
                >
                  Clear Form
                </Button>
                <Button
                  variant="filled"
                  size="medium"
                  onClick={handleFeedbackSubmit}
                >
                  Submit Feedback
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Feedback Form Code Snippet */}
          <div className="mt-6">
            <Accordion
              title="Show Feedback Form Code"
              variant="code"
              defaultExpanded={false}
            >
              <div className="space-y-4">
                <div>
                  <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add these imports at the top of your <code>App.tsx</code>{" "}
                    page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`import React, { useState } from 'react';
import { TextField, Button, Card, CardContent, Switch, Select, FormLabel } from '@lm-org/rds';`}
                  />
                </div>

                <div>
                  <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code above the &apos;return&apos; statement in{" "}
                    <code>App.tsx</code> page:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`{/* Validation types */}
interface ValidationErrors {
  [key: string]: string;
}

const [feedbackForm, setFeedbackForm] = useState({
  name: '',
  email: '',
  rating: 0,
  category: '',
  message: '',
  sendUpdates: false
});

const [feedbackErrors, setFeedbackErrors] = useState<ValidationErrors>({});
const [feedbackTouched, setFeedbackTouched] = useState<{[key: string]: boolean}>({});

{/* Validation functions */}
const validateEmail = (email: string): string | null => {
  const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  if (email && !emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
};

const validateField = (value: any, rules: any, fieldName: string): string | null => {
  if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
    return \`\${fieldName} is required\`;
  }
  if (value && typeof value === 'string') {
    if (rules.minLength && value.length < rules.minLength) {
      return \`\${fieldName} must be at least \${rules.minLength} characters\`;
    }
    if (rules.maxLength && value.length > rules.maxLength) {
      return \`\${fieldName} must be no more than \${rules.maxLength} characters\`;
    }
  }
  if (rules.custom) {
    return rules.custom(value);
  }
  return null;
};

{/* Validation rules */}
const feedbackValidationRules = {
  name: { required: true, minLength: 2, maxLength: 50 },
  email: { required: true, custom: validateEmail },
  rating: {},
  category: {},
  message: { minLength: 10, maxLength: 1000 },
};

const handleFeedbackChange = (field: string, value: any) => {
  setFeedbackForm(prev => ({ ...prev, [field]: value }));
  // Validate field
  const rules = feedbackValidationRules[field as keyof typeof feedbackValidationRules];
  if (rules) {
    const error = validateField(value, rules, field);
    setFeedbackErrors(prev => ({
      ...prev,
      [field]: error || ''
    }));
  }
};

const handleFeedbackBlur = (field: string) => {
  setFeedbackTouched(prev => ({ ...prev, [field]: true }));
};

const handleFeedbackClear = () => {
  setFeedbackForm({ 
    name: '', 
    email: '', 
    rating: 0, 
    category: '', 
    message: '', 
    sendUpdates: false 
  });
  setFeedbackErrors({});
  setFeedbackTouched({});
};

const handleFeedbackSubmit = () => {
  // Mark all fields as touched
  const allFields = Object.keys(feedbackForm);
  setFeedbackTouched(prev => {
    const touched = { ...prev };
    allFields.forEach(field => touched[field] = true);
    return touched;
  });
  
  // Validate all fields
  const validationErrors: ValidationErrors = {};
  allFields.forEach(field => {
    const rules = feedbackValidationRules[field as keyof typeof feedbackValidationRules];
    if (rules) {
      const error = validateField(feedbackForm[field as keyof typeof feedbackForm], rules, field);
      if (error) validationErrors[field] = error;
    }
  });
  
  setFeedbackErrors(validationErrors);
  if (Object.keys(validationErrors).length === 0) {
    // Reset form after successful submission
    setFeedbackForm({ 
      name: '', 
      email: '', 
      rating: 0, 
      category: '', 
      message: '', 
      sendUpdates: false 
    });
    setFeedbackErrors({});
    setFeedbackTouched({});
  }
};`}
                  />`
                </div>

                <div>
                  <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                    Add this code inside your page, between the{" "}
                    <code>&lt;ThemeProvider&gt;</code> tags:
                  </div>
                  <CodeBlock
                    language="tsx"
                    code={`<div className="flex justify-center p-6">
  <Card className="w-full max-w-[1024px]">
    <CardContent className="p-6">
      <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-4">
        Feedback Form
      </h3>
      <p className="text-[--md-sys-color-on-surface-variant] mb-6">
        User feedback collection with rating and detailed comments.
      </p>

      <div className="space-y-4 max-w-[600px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField
            id="name"
            label="Your Name"
            placeholder="Enter your full name"
            value={feedbackForm.name}
            onChange={(e) =>
              handleFeedbackChange("name", e.target.value)
            }
            onBlur={() => handleFeedbackBlur("name")}
            error={feedbackTouched.name && !!feedbackErrors.name}
            helperText={
              (feedbackTouched.name && feedbackErrors.name) || undefined
            }
            errorMessage="Please enter your full name"
            size="small"
            required
          />
          <TextField
            id="feedback-email"
            label="Email"
            type="email"
            placeholder="your.email@example.com"
            value={feedbackForm.email}
            onChange={(e) =>
              handleFeedbackChange("email", e.target.value)
            }
            onBlur={() => handleFeedbackBlur("email")}
            error={feedbackTouched.email && !!feedbackErrors.email}
            helperText={
              (feedbackTouched.email && feedbackErrors.email) ||
              undefined
            }
            size="small"
            errorMessage="Please enter a valid email address"
            required
          />
        </div>

        <div>
          <label className="block text-body-small font-medium text-[--md-sys-color-on-surface] mb-2">
            How would you rate your experience?
          </label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((rating) => (
              <Button
                key={rating}
                variant={
                  feedbackForm.rating === rating ? "filled" : "outlined"
                }
                className="min-w-[32px] h-8 px-2"
                onClick={() => handleFeedbackChange("rating", rating)}
              >
                {rating}
              </Button>
            ))}
          </div>
          {feedbackTouched.rating && feedbackErrors.rating && (
            <div className="text-body-small text-[var(--md-sys-color-error)] mt-1">
              {feedbackErrors.rating}
            </div>
          )}
        </div>

        <Select
          id="feedback-category"
          label="Category"
          value={feedbackForm.category}
          onChange={(value) => handleFeedbackChange("category", value)}
          options={[
            { value: "general", label: "General Feedback" },
            { value: "bug", label: "Bug Report" },
            { value: "feature", label: "Feature Request" },
            { value: "other", label: "Other" },
          ]}
        />
        {feedbackTouched.category && feedbackErrors.category && (
          <div className="text-body-small text-[--md-sys-color-error] mt-1">
            {feedbackErrors.category}
          </div>
        )}

        <div>
          <FormLabel htmlFor="feedback-message">
            Your Feedback
          </FormLabel>
          <textarea
            id="feedback-message"
            rows={3}
            placeholder="Please share your thoughts..."
            value={feedbackForm.message}
            onChange={(e) =>
              handleFeedbackChange("message", e.target.value)
            }
            className="bg-[--md-sys-color-surface-container-lowest] w-full rounded border border-[--md-sys-color-outline-variant] px-3 py-2 text-body-small text-[--md-sys-color-on-surface] focus:outline-none focus:ring-1 focus:ring-[--md-sys-color-primary] resize-y"
          />
        </div>

        <div className="flex items-center gap-3">
          <Switch
            label="Send me updates about this feedback"
            checked={feedbackForm.sendUpdates}
            onChange={(checked) =>
              handleFeedbackChange("sendUpdates", checked)
            }
          />
        </div>
      </div>

      <div className="mt-6 flex gap-3 justify-end max-w-[600px] mx-auto">
        <Button
          variant="outlined"
          size="medium"
          onClick={handleFeedbackClear}
        >
          Clear Form
        </Button>
        <Button
          variant="filled"
          size="medium"
          onClick={handleFeedbackSubmit}
        >
          Submit Feedback
        </Button>
      </div>
    </CardContent>
  </Card>
</div>`}
                  />
                </div>
              </div>
            </Accordion>
          </div>
        </section>

        {/* Multi-Step Forms */}
        <section id="multi-step" className="mb-12">
          <SectionHeader title="Multi-Step Forms" />
          <div className="w-full">
            <Card className="w-full">
              <CardContent className="p-6">
                <SectionHeader
                  title="User Registration"
                  description="Multi-step registration form with progress tracking."
                />

                <Stepper
                  steps={steps}
                  activeStep={currentStep}
                  orientation="horizontal"
                />

                <div className="min-h-[300px] mt-8">
                  {currentStep === 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextField
                          id="multi-firstName"
                          label="First Name"
                          placeholder="Enter your first name"
                          size="small"
                        />
                        <TextField
                          id="multdcsdi-lastName"
                          label="Last Name"
                          placeholder="Enter your last name"
                          size="small"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextField
                          id="multi-age"
                          label="Age"
                          type="number"
                          placeholder="Enter your age"
                          value={multiStepForm.age || ""}
                          onChange={(e) =>
                            handleMultiStepChange("age", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("age")}
                          error={multiStepTouched.age && !!multiStepErrors.age}
                          helperText={
                            (multiStepTouched.age && multiStepErrors.age) ||
                            undefined
                          }
                          size="small"
                          inputProps={{ min: 13, max: 120 }}
                          errorMessage="Age must be above 13"
                        />
                        <Select
                          id="multi-gender"
                          label="Gender"
                          value={multiStepForm.gender}
                          onChange={(value) =>
                            handleMultiStepChange("gender", value)
                          }
                          size="small"
                          options={[
                            { value: "male", label: "Male" },
                            { value: "female", label: "Female" },
                            { value: "other", label: "Other" },
                          ]}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextField
                          id="multi-occupation"
                          label="Occupation"
                          placeholder="e.g., Software Engineer"
                          value={multiStepForm.occupation || ""}
                          onChange={(e) =>
                            handleMultiStepChange("occupation", e.target.value)
                          }
                          size="small"
                        />
                        <TextField
                          id="multi-company"
                          label="Company"
                          placeholder="e.g., Tech Corp"
                          value={multiStepForm.company || ""}
                          onChange={(e) =>
                            handleMultiStepChange("company", e.target.value)
                          }
                          size="small"
                        />
                      </div>
                    </div>
                  )}

                  {currentStep === 1 && (
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextField
                          id="multi-email"
                          label="Email Address"
                          type="email"
                          placeholder="user@example.com"
                          value={multiStepForm.email}
                          onChange={(e) =>
                            handleMultiStepChange("email", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("email")}
                          error={
                            multiStepTouched.email && !!multiStepErrors.email
                          }
                          helperText={
                            (multiStepTouched.email && multiStepErrors.email) ||
                            undefined
                          }
                          errorMessage="Please enter a valid email address"
                          size="small"
                        />
                        <TextField
                          id="multi-phone"
                          label="Phone Number"
                          type="tel"
                          placeholder="Enter phone number"
                          value={multiStepForm.phone}
                          onChange={(e) =>
                            handleMultiStepChange("phone", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("phone")}
                          size="small"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextField
                          id="multi-website"
                          label="Website"
                          type="url"
                          placeholder="https://yourwebsite.com"
                          value={multiStepForm.website || ""}
                          onChange={(e) =>
                            handleMultiStepChange("website", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("website")}
                          error={
                            multiStepTouched.website &&
                            !!multiStepErrors.website
                          }
                          helperText={
                            (multiStepTouched.website &&
                              multiStepErrors.website) ||
                            undefined
                          }
                          size="small"
                        />
                        <TextField
                          id="multi-linkedin"
                          label="LinkedIn"
                          placeholder="linkedin.com/in/username"
                          value={multiStepForm.linkedin || ""}
                          onChange={(e) =>
                            handleMultiStepChange("linkedin", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("linkedin")}
                          error={
                            multiStepTouched.linkedin &&
                            !!multiStepErrors.linkedin
                          }
                          helperText={
                            (multiStepTouched.linkedin &&
                              multiStepErrors.linkedin) ||
                            undefined
                          }
                          size="small"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select
                          id="multi-timezone"
                          label="Timezone"
                          value={multiStepForm.timezone || ""}
                          onChange={(value) =>
                            handleMultiStepChange("timezone", value)
                          }
                          size="small"
                          options={[
                            { value: "utc-8", label: "Pacific Time (UTC-8)" },
                            { value: "utc-5", label: "Eastern Time (UTC-5)" },
                            { value: "utc+0", label: "UTC (UTC+0)" },
                            {
                              value: "utc+1",
                              label: "Central European Time (UTC+1)",
                            },
                            {
                              value: "utc+5:30",
                              label: "Indian Standard Time (UTC+5:30)",
                            },
                          ]}
                        />
                        <Select
                          id="multi-language"
                          label="Preferred Language"
                          value={multiStepForm.language || ""}
                          onChange={(value) =>
                            handleMultiStepChange("language", value)
                          }
                          size="small"
                          options={[
                            { value: "en", label: "English" },
                            { value: "es", label: "Spanish" },
                            { value: "fr", label: "French" },
                            { value: "de", label: "German" },
                            { value: "zh", label: "Chinese" },
                          ]}
                        />
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextField
                          id="multi-address"
                          label="Street Address"
                          placeholder="123 Main St"
                          value={multiStepForm.address}
                          onChange={(e) =>
                            handleMultiStepChange("address", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("address")}
                          error={
                            multiStepTouched.address &&
                            !!multiStepErrors.address
                          }
                          helperText={
                            (multiStepTouched.address &&
                              multiStepErrors.address) ||
                            undefined
                          }
                          size="small"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TextField
                          id="multi-city"
                          label="City"
                          placeholder="New York"
                          value={multiStepForm.city}
                          onChange={(e) =>
                            handleMultiStepChange("city", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("city")}
                          error={
                            multiStepTouched.city && !!multiStepErrors.city
                          }
                          helperText={
                            (multiStepTouched.city && multiStepErrors.city) ||
                            undefined
                          }
                          size="small"
                        />
                        <TextField
                          id="multi-state"
                          label="State/Province"
                          placeholder="NY"
                          value={multiStepForm.state}
                          onChange={(e) =>
                            handleMultiStepChange("state", e.target.value)
                          }
                          onBlur={() => handleMultiStepBlur("state")}
                          error={
                            multiStepTouched.state && !!multiStepErrors.state
                          }
                          helperText={
                            (multiStepTouched.state && multiStepErrors.state) ||
                            undefined
                          }
                          size="small"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select
                          id="multi-country"
                          label="Country"
                          value={multiStepForm.country}
                          onChange={(value) => {
                            handleMultiStepChange("country", value);
                            handleMultiStepBlur("country");
                          }}
                          error={
                            multiStepTouched.country &&
                              !!multiStepErrors.country
                              ? multiStepErrors.country
                              : undefined
                          }
                          helperText={
                            (multiStepTouched.country &&
                              multiStepErrors.country) ||
                            undefined
                          }
                          size="small"
                          options={[
                            { value: "us", label: "United States" },
                            { value: "ca", label: "Canada" },
                            { value: "uk", label: "United Kingdom" },
                            { value: "au", label: "Australia" },
                            { value: "in", label: "India" },
                            { value: "de", label: "Germany" },
                            { value: "fr", label: "France" },
                          ]}
                        />
                        <TextField
                          id="multi-postalCode"
                          label="Postal Code"
                          placeholder="Enter postal code"
                          value={multiStepForm.postalCode || ""}
                          onChange={(e) =>
                            handleMultiStepChange("postalCode", e.target.value)
                          }
                          size="small"
                        />
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <TextField
                            id="multi-password"
                            label="Password"
                            type="password"
                            placeholder="Enter strong password"
                            value={multiStepForm.password}
                            onChange={(e) =>
                              handleMultiStepChange("password", e.target.value)
                            }
                            onBlur={() => handleMultiStepBlur("password")}
                            error={
                              multiStepTouched.password &&
                              !!multiStepErrors.password
                            }
                            helperText={
                              (multiStepTouched.password &&
                                multiStepErrors.password) ||
                              undefined
                            }
                            size="small"
                          />
                        </div>
                        <TextField
                          id="multi-confirmPassword"
                          label="Confirm Password"
                          type="password"
                          placeholder="Confirm your password"
                          value={multiStepForm.confirmPassword}
                          onChange={(e) =>
                            handleMultiStepChange(
                              "confirmPassword",
                              e.target.value
                            )
                          }
                          onBlur={() => handleMultiStepBlur("confirmPassword")}
                          error={
                            multiStepTouched.confirmPassword &&
                            !!multiStepErrors.confirmPassword
                          }
                          helperText={
                            (multiStepTouched.confirmPassword &&
                              multiStepErrors.confirmPassword) ||
                            undefined
                          }
                          size="small"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select
                          id="multi-securityQuestion"
                          label="Security Question"
                          value={multiStepForm.securityQuestion || ""}
                          onChange={(value) =>
                            handleMultiStepChange("securityQuestion", value)
                          }
                          size="small"
                          options={[
                            {
                              value: "pet",
                              label: "What was your first pet's name?",
                            },
                            {
                              value: "city",
                              label: "In which city were you born?",
                            },
                            {
                              value: "school",
                              label: "What was your first school name?",
                            },
                            {
                              value: "car",
                              label: "What was your first car model?",
                            },
                          ]}
                        />
                        <TextField
                          id="multi-securityAnswer"
                          label="Security Answer"
                          placeholder="Enter your answer"
                          value={multiStepForm.securityAnswer || ""}
                          onChange={(e) =>
                            handleMultiStepChange(
                              "securityAnswer",
                              e.target.value
                            )
                          }
                          size="small"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div>
                            <Switch
                              label="I agree to the terms and conditions"
                              checked={multiStepForm.terms}
                              onChange={(checked) =>
                                handleMultiStepChange("terms", checked)
                              }
                            />
                            {multiStepTouched.terms &&
                              multiStepErrors.terms && (
                                <div className="text-body-small text-[--md-sys-color-error] mt-1">
                                  {multiStepErrors.terms}
                                </div>
                              )}
                          </div>
                          <Switch
                            label="Subscribe to newsletter"
                            checked={multiStepForm.newsletter}
                            onChange={(checked) =>
                              handleMultiStepChange("newsletter", checked)
                            }
                          />
                          <Switch
                            label="Enable two-factor authentication"
                            checked={multiStepForm.twoFactor || false}
                            onChange={(checked) =>
                              handleMultiStepChange("twoFactor", checked)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex justify-between">
                  <Button
                    variant="outlined"
                    size="medium"
                    onClick={handleBack}
                    disabled={currentStep === 0}
                  >
                    Back
                  </Button>

                  <Button
                    variant="filled"
                    size="medium"
                    onClick={
                      currentStep === 3 ? handleMultiStepSubmit : handleNext
                    }
                    disabled={hasCurrentStepErrors()} // Only disable Next if there are errors
                  >
                    {currentStep === 3 ? "Create Account" : "Next"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Multi-Step Form Code Snippet */}
        <div className="mb-12">
          <Accordion
            title="Show Multi-Step Form Code"
            variant="code"
            defaultExpanded={false}
          >
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add these imports at the top of your <code>App.tsx</code>{" "}
                  page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`import React, { useState } from 'react';
import { TextField, Button, Card, CardContent, Select, Stepper, Switch } from '@lm-org/rds';
import { User, Mail, MapPin, Shield } from 'lucide-react';`}
                />
              </div>

              <div>
                <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code above the &apos;return&apos; statement in{" "}
                  <code>App.tsx</code> page:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`  // Validation types
  interface ValidationErrors {
    [key: string]: string;
  }

  interface ValidationRules {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: any) => string | null;
  }
  const [currentStep, setCurrentStep] = useState(0);
  const [multiStepTouched, setMultiStepTouched] = useState<{
    [key: string]: boolean;
  }>({});
  const [multiStepErrors, setMultiStepErrors] = useState<ValidationErrors>({});

  const steps = [
    { title: "Personal Info", icon: <User className="w-5 h-5" /> },
    { title: "Contact", icon: <Mail className="w-5 h-5" /> },
    { title: "Address", icon: <MapPin className="w-5 h-5" /> },
    { title: "Security", icon: <Shield className="w-5 h-5" /> },
  ];

  // Multi-Step Form State
  const [multiStepForm, setMultiStepForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    occupation: "",
    company: "",
    website: "",
    linkedin: "",
    timezone: "",
    language: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    postalCode: "",
    password: "",
    confirmPassword: "",
    securityQuestion: "",
    securityAnswer: "",
    terms: false,
    newsletter: false,
    twoFactor: false,
  });

  // Validation functions
  const validateEmail = (email: string): string | null => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    return null;
  };

  const validatePhone = (phone: string): string | null => {
    // Check if contains any non-digit characters (except + at the beginning)
    if (phone && !/^[\+]?[\d]+$/.test(phone)) {
      return "Phone number can only contain numbers and optionally a + at the beginning";
    }

    return null;
  };

  const multiStepValidationRules = {
    firstName: { minLength: 2, maxLength: 30 },
    lastName: { minLength: 2, maxLength: 30 },
    email: { custom: validateEmail },
    phone: { custom: validatePhone },
    age: {
      custom: (value: string) => {
        if (value) {
          const numAge = parseInt(value);
          if (isNaN(numAge) || numAge < 13 || numAge > 120) {
            return "Age must be between 13 and 120";
          }
        }
        return null;
      },
    },
    website: {
      custom: (value: string) => {
        const urlRegex = new RegExp("^https?:\\/\\/.+");
        if (value && !urlRegex.test(value)) {
          return "Please enter a valid URL starting with http:// or https://";
        }
        return null;
      },
    },
    linkedin: {
      custom: (value: string) => {
        const linkedInRegex = new RegExp("^https?:\\/\\/(www\\.)?linkedin\\.com\\/in\\/.+");
        if (value && !linkedInRegex.test(value)) {
          return "Please enter a valid LinkedIn profile URL";
        }
        return null;
      },
    },
    address: { minLength: 5, maxLength: 100 },
    city: { minLength: 2, maxLength: 50 },
    state: { minLength: 2, maxLength: 50 },
    country: {},
    password: {
      custom: (value: string) => {
        if (value && value.length < 8) {
          return "Password must be at least 8 characters long";
        }
        if (value && !/[a-z]/.test(value)) {
          return "Password must contain at least one lowercase letter";
        }
        if (value && !/[A-Z]/.test(value)) {
          return "Password must contain at least one uppercase letter";
        }
        if (value && !/[0-9]/.test(value)) {
          return "Password must contain at least one number";
        }
        if (value && !/[^A-Za-z0-9]/.test(value)) {
          return "Password must contain at least one special character";
        }
        return null;
      },
    },
    confirmPassword: {},
    terms: {
      custom: (value: boolean) => {
        if (value === false) {
          return "You must agree to the terms and conditions";
        }
        return null;
      },
    },
  };

  const validateField = (
    value: any,
    rules: ValidationRules,
    fieldName: string
  ): string | null => {
    if (
      rules.required &&
      (!value || (typeof value === "string" && value.trim() === ""))
    ) {
      return \`\${fieldName} is required\`;
    }

    if (value && typeof value === "string") {
      if (rules.minLength && value.length < rules.minLength) {
        return \`\${fieldName} must be at least \${rules.minLength} characters\`;
      }

      if (rules.maxLength && value.length > rules.maxLength) {
        return \`\${fieldName} must be no more than \${rules.maxLength} characters\`;
      }
    }

    if (rules.custom) {
      return rules.custom(value);
    }

    return null;
  };

  const hasCurrentStepErrors = () => {
    // Define which fields have validation for each step
    const stepErrorFields: any = {
      0: ['age'],
      1: ['email', 'website', 'linkedin'],
      2: ['address', 'city', 'state', 'country'],
      3: ['password', 'confirmPassword', 'terms']
    };

    const fieldsToCheck = stepErrorFields[currentStep] || [];

    return fieldsToCheck.some((field: number) =>
      multiStepTouched[field] && !!multiStepErrors[field]
    );
  };

  const handleMultiStepChange = (field: string, value: any) => {
    // For phone field, only allow numbers and + at the beginning
    if (field === "phone") {
      // Remove any characters that aren't digits or + at the beginning
      const cleanedValue = value.replace(/[^\d+]/g, "");
      // Ensure only one + at the beginning
      const finalValue = cleanedValue
        .replace(/^\\+/, "+")
        .replace(/\\+/g, (match: string, index: number) =>
          index === 0 ? "+" : ""
        );
      setMultiStepForm((prev) => ({ ...prev, [field]: finalValue }));
    } else {
      setMultiStepForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleMultiStepBlur = (field: string) => {
    setMultiStepTouched((prev) => ({ ...prev, [field]: true }));

    // Validate email field on blur
    if (field === "email") {
      const rules = multiStepValidationRules[field as keyof typeof multiStepValidationRules];
      if (rules) {
        const error = validateField(
          multiStepForm[field as keyof typeof multiStepForm],
          rules,
          field
        );
        setMultiStepErrors((prev) => ({
          ...prev,
          [field]: error || "",
        }));
      }
    }
  };

  // Multi-step navigation
  const handleNext = () => {
    // Allow navigation between steps without validation
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleMultiStepSubmit = () => {
    try {
      console.log("Multi-step form submitted:", multiStepForm);
      // Reset form
      setMultiStepForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        age: "",
        gender: "",
        occupation: "",
        company: "",
        website: "",
        linkedin: "",
        timezone: "",
        language: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
        postalCode: "",
        password: "",
        confirmPassword: "",
        securityQuestion: "",
        securityAnswer: "",
        terms: false,
        newsletter: false,
        twoFactor: false,
      });
      setMultiStepErrors({});
      setMultiStepTouched({});
      setCurrentStep(0);
    } catch (error) {
      console.error("Error submitting multi-step form:", error);
    }
  };`}
                />
              </div>

              <div>
                <div className="mb-2 text-body-small text-[--md-sys-color-on-surface-variant] font-medium">
                  Add this code inside your page, between the{" "}
                  <code>&lt;ThemeProvider&gt;</code> tags:
                </div>
                <CodeBlock
                  language="tsx"
                  code={`<div className="w-full flex justify-center">
  <div className="w-full max-w-[1024px] mx-auto p-6">
    <Card className="w-full">
      <CardContent className="p-6">
        <h3 className="text-title-large font-semibold text-[--md-sys-color-on-surface] mb-4">
          User Registration
        </h3>
        <p className="text-[--md-sys-color-on-surface-variant] mb-6">
          Multi-step registration form with progress tracking.
        </p>

        <Stepper
          steps={steps}
          activeStep={currentStep}
          orientation="horizontal"
        />

        <div className="min-h-[300px] mt-8">
          {currentStep === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  id="multi-firstName"
                  label="First Name"
                  placeholder="Enter your first name"
                  size="small"
                />
                <TextField
                  id="multdcsdi-lastName"
                  label="Last Name"
                  placeholder="Enter your last name"
                  size="small"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  id="multi-age"
                  label="Age"
                  type="number"
                  placeholder="Enter your age"
                  value={multiStepForm.age || ""}
                  onChange={(e) =>
                    handleMultiStepChange("age", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("age")}
                  error={multiStepTouched.age && !!multiStepErrors.age}
                  helperText={
                    (multiStepTouched.age && multiStepErrors.age) ||
                    undefined
                  }
                  size="small"
                  inputProps={{ min: 13, max: 120 }}
                  errorMessage="Age must be above 13"
                />
                <Select
                  id="multi-gender"
                  label="Gender"
                  value={multiStepForm.gender}
                  onChange={(value) =>
                    handleMultiStepChange("gender", value)
                  }
                  size="small"
                  options={[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                    { value: "other", label: "Other" },
                  ]}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  id="multi-occupation"
                  label="Occupation"
                  placeholder="e.g., Software Engineer"
                  value={multiStepForm.occupation || ""}
                  onChange={(e) =>
                    handleMultiStepChange("occupation", e.target.value)
                  }
                  size="small"
                />
                <TextField
                  id="multi-company"
                  label="Company"
                  placeholder="e.g., Tech Corp"
                  value={multiStepForm.company || ""}
                  onChange={(e) =>
                    handleMultiStepChange("company", e.target.value)
                  }
                  size="small"
                />
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  id="multi-email"
                  label="Email Address"
                  type="email"
                  placeholder="user@example.com"
                  value={multiStepForm.email}
                  onChange={(e) =>
                    handleMultiStepChange("email", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("email")}
                  error={
                    multiStepTouched.email && !!multiStepErrors.email
                  }
                  helperText={
                    (multiStepTouched.email && multiStepErrors.email) ||
                    undefined
                  }
                  errorMessage="Please enter a valid email address"
                  size="small"
                />
                <TextField
                  id="multi-phone"
                  label="Phone Number"
                  type="tel"
                  placeholder="Enter phone number"
                  value={multiStepForm.phone}
                  onChange={(e) =>
                    handleMultiStepChange("phone", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("phone")}
                  size="small"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  id="multi-website"
                  label="Website"
                  type="url"
                  placeholder="https://yourwebsite.com"
                  value={multiStepForm.website || ""}
                  onChange={(e) =>
                    handleMultiStepChange("website", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("website")}
                  error={
                    multiStepTouched.website &&
                    !!multiStepErrors.website
                  }
                  helperText={
                    (multiStepTouched.website &&
                      multiStepErrors.website) ||
                    undefined
                  }
                  size="small"
                />
                <TextField
                  id="multi-linkedin"
                  label="LinkedIn"
                  placeholder="linkedin.com/in/username"
                  value={multiStepForm.linkedin || ""}
                  onChange={(e) =>
                    handleMultiStepChange("linkedin", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("linkedin")}
                  error={
                    multiStepTouched.linkedin &&
                    !!multiStepErrors.linkedin
                  }
                  helperText={
                    (multiStepTouched.linkedin &&
                      multiStepErrors.linkedin) ||
                    undefined
                  }
                  size="small"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  id="multi-timezone"
                  label="Timezone"
                  value={multiStepForm.timezone || ""}
                  onChange={(value) =>
                    handleMultiStepChange("timezone", value)
                  }
                  size="small"
                  options={[
                    { value: "utc-8", label: "Pacific Time (UTC-8)" },
                    { value: "utc-5", label: "Eastern Time (UTC-5)" },
                    { value: "utc+0", label: "UTC (UTC+0)" },
                    {
                      value: "utc+1",
                      label: "Central European Time (UTC+1)",
                    },
                    {
                      value: "utc+5:30",
                      label: "Indian Standard Time (UTC+5:30)",
                    },
                  ]}
                />
                <Select
                  id="multi-language"
                  label="Preferred Language"
                  value={multiStepForm.language || ""}
                  onChange={(value) =>
                    handleMultiStepChange("language", value)
                  }
                  size="small"
                  options={[
                    { value: "en", label: "English" },
                    { value: "es", label: "Spanish" },
                    { value: "fr", label: "French" },
                    { value: "de", label: "German" },
                    { value: "zh", label: "Chinese" },
                  ]}
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  id="multi-address"
                  label="Street Address"
                  placeholder="123 Main St"
                  value={multiStepForm.address}
                  onChange={(e) =>
                    handleMultiStepChange("address", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("address")}
                  error={
                    multiStepTouched.address &&
                    !!multiStepErrors.address
                  }
                  helperText={
                    (multiStepTouched.address &&
                      multiStepErrors.address) ||
                    undefined
                  }
                  size="small"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextField
                  id="multi-city"
                  label="City"
                  placeholder="New York"
                  value={multiStepForm.city}
                  onChange={(e) =>
                    handleMultiStepChange("city", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("city")}
                  error={
                    multiStepTouched.city && !!multiStepErrors.city
                  }
                  helperText={
                    (multiStepTouched.city && multiStepErrors.city) ||
                    undefined
                  }
                  size="small"
                />
                <TextField
                  id="multi-state"
                  label="State/Province"
                  placeholder="NY"
                  value={multiStepForm.state}
                  onChange={(e) =>
                    handleMultiStepChange("state", e.target.value)
                  }
                  onBlur={() => handleMultiStepBlur("state")}
                  error={
                    multiStepTouched.state && !!multiStepErrors.state
                  }
                  helperText={
                    (multiStepTouched.state && multiStepErrors.state) ||
                    undefined
                  }
                  size="small"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  id="multi-country"
                  label="Country"
                  value={multiStepForm.country}
                  onChange={(value) => {
                    handleMultiStepChange("country", value);
                    handleMultiStepBlur("country");
                  }}
                  error={
                    multiStepTouched.country &&
                      !!multiStepErrors.country
                      ? multiStepErrors.country
                      : undefined
                  }
                  helperText={
                    (multiStepTouched.country &&
                      multiStepErrors.country) ||
                    undefined
                  }
                  size="small"
                  options={[
                    { value: "us", label: "United States" },
                    { value: "ca", label: "Canada" },
                    { value: "uk", label: "United Kingdom" },
                    { value: "au", label: "Australia" },
                    { value: "in", label: "India" },
                    { value: "de", label: "Germany" },
                    { value: "fr", label: "France" },
                  ]}
                />
                <TextField
                  id="multi-postalCode"
                  label="Postal Code"
                  placeholder="Enter postal code"
                  value={multiStepForm.postalCode || ""}
                  onChange={(e) =>
                    handleMultiStepChange("postalCode", e.target.value)
                  }
                  size="small"
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6 px-12 md:px-28">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <TextField
                    id="multi-password"
                    label="Password"
                    type="password"
                    placeholder="Enter strong password"
                    value={multiStepForm.password}
                    onChange={(e) =>
                      handleMultiStepChange("password", e.target.value)
                    }
                    onBlur={() => handleMultiStepBlur("password")}
                    error={
                      multiStepTouched.password &&
                      !!multiStepErrors.password
                    }
                    helperText={
                      (multiStepTouched.password &&
                        multiStepErrors.password) ||
                      undefined
                    }
                    size="small"
                  />
                </div>
                <TextField
                  id="multi-confirmPassword"
                  label="Confirm Password"
                  type="password"
                  placeholder="Confirm your password"
                  value={multiStepForm.confirmPassword}
                  onChange={(e) =>
                    handleMultiStepChange(
                      "confirmPassword",
                      e.target.value
                    )
                  }
                  onBlur={() => handleMultiStepBlur("confirmPassword")}
                  error={
                    multiStepTouched.confirmPassword &&
                    !!multiStepErrors.confirmPassword
                  }
                  helperText={
                    (multiStepTouched.confirmPassword &&
                      multiStepErrors.confirmPassword) ||
                    undefined
                  }
                  size="small"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  id="multi-securityQuestion"
                  label="Security Question"
                  value={multiStepForm.securityQuestion || ""}
                  onChange={(value) =>
                    handleMultiStepChange("securityQuestion", value)
                  }
                  size="small"
                  options={[
                    {
                      value: "pet",
                      label: "What was your first pet's name?",
                    },
                    {
                      value: "city",
                      label: "In which city were you born?",
                    },
                    {
                      value: "school",
                      label: "What was your first school name?",
                    },
                    {
                      value: "car",
                      label: "What was your first car model?",
                    },
                  ]}
                />
                <TextField
                  id="multi-securityAnswer"
                  label="Security Answer"
                  placeholder="Enter your answer"
                  value={multiStepForm.securityAnswer || ""}
                  onChange={(e) =>
                    handleMultiStepChange(
                      "securityAnswer",
                      e.target.value
                    )
                  }
                  size="small"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <Switch
                      label="I agree to the terms and conditions"
                      checked={multiStepForm.terms}
                      onChange={(checked) =>
                        handleMultiStepChange("terms", checked)
                      }
                    />
                    {multiStepTouched.terms &&
                      multiStepErrors.terms && (
                        <div className="text-body-small text-[--md-sys-color-error] mt-1">
                          {multiStepErrors.terms}
                        </div>
                      )}
                  </div>
                  <Switch
                    label="Subscribe to newsletter"
                    checked={multiStepForm.newsletter}
                    onChange={(checked) =>
                      handleMultiStepChange("newsletter", checked)
                    }
                  />
                  <Switch
                    label="Enable two-factor authentication"
                    checked={multiStepForm.twoFactor || false}
                    onChange={(checked) =>
                      handleMultiStepChange("twoFactor", checked)
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex justify-between">
          <Button
            variant="outlined"
            size="medium"
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            Back
          </Button>

          <Button
            variant="filled"
            size="medium"
            onClick={
              currentStep === 3 ? handleMultiStepSubmit : handleNext
            }
            disabled={hasCurrentStepErrors()} // Only disable Next if there are errors
          >
            {currentStep === 3 ? "Create Account" : "Next"}
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</div>
`}
                />
              </div>
            </div>
          </Accordion>
        </div>

        {/* Best Practices */}
        <section id="best-practices" className="mb-12">
          <SectionHeader title="Best Practices" description="Guidelines for using the forms with proper accessibility and user experience." variant="h2" />
          <BestPractices
            variant="simple"
            doItems={[
              {
                text: "Validate required fields and show clear error messages",
              },
              { text: "Prevent future dates for date of birth fields" },
              {
                text: "Enforce strong password requirements with visual indicators",
              },
              { text: "Break long forms into logical steps" },
              { text: "Show success states after form completion" },
              { text: "Use appropriate input types (email, tel, date)" },
              { text: "Provide clear labels and helper text" },
              { text: "Group related fields together" },
              { text: "Make forms keyboard accessible" },
            ]}
            dontItems={[
              {
                text: "Don't allow weak passwords or mismatched confirmations",
              },
              { text: "Don't submit forms without proper validation" },
              { text: "Don't use vague error messages" },
              { text: "Don't overwhelm users with too many fields at once" },

              { text: "Don't auto-submit forms without user confirmation" },
              { text: "Don't use placeholder text as labels" },
              { text: "Don't make optional fields appear required" },
              { text: "Don't reset forms without warning users" },
              { text: "Don't skip success confirmation feedback" },
            ]}
          />
        </section>

        <PageNavigation
          previousPage={{
            title: "Feedback",
            path: "/docs/patterns/feedback",
          }}
          nextPage={{
            title: "Navigation",
            path: "/docs/patterns/navigation",
          }}
        />
      </div>
    </div >
  );
};

export default Forms;

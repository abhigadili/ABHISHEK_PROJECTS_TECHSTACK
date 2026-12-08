import React from 'react';
import { Stepper as MuiStepper, Step, StepLabel, StepConnector, styled, stepConnectorClasses, type StepIconProps } from '@mui/material';
import { Check } from 'lucide-react';

interface StepProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  isActive: boolean;
  isCompleted: boolean;
  onClick?: () => void;
}

interface StepperProps {
  steps: Array<{
    title: string;
    description?: string;
    icon?: React.ReactNode;
  }>;
  activeStep: number;
  orientation?: 'horizontal' | 'vertical';
  onChange?: (step: number) => void;
}

// Custom Step Connector for M3, vertical: only vertical line
const M3StepConnector = styled(StepConnector, {
  shouldForwardProp: (prop) => prop !== 'orientation',
})<{
  orientation?: 'horizontal' | 'vertical';
}>(({ orientation }) =>
  orientation === 'vertical'
    ? {
      [`& .${stepConnectorClasses.line}`]: {
        borderLeftWidth: 2,
        borderLeftColor: 'var(--md-sys-color-outline-variant)',
        borderTopWidth: 0,
        minHeight: 24,
        marginLeft: 20,
      },
      [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
        borderLeftColor: 'var(--md-sys-color-primary)',
      },
      [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
        borderLeftColor: 'var(--md-sys-color-primary)',
      },
    }
    : {
      [`&.${stepConnectorClasses.alternativeLabel}`]: {
        top: 20,
      },
      [`& .${stepConnectorClasses.line}`]: {
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderTopWidth: 2,
        borderRadius: 1,
        minHeight: 24,
      },
      [`&.${stepConnectorClasses.active} .${stepConnectorClasses.line}`]: {
        borderColor: 'var(--md-sys-color-primary)',
        borderTopWidth: 2,
      },
      [`&.${stepConnectorClasses.completed} .${stepConnectorClasses.line}`]: {
        borderColor: 'var(--md-sys-color-primary)',
        borderTopWidth: 2,
      },
    }
);

// Custom Step Icon for M3, smaller and more subtle
const StepIconRoot = styled('div')<{
  ownerState: { active: boolean; completed: boolean; };
}>(({ ownerState }) => ({
  backgroundColor: ownerState.completed
    ? 'var(--md-sys-color-primary)'
    : ownerState.active
      ? 'var(--md-sys-color-primary)'
      : 'var(--md-sys-color-surface)',
  color: ownerState.completed || ownerState.active
    ? 'var(--md-sys-color-on-primary)'
    : 'var(--md-sys-color-outline-variant)',
  border: ownerState.completed || ownerState.active
    ? '2px solid var(--md-sys-color-primary)'
    : '1.5px solid var(--md-sys-color-outline-variant)',
  boxShadow: ownerState.active
    ? '0 1px 4px 0 rgba(0,0,0,0.08)' : 'none',
  width: 40,
  height: 40,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  fontWeight: 600,
  fontSize: 18,
  transition: 'all 0.2s',
  position: 'relative',
  zIndex: 1,
}));

function M3StepIcon(props: StepIconProps) {
  const { active = false, completed = false, icon } = props;
  return (
    <StepIconRoot ownerState={{ active, completed }}>
      {completed ? <Check size={22} /> : icon}
    </StepIconRoot>
  );
}

const StyledStepLabel = styled(StepLabel, {
  shouldForwardProp: (prop) => prop !== 'orientation',
})<{
  orientation?: 'horizontal' | 'vertical';
}>(({ orientation }) => ({
  '& .MuiStepLabel-label': {
    color: 'var(--md-sys-color-on-surface-variant)',
    fontWeight: 500,
    fontSize: '1rem', // 16px
    lineHeight: 1.3,
    letterSpacing: 0.01,
    marginBottom: orientation === 'vertical' ? 0 : 2,
    '&.Mui-active': {
      color: 'var(--md-sys-color-primary)',
      fontWeight: 600,
    },
    '&.Mui-completed': {
      color: 'var(--md-sys-color-on-surface)',
      fontWeight: 500,
    },
  },
  '& .MuiStepLabel-optional': {
    color: 'var(--md-sys-color-on-surface-variant)',
    fontSize: orientation === 'vertical' ? '0.9rem' : '0.95rem', // ~14.5px for vertical
    marginTop: orientation === 'vertical' ? 0 : 2,
    fontWeight: 400,
    marginBottom: orientation === 'vertical' ? 0 : undefined,
  },
  '& .MuiStepLabel-iconContainer': {
    paddingRight: 10,
    paddingLeft: 10,
  },
}));

const StyledStep = styled(Step)(({ theme }) => ({
  marginBottom: 0,
  '&:last-child': {
    marginBottom: 0,
  },
}));

export const Stepper: React.FC<StepperProps> = ({
  steps,
  activeStep,
  orientation = 'horizontal',
  onChange
}) => {
  const handleStepClick = (index: number) => {
    if (onChange) {
      onChange(index);
    }
  };

  return (
    <MuiStepper
      activeStep={activeStep}
      orientation={orientation}
      connector={<M3StepConnector orientation={orientation} />}
      alternativeLabel={orientation === 'horizontal'}
    >
      {steps.map((step, index) => (
        <StyledStep
          key={index}
          completed={index < activeStep}
          onClick={() => handleStepClick(index)}
          style={{ cursor: onChange ? 'pointer' : 'default' }}
        >
          <StyledStepLabel
            StepIconComponent={M3StepIcon}
            optional={step.description ? <span>{step.description}</span> : undefined}
            icon={step.icon ? undefined : index + 1}
            orientation={orientation}
          >
            {step.title}
          </StyledStepLabel>
        </StyledStep>
      ))}
    </MuiStepper>
  );
};
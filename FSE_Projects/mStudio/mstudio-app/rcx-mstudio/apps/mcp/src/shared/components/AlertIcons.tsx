import React from 'react';

export interface AlertIconsProps {
  snackType?: 'Success' | 'Error' | 'Warn' | 'Info';
  message: string;
}

export const AlertIcons: React.FC<AlertIconsProps> = ({ snackType = 'Success', message }) => {
  const isSuccess = snackType === 'Success';
  const isError = snackType === 'Error';
  const isWarning = snackType === 'Warn';
  const isInfo = snackType === 'Info';

  const getIcon = () => {
    switch (snackType) {
      case 'Success':
        return 'check_circle';
      case 'Error':
        return 'error';
      case 'Warn':
        return 'warning';
      case 'Info':
        return 'info';
      default:
        return 'check_circle';
    }
  };

  const getIconClassName = () => {
    if (isSuccess) return 'success';
    if (isError) return 'error';
    if (isWarning) return 'warning';
    if (isInfo) return 'info';
    return '';
  };

  const renderMessage = () => {
    switch (message) {
      case 'discreetPlayer':
        return (
          <span>
            One or more players in the results are Discreet (marked ***).{' '}
            <b><i><u>Please do not create a new account</u></i></b> for these players.
          </span>
        );
      case 'newPlayer':
        return (
          <span>
            No account was found that matches the search criteria. If this is a recently created account, 
            it may take up to 24 hours for the account to display. Please check back later.{' '}
            <b><i><u>Please do not create a new account</u></i></b> if the player already exists in Patron.
          </span>
        );
      default:
        return <div className="snackbar-message">{message}</div>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
      <span className={`material-icons ${getIconClassName()}`} style={{ flex: '0 0 30px' }}>
        {getIcon()}
      </span>
      <div id="toast">{renderMessage()}</div>
    </div>
  );
};

export default AlertIcons;


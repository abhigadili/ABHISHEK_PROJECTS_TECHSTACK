import React from 'react';
import { useUserProfile } from '../../hooks/useUserProfile';
import '../../user-profile/UserProfile.css';

interface UserProfileComponentProps {
  className?: string;
}

const UserProfileComponent: React.FC<UserProfileComponentProps> = ({
  className = '',
}) => {
  const { config, userProfile, profileImgText, isLoading, error } =
    useUserProfile();

  if (isLoading) {
    return <div>Loading user profile...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className={`user-profile-component ${className}`}>
      <div>
        <div className="row">
          <div className="title">My Profile</div>
        </div>
      </div>

      <div className="panel">
        <div className="mat-mdc-card">
          <div className="row pannel-section pannel-wrap">
            <div className="profile-logo-wrap">
              <div className="profile-logo">{profileImgText}</div>
            </div>
            <div className="general-info-wrap">
              {config.map((item: any, index: number) => (
                <div key={index}>
                  <div className="title-wrap">{item.title}</div>
                  <div className="details-wrap">
                    {item.fields.map((f: any, fIndex: number) => (
                      <div className="one-line" key={fIndex}>
                        {f.field.map((g: any, gIndex: number) => (
                          <div key={gIndex} className={g.position}>
                            <div className="input-container">
                              <div className="label-container">
                                <label className="input-label">{g.name}</label>
                              </div>
                              <label className="input-value text-ellipsis">
                                {userProfile
                                  ? userProfile[g.value] || '-'
                                  : '-'}
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileComponent;

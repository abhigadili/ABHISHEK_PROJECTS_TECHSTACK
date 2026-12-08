import React from 'react';
import { useUserProfile } from '../../hooks/useUserProfile';
import './UserProfile.css';
import { Avatar, Divider, Typography } from '@lm-org/rds';

const UserProfilePage: React.FC = () => {
  const { config, userProfile, profileImgText, isLoading, error } =
    useUserProfile();

  if (isLoading) {
    return <div>Loading user profile...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="">
        <div className="border-b border-gray-200 bg-[--md-sys-color-surface-container-lowest]">
          <div className="px-6 py-6">
            <Typography variant="headline-medium" className = "host-text-font-semibold" as="h3">
              My Profile
            </Typography>
          </div>
        </div>

        <div className="panel bg-[--md-sys-color-surface] min-h-screen">
          <div className="mat-mdc-card bg-[--md-sys-color-surface-container-lowest]">
            <div className="row pannel-section pannel-wrap">
              <Avatar
                size="lg"
                sx={{
                  width: 100,
                  height: 100,
                  color: '#1d2939',
                  bgcolor: '#f2f4f7',
                  fontSize: 30,
                  fontWeight: 'bold',
                }}
              >
                {profileImgText}
              </Avatar>
              <div className="general-info-wrap">
                {config.map((item: any, index: number) => (
                  <div key={index}>
                    <div className="title-wrap">{item.title}</div>
                    <Divider />
                    <div className="details-wrap">
                      {item.fields.map((f: any, fIndex: number) => (
                        <div className="one-line" key={fIndex}>
                          {f.field.map((g: any, gIndex: number) => (
                            <div key={gIndex} className={g.position}>
                              <div className="input-container">
                                <div className="label-container">
                                  <label className="input-label">
                                    {g.name}
                                  </label>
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

export default UserProfilePage;
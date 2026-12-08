import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAuth } from '../hooks/useAuth';
import { setMember } from '../store/slices/authSlice';
import { MemberInfo } from '../types/member';
import { Layout } from './Layout';

interface AuthWrapperProps {
  children: React.ReactNode;
}

const AuthWrapper: React.FC<AuthWrapperProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [urlRoute, setUrlRoute] = useState(false);

  useEffect(() => {
    setUrlRoute((location.pathname ?? '').includes("login") || (location.pathname ?? '').includes("notfound"));
    const checkAuth = async () => {
      const accessToken = sessionStorage.getItem('token');

      if (accessToken && !isAuthenticated) {
        const member: MemberInfo = {
          token: accessToken,
          UserEmail: sessionStorage.getItem('RCX_userEmail') || '',
          UserName: sessionStorage.getItem('username') || '',
        }
        dispatch(setMember(member));
      } else if (!accessToken && !isAuthenticated && location.pathname !== '/login') {
        navigate('/login');
      }
    };

    checkAuth();
  }, [isAuthenticated, navigate, location, dispatch]);

  return (
    <>
      {isAuthenticated && <div className="flex flex-col">
        {/* <div className="flex flex-1">
          <div className="bg-[#F1F5F9] w-full">
            {children}
          </div>
        </div> */}
        {<Layout children={children} showSideNav = {!urlRoute} />}
      </div>}
      {!isAuthenticated && <div> {children} </div>}
    </>
  );
};

export default AuthWrapper;

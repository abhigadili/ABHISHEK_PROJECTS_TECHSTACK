import type { TypedUseSelectorHook } from 'react-redux'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store';
import { loginMember, logoutMember } from '../store/slices/authSlice';
import type { LoginCredentials } from '../types/member';

export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

export const useAuth = () => {
    const dispatch = useAppDispatch()
    const { member, isAuthenticated, loading, error } = useAppSelector((state) => state.auth)

    const handleLogin = async (credentials: LoginCredentials) => {
        try {
            await dispatch(loginMember(credentials)).unwrap();
            return true;
        } catch (error) {
            return false;
        }
    }

    const handleLogout = () => {
        dispatch(logoutMember());
    }

    return {
        member,
        isAuthenticated,
        loading,
        error,
        login: handleLogin,
        logout: handleLogout
    }
}

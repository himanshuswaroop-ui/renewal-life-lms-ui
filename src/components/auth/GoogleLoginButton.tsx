import { useGoogleLogin } from "@react-oauth/google";
import { useEffect } from 'react';

// Import custom auth hook
import { useAuth } from "../../hooks/useAuth";
//example to use redux
import { useAppDispatch } from "../../app/hooks";
import { loginFunc } from "../../features/auth/authSlice";
import { ChevronRight } from "lucide-react";

interface GoogleLoginButtonProps {
    setLoaderFunction: (loading: boolean) => void;
}

export default function GoogleLoginButton({ setLoaderFunction }: GoogleLoginButtonProps) {
    const dispatch = useAppDispatch(); //example to use redux, we can remove this
    const { login: authLogin, loading, error, user } = useAuth();

    // Sync loading state with parent component
    useEffect(() => {
        setLoaderFunction(loading);
    }, [loading, setLoaderFunction]);

    // Update Redux when user changes (if using Redux)
    useEffect(() => {
        if (user) {
            dispatch(loginFunc(user));
        }
    }, [user, dispatch]);

    const googleLogin = useGoogleLogin({
        onSuccess: async (credentialResponse) => {
            await authLogin(credentialResponse.access_token);
        },
        onError: () => {
            console.error("Google Login Failed");
        },
        flow: "implicit",
    });

    return (
        <div>
            <button className="googleLoginBtn" onClick={() => googleLogin()}>
                Google Login <span className="arrow"><ChevronRight color="#fff" size={24}/></span>
            </button>
            {error && (
                <div className="error-message" style={{ color: 'red', marginTop: '8px' }}>
                    {error}
                </div>
            )}
        </div>
    );
}

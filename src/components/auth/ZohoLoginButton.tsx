import { useEffect } from 'react';
import { useAuth } from "../../hooks/useAuth";
import { useAppDispatch } from "../../app/hooks";
import { loginFunc } from "../../features/auth/authSlice";
import { ChevronRight } from "lucide-react";

const ZOHO_SCOPE = "ZohoMail.accounts.READ";

function buildZohoAuthUrl(): string {
    const clientId = import.meta.env.VITE_ZOHO_CLIENT_ID;
    const ZOHO_AUTH_URL = import.meta.env.VITE_ZOHO_AUTH_URL;
    if (!clientId) {
        throw new Error("VITE_ZOHO_CLIENT_ID is not set");
    }
    const redirectUri = `${window.location.origin}/login`;
    const params = new URLSearchParams({
        scope: ZOHO_SCOPE,
        client_id: clientId,
        response_type: "code",
        redirect_uri: redirectUri,
    });
    return `${ZOHO_AUTH_URL}?${params.toString()}`;
}

interface ZohoLoginButtonProps {
    setLoaderFunction: (loading: boolean) => void;
}

export default function ZohoLoginButton({ setLoaderFunction }: ZohoLoginButtonProps) {
    const dispatch = useAppDispatch();
    const { loading, error, user } = useAuth();

    useEffect(() => {
        setLoaderFunction(loading);
    }, [loading, setLoaderFunction]);

    useEffect(() => {
        if (user) {
            dispatch(loginFunc(user));
        }
    }, [user, dispatch]);

    const handleZohoLogin = () => {
        try {
            window.location.href = buildZohoAuthUrl();
        } catch (e) {
            console.error("Zoho login config error:", e);
        }
    };

    const hasZohoConfig = !!import.meta.env.VITE_ZOHO_CLIENT_ID;

    if (!hasZohoConfig) return null;

    return (
        <div>
            <button
                type="button"
                className="zohoLoginBtn googleLoginBtn"
                onClick={handleZohoLogin}
            >
                Zoho Login <span className="arrow"><ChevronRight color="#fff" size={24} /></span>
            </button>
            {error && (
                <div className="error-message" style={{ color: 'red', marginTop: '8px' }}>
                    {error}
                </div>
            )}
        </div>
    );
}

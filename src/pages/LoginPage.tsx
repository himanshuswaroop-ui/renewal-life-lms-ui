import React, { useEffect, useRef, useState } from 'react';
import { ToastContainer } from 'react-toastify';
import GoogleLoginButton from "../components/auth/GoogleLoginButton";
import ZohoLoginButton from "../components/auth/ZohoLoginButton";
import { useAuth } from "../hooks/useAuth";
import '../css/pages/login.css';
import loginInfo from '../images/infograph-login.png';
import idLogo from '../images/id-logo.svg';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import { formatDate, fetchLocalStorage, isInTimeRange } from "../utils";
import { reloadAppJS } from "../actions/commonAction";

/** Dev-only email login: shown only in `npm run dev` with VITE_DEV_LOGIN=true (the API also refuses it elsewhere). */
const DEV_LOGIN_ENABLED = import.meta.env.DEV && import.meta.env.VITE_DEV_LOGIN === 'true';
/** Google sign-in crashes without a client ID, so hide it where none is set (e.g. local dev). */
const GOOGLE_LOGIN_ENABLED = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);


// add React.FC type
const Login: React.FC = () => {
    // explicitly type state
    const [loggedInSessionData] = useState<any>(
        fetchLocalStorage('logged_in_data', false)
    );
    const [isLoader, setLoader] = useState(false);

    const today = new Date();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const setLoaderFunction = (loading: boolean) => setLoader(loading);
    const { loginWithZoho, loginWithDevEmail, error: authError, loading: authLoading } = useAuth();
    const [devEmail, setDevEmail] = useState('advisor@life-lms.local');
    const zohoCallbackHandled = useRef(false);

    useEffect(() => {
        const startOfDay = moment().local().startOf('day').format("YYYY-MM-DD HH:mm:ss");
        if (
            loggedInSessionData &&
            isInTimeRange(loggedInSessionData.loginTime, startOfDay)
        ) {
            navigate('/customer-listing-b2c');
        }
        dispatch(reloadAppJS() as any);
    }, []);

    // Handle Zoho OAuth callback: ?code=... (authorization code)
    useEffect(() => {
        if (zohoCallbackHandled.current) return;
        const code = new URLSearchParams(window.location.search).get('code');
        if (code) {
            zohoCallbackHandled.current = true;
            window.history.replaceState(null, '', window.location.pathname);
            loginWithZoho(code);
        }
    }, [loginWithZoho]);

    return (
        <div className='loginSection'>
            <script src="https://accounts.google.com/gsi/client" async defer></script>
            <ToastContainer />
            <div className='loginInner'>
                <div><img src={idLogo} alt='Logo' /></div>
                <div><img src={loginInfo} className='loginInfo' /></div>
                <div>
                    <h2>Welcome to Life LMS</h2>
                    <p>{formatDate(today, 'd lm Y')}</p>
                </div>
                {GOOGLE_LOGIN_ENABLED && <GoogleLoginButton setLoaderFunction={setLoaderFunction} />}
                <ZohoLoginButton setLoaderFunction={setLoaderFunction} />
                {DEV_LOGIN_ENABLED && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            loginWithDevEmail(devEmail.trim());
                        }}
                        style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 320, marginTop: 16, padding: 12, border: '1px dashed #999', borderRadius: 8 }}
                    >
                        <label htmlFor="dev-email" style={{ fontSize: 13, fontWeight: 600 }}>Local test login (not in production)</label>
                        <input
                            id="dev-email"
                            type="email"
                            value={devEmail}
                            onChange={(e) => setDevEmail(e.target.value)}
                            style={{ padding: '8px 10px', fontSize: 16, borderRadius: 6, border: '1px solid #bbb' }}
                        />
                        <button type="submit" disabled={authLoading} style={{ padding: '9px 10px', fontSize: 15, borderRadius: 6, border: 0, background: '#1d4ed8', color: '#fff', cursor: 'pointer' }}>
                            {authLoading ? 'Logging in…' : 'Log in'}
                        </button>
                        <span style={{ fontSize: 12, color: '#555' }}>advisor@life-lms.local · advisor2@life-lms.local · admin@life-lms.local</span>
                        {authError && <span role="alert" style={{ fontSize: 13, color: '#b91c1c' }}>{authError}</span>}
                    </form>
                )}
                <div>{isLoader && ".... Loading"}</div>
            </div>
        </div>
    )
};

export default Login;

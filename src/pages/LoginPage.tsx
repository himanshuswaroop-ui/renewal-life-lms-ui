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
    const { loginWithZoho } = useAuth();
    const zohoCallbackHandled = useRef(false);

    useEffect(() => {
        const startOfDay = moment().local().startOf('day').format("YYYY-MM-DD HH:mm:ss");
        if (
            loggedInSessionData &&
            isInTimeRange(loggedInSessionData.loginTime, startOfDay)
        ) {
            navigate('/partner-listing');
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
                    <h2>Welcome to LMS</h2>
                    <p>{formatDate(today, 'd lm Y')}</p>
                </div>
                <GoogleLoginButton setLoaderFunction={setLoaderFunction} />
                <ZohoLoginButton setLoaderFunction={setLoaderFunction} />
                <div>{isLoader && ".... Loading"}</div>
            </div>
        </div>
    )
};

export default Login;

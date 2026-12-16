// src/layouts/MainLayout.tsx
import Sidebar from "../components/common/SideBar";
import { Outlet } from "react-router-dom";
import "../css/layouts/mainLayout.css";
import Dialer from "../components/common/Dialer";
import { fetchLocalStorage } from "../utils";
import { USER_ROLE_NAME_MAPPING } from "../constants/appConfig";

export default function MainLayout() {
    const loggedInUserData = fetchLocalStorage("user", {});
    // All advisor-related roles that should have access to Dialer
    const allAdvisorUser = [
        USER_ROLE_NAME_MAPPING.ADVISOR.toLowerCase(),
        USER_ROLE_NAME_MAPPING.ADVISOR_PARTNER.toLowerCase(),
        USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER.toLowerCase(),
        USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2B.toLowerCase(),
        USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2C.toLowerCase()
    ];

    // Check if the logged-in user's role is in the advisor users list
    const isAdvisorUser = loggedInUserData?.roleName &&
        allAdvisorUser.includes(loggedInUserData.roleName.toLowerCase());

    return (
        <div className="layout-container">
            <Sidebar />
            <main className="layout-content">
                <Outlet />
                {isAdvisorUser && <Dialer />}
            </main>
        </div>
    );
}

import { Navigate, Outlet } from "react-router-dom";
import authService from "../../services/authService";

const ProtectedRoute = () => {
    // Use authService to check authentication
    const isAuthenticated = authService.isAuthenticated();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex h-screen">
            {/* Sidebar on the left */}
            {/* <Sidebar /> */}

            {/* Main content */}
            <main className="flex-1 bg-gray-50 overflow-auto p-4">
                <Outlet />
            </main>
        </div>
    );
};

export default ProtectedRoute;

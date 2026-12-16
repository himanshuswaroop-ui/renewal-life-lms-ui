import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/LoginPage";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import CustomerB2CListing from "./pages/CustomerB2CListing";
import CustomerDetailsB2C from "./pages/CustomerDetailsB2C";
import { FollowupsSocketProvider } from "./contexts/FollowupsSocketContext";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          {/* Real-time followups: connect to /followups namespace on B2C followup routes; disconnect on leave or logout */}
          <Route element={<FollowupsSocketProvider><MainLayout /></FollowupsSocketProvider>}>
            {/* Phase 1: direct-customer pages only. Partner and B2B pages are added later. */}
            <Route path="/customer-listing-b2c" element={<CustomerB2CListing />} />
            <Route path="/customer-details-b2c" element={<CustomerDetailsB2C />} />
            {/* Add more pages here */}
          </Route>
        </Route>

        {/* Default */}
        <Route path="*" element={<Navigate to="/customer-listing-b2c" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

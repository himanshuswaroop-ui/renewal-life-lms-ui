import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import PartnerListing from "./pages/PartnerListing";
import PartnerDetailsV2 from "./pages/PartnerDetailsV2";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";
import CustomerListing from "./pages/CustomerListing";
import CustomerDetailsB2B from "./pages/CustomerDetailsB2B";
import ListIdUploaderPage from "./pages/ListIdUploaderPage";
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
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/partner-listing" element={<PartnerListing />} />
            <Route path="/partner-details" element={<PartnerDetailsV2 />} />
            <Route path="/customer-listing-b2b" element={<CustomerListing />} />
            <Route path="/customer-details-b2b" element={<CustomerDetailsB2B />} />
            <Route path="/list-id-uploader" element={<ListIdUploaderPage />} />
            <Route path="/customer-listing-b2c" element={<CustomerB2CListing />} />
            <Route path="/customer-details-b2c" element={<CustomerDetailsB2C />} />
            {/* Add more pages here */}
          </Route>
        </Route>

        {/* Default */}
        <Route path="*" element={<Navigate to="/partner-listing" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

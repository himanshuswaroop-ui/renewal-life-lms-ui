import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import userIcon from '../../images/user-icon.svg';
import useAuth from '../../hooks/useAuth';
import "../../css/components/sidebar.css";

// Import images
import idLogo from "../../images/id_logo.svg";
import idFullLogo from "../../images/IdFullLogo.svg";
import collapseIcon from "../../images/collapse.svg";
import expandIcon from "../../images/expand.svg";
import healthIcon from "../../images/health_icon_new.svg";
import mainMenuIcon from "../../images/main_menu.svg";
import { fetchLocalStorage } from "../../utils";
import { Tooltip } from "@mui/material";
import uploadIconWhite from "../../images/upload-icon-white.svg";
import { PERMISSIONS_MAPPING } from "../../constants/appConfig";

export default function Sidebar() {
  const [expanded, setExpanded] = useState(false);
  const [leadDropdownOpen, setLeadDropdownOpen] = useState(false);
  const [customerLeadsOpen, setCustomerLeadsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const { logout } = useAuth();
  const [loggedInUserData] = useState<any>(fetchLocalStorage("user", {}));
  const [permissionsData] = useState<any>(fetchLocalStorage("permissions", {}));
  const [uploaderDropdownOpen, setUploaderDropdownOpen] = useState(false);
  

  // Update CSS variable for sidebar width
  useEffect(() => {
    const sidebarWidth = expanded ? "280px" : "80px";
    document.documentElement.style.setProperty("--sidebar-width", sidebarWidth);
  }, [expanded]);

  // Close profile dropdown when clicking outside or when sidebar collapses
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (profileDropdownOpen && !target.closest('.profile-container')) {
        setProfileDropdownOpen(false);
      }
    };

    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  // Close profile dropdown when sidebar is collapsed
  useEffect(() => {
    if (!expanded && profileDropdownOpen) {
      setProfileDropdownOpen(false);
    }
  }, [expanded, profileDropdownOpen]);

  // Handle logout
  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    await logout(); // logout handles navigation and state clearing
  };

  return (
    <aside className={`sidebar ${expanded ? "expanded" : "collapsed"}`}>
      {/* Header with Logo and Toggle */}
      <div className="sidebar-header">
        <div className="logo-container">
          {expanded ? (
            <img src={idFullLogo} alt="InsuranceDekho" />
          ) : (
            <img src={idLogo} alt="InsuranceDekho" />
          )}
        </div>
        <div className="header-actions">
          {/* {expanded && (
                        <button className="notification-btn">
                            <Bell size={16} />
                            <span className="badge">1</span>
                        </button>
                    )} */}
          <button
            className="toggle-btn"
            onClick={() => setExpanded(!expanded)}
            title={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? (
              <img src={collapseIcon} alt="Collapse" width="24" height="24" />
            ) : (
              <img src={expandIcon} alt="Expand" width="24" height="24" />
            )}
          </button>
        </div>
      </div>

      {/* Horizontal Navigation */}
      <nav className="sidebar-nav horizontal">
        <NavLink
          to="/partner-listing"
          className="nav-item"
          title={!expanded ? "Health" : ""}
          onClick={() => setExpanded(true)}
        >
          <img src={healthIcon} alt="Health" width="36" height="36" />
          {expanded && <span>Health</span>}
        </NavLink>
        {/* <NavLink to="/calendar" className="nav-item" title={!expanded ? "Calendar" : ""}>
                    <Calendar size={20} />
                    {expanded && <span>Calendar</span>}
                </NavLink>
                <NavLink to="/notifications" className="nav-item" title={!expanded ? "Notification" : ""}>
                    <Bell size={20} />
                    {expanded && <span>Notification</span>}
                </NavLink> */}
      </nav>

      {/* Work Section */}
      <div className="work-section">
          <div className="section-header">
            <span className="section-title">WORK</span>
          </div>

        {/* Lead Listing with Dropdown */}
        <div className="lead-listing-container">
         <button
            className="nav-item work-item dropdown-trigger"
            onClick={() => {
              setLeadDropdownOpen(!leadDropdownOpen);
              if (!expanded) {
                setExpanded(true); 
              }
            }}
            title={!expanded ? "Lead Listing" : ""}
          >
            <img src={mainMenuIcon} alt="Lead Listing" width="24" height="24" />
            {expanded && (
              <>
                <span style={{marginLeft:"4px"}}>Lead Listing</span>
                {leadDropdownOpen ? (
                  <ChevronUp size={20} className="chevron" color="#fff" />
                ) : (
                  <ChevronDown size={20} className="chevron" color="#fff" />
                )}
              </>
            )}
          </button>

          {/* Dropdown Menu */}
          {expanded && leadDropdownOpen && (
            <div className="dropdown-menu">
              {permissionsData.includes(PERMISSIONS_MAPPING.PARTNER_LEADS) && (
              <NavLink
                to="/partner-listing"
                className="dropdown-item"
                onClick={() => setExpanded(false)}
              >
                Partner Leads
              </NavLink>
              )}
              {/* Customer Leads with nested dropdown */}
              <div className="dropdown-item-container">
                {permissionsData.includes(PERMISSIONS_MAPPING.CUSTOMER_LEADS) && (<button
                  className="dropdown-item nested-trigger"
                  onClick={() => setCustomerLeadsOpen(!customerLeadsOpen)}
                >
                  Customer Leads
                  {customerLeadsOpen ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                </button>
                )}
                {customerLeadsOpen && (permissionsData.includes(PERMISSIONS_MAPPING.CUSTOMER_LEADS_B2B) || permissionsData.includes(PERMISSIONS_MAPPING.CUSTOMER_LEADS_B2C)) && (
                   <div className="nested-dropdown">
                    {permissionsData.includes(PERMISSIONS_MAPPING.CUSTOMER_LEADS_B2B) && (
                     <NavLink
                      className="nested-item"
                      to="/customer-listing-b2b"
                      onClick={() => setExpanded(false)}
                     >
                       B2B Leads
                     </NavLink>
                    )}
                    {permissionsData.includes(PERMISSIONS_MAPPING.CUSTOMER_LEADS_B2C) && (
                     <NavLink
                       to="/customer-listing-b2c"
                       className="nested-item"
                       onClick={() => setExpanded(false)}
                     >
                       B2C Leads
                     </NavLink>
                     )}
                   </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Uploader with Dropdown */}
        { permissionsData.includes(PERMISSIONS_MAPPING.UPLOADER) && (<div className="uploader-container">
          <button
            className="nav-item work-item dropdown-trigger"
            onClick={() => {
              setUploaderDropdownOpen(!uploaderDropdownOpen);
              if (!expanded) {
                setExpanded(true); 
              }
            }}
            title={!expanded ? "Uploader" : ""}
          >
            <img src={uploadIconWhite} alt="Uploader" width="24" height="24" />
            {expanded && (
              <>
                <span style={{marginLeft:"4px"}}>Uploader</span>
                {uploaderDropdownOpen ? (
                  <ChevronUp size={20} className="chevron" color="#fff" />
                ) : (
                  <ChevronDown size={20} className="chevron" color="#fff" />
                )}
              </>
            )}
          </button>

          {/* Uploader Dropdown Menu */}
          {expanded && uploaderDropdownOpen && permissionsData.includes(PERMISSIONS_MAPPING.LIST_ID_UPLOADER) && (
            <div className="dropdown-menu">
              <NavLink
                to="/list-id-uploader"
                className="dropdown-item"
                onClick={() => setUploaderDropdownOpen(false)}
              >
                List ID Uploader
              </NavLink>
            </div>
          )}
        </div>)}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="profile-container-wrapper">
          <div className="profile-container">
            <button
              className="footer-icon"
              title="Profile"
              onClick={() => {
                if (!expanded) {
                  // If sidebar is collapsed, expand it first
                  setExpanded(true);
                  // Then show logout option after a short delay
                  setTimeout(() => setProfileDropdownOpen(true), 100);
                } else {
                  // If sidebar is already expanded, toggle dropdown
                  setProfileDropdownOpen(!profileDropdownOpen);
                }
              }}
            >
              <img src={userIcon} alt='user' />
            </button>
            {expanded &&  (
              <Tooltip title={`${loggedInUserData?.firstName} ${loggedInUserData?.lastName}`} arrow>
                <p className="profileName">{`${loggedInUserData?.firstName} ${loggedInUserData?.lastName}`}</p>
              </Tooltip>
            )}
          </div>
          {/* Profile Dropdown - only show when sidebar is expanded */}
          {expanded &&  (
            <div className="profile-dropdown">
              <Tooltip title="Logout" arrow>
                <button
                  className="profile-dropdown-item"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                </button>
              </Tooltip>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

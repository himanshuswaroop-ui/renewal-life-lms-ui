import React from "react";
import { Button } from "@mui/material";
import "../../css/components/rnToolsPanel.css";
import Hierarchy from "../../images/salesHierarchy.svg";

interface PartnerToolsPanelProps {
  onSalesHierarchyClick: () => void;
}

const PartnerToolsPanel: React.FC<PartnerToolsPanelProps> = ({
  onSalesHierarchyClick,
}) => {
  return (
    <div className="tools-panel">
      <h4 className="tools-title">TOOLS</h4>
      <div className="tools-icons">
        {/* Sales Hierarchy */}
        <Button
          component="a"
          href="javascript:void(0)"
          onClick={onSalesHierarchyClick}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textTransform: "none",
            gap: "6px",
          }}
        >
          <img src={Hierarchy} alt="warning" width="24" height="24" />

          <span
            style={{
              color: "#333846",
              fontSize: "10px",
              fontWeight: "400",
              lineHeight: "150%",
              textAlign: "center",
              marginTop: "4px",
            }}
          >
            Sales Hierarchy
          </span>
        </Button>
      </div>
    </div>
  );
};

export default PartnerToolsPanel;

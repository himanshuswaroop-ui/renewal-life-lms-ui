import React, { useState, useEffect } from "react";
import {
    Button,
    Drawer,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress,
    Snackbar,
    Alert,
    Switch,
    FormControlLabel,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import "../../css/components/rnToolsPanel.css";
import downloadIcon from "../../images/rn_download.svg";
import EMI from "../../images/EMI.svg";
import PortingIcon from "../../images/porting.svg";
import shareLinkIcon from "../../images/rn_share_link.svg";
import markIcon from "../../images/rn_mark_disposition.svg";
import sendIcon from "../../images/rn_send.svg";
import openIcon from "../../images/rn_open.svg";
import viewIcon from "../../images/rn_view.svg";
import { 
    RENEWAL_SEND_TYPE 
} from "../../constants/appConfig";
import customerService from "../../services/customerService";
// import { useCustomerDetailsB2B } from "../../hooks/useCustomerDetailsB2B"; // TODO: Implement when API is available

interface ToolsPanelProps {
    openDisposition?: () => void;
    customerEmail?: string;
    lmwMongoId?: string;
    prevRequestId?: string;
    advisorUserId?: number;
    leadId?: string;
    bitlyUrl?: string;
    pypDocUrl?: string;
    renewalDocUrl?: number;
    renewalDocUrlLink?: string;
    businessType?: 'B2B' | 'B2C';
    isEmiOpted?: number;
    portability?: number;
    userId?: number;
    sendCustomerDirectCommunication?: (requestData: {
        itms_id: number;
        lead_id: number;
        advisor_user_id: number;
        sentType: string;
        customer_email: string;
        business_type: string;
    }) => Promise<any>;
}

const ToolsPanel: React.FC<ToolsPanelProps> = ({ 
    openDisposition = () => { }, 
    customerEmail, 
    lmwMongoId: _lmwMongoId, 
    prevRequestId, 
    advisorUserId, 
    leadId,
    bitlyUrl,
    pypDocUrl,
    renewalDocUrl,
    renewalDocUrlLink,
    businessType = 'B2B',
    isEmiOpted: initialIsEmiOpted,
    portability: initialPortability,
    userId,
    sendCustomerDirectCommunication
}) => {
    const [openLinkPopup, setOpenLinkPopup] = useState(false);
    const [documentPopup, setDocumentPopup] = useState(false);
    const [emiPopup, setEmiPopup] = useState(false);
    const [isEmiOpted, setIsEmiOpted] = useState<boolean>(initialIsEmiOpted === 1);
    const [isUpdatingEmi, setIsUpdatingEmi] = useState(false);
    const [portabilityPopup, setPortabilityPopup] = useState(false);
    const [isPortabilityOpted, setIsPortabilityOpted] = useState<boolean>(initialPortability === 1);
    const [isUpdatingPortability, setIsUpdatingPortability] = useState(false);
    const [loadingPdf, setLoadingPdf] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');

    // Update state when props change (when caseDetails is fetched)
    useEffect(() => {
        setIsEmiOpted(initialIsEmiOpted === 1);
    }, [initialIsEmiOpted]);

    useEffect(() => {
        setIsPortabilityOpted(initialPortability === 1);
    }, [initialPortability]);

    // New state for "Send" popup
    const [sendPopupOpen, setSendPopupOpen] = useState(false);
    const [sendType, setSendType] = useState(""); //"BITLY_LINK" "RENEWAL_NOTICE"
    const [sendTypeDisplay, setSendTypeDisplay] = useState(""); // "Bitly Link" / "Renewal Notice"
    const [email, setEmail] = useState(customerEmail || "");
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [renewalDocIframeOpen, setRenewalDocIframeOpen] = useState(false);

    // const { fetchMaskedPypDoc } = useCustomerDetailsB2B(); // TODO: Implement when API is available

    // const isClosedLead = localStorage.getItem('isClosedLead');
    // const leadStatus = localStorage.getItem('leadStatus');
    // const isLeadClosedCurrently = parseInt(isClosedLead || '0') === LEAD_STATUS.CLOSED || leadStatus?.toLowerCase() === RENEWAL_LEAD_STATUS_TYPE.RENEWED;

    const handleViewPypDoc = async () => {
        setPdfUrl(null);
        setLoadingPdf(true);

        try {
            if (pypDocUrl) {
                setPdfUrl(pypDocUrl);
            } else {
                setSnackbarSeverity('error');
                setSnackbarMessage('PYP Doc URL not available');
                setSnackbarOpen(true);
                setLoadingPdf(false);
                return;
            }
        } catch (err) {
            console.error("Error loading PDF:", err);
            setSnackbarSeverity('error');
            setSnackbarMessage('Failed to load PYP Doc');
            setSnackbarOpen(true);
        } finally {
            setLoadingPdf(false);
        }
    };

    const handleClose = () => {
        setPdfUrl(null);
        // onClose();
    };

    const handleOpenSendPopup = (type: string, displayType: string) => {
        setSendType(type);
        setEmail(customerEmail || "");
        setSendPopupOpen(true);
        setSendTypeDisplay(displayType);
    };

    const handleEmiToggle = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = event.target.checked;
        setIsUpdatingEmi(true);
        
        try {
            const requestBody = {
                lead_id: parseInt(leadId || '0'),
                is_emi_opted: newValue ? 1 : 0,
                ...(userId && { user_id: userId })
            };

            const response = await customerService.updateLeadLmw(requestBody);
            
            if (response?.status === true || response?.data?.status === true) {
                // On success, set toggle to Yes (true) if we sent 1, otherwise No (false)
                setIsEmiOpted(newValue);
                setSnackbarSeverity('success');
                setSnackbarMessage(response?.message || response?.data?.message || 'EMI status updated successfully');
                setSnackbarOpen(true);
            } else {
                throw new Error('Failed to update EMI status');
            }
        } catch (err: any) {
            console.error("Error updating EMI status", err);
            const errorMessage = err?.message || 'Failed to update EMI status';
            setSnackbarSeverity('error');
            setSnackbarMessage(errorMessage);
            setSnackbarOpen(true);
            // Revert the toggle on error
            setIsEmiOpted(!newValue);
        } finally {
            setIsUpdatingEmi(false);
        }
    };

    const handlePortabilityToggle = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = event.target.checked;
        setIsUpdatingPortability(true);
        
        try {
            const requestBody = {
                lead_id: parseInt(leadId || '0'),
                portability: newValue ? 1 : 0,
                ...(userId && { user_id: userId })
            };

            const response = await customerService.enableRenewalPorting(requestBody);
            
            if (response?.status === true || response?.data?.status === true) {
                // On success, set toggle to Yes (true) if we sent 1, otherwise No (false)
                setIsPortabilityOpted(newValue);
                setSnackbarSeverity('success');
                setSnackbarMessage(response?.message || response?.data?.message || 'Renewal porting enabled successfully');
                setSnackbarOpen(true);
            } else {
                throw new Error('Failed to update Portability status');
            }
        } catch (err: any) {
            console.error("Error updating Portability status", err);
            const errorMessage = err?.message || 'Failed to update Portability status';
            setSnackbarSeverity('error');
            setSnackbarMessage(errorMessage);
            setSnackbarOpen(true);
            // Revert the toggle on error
            setIsPortabilityOpted(!newValue);
        } finally {
            setIsUpdatingPortability(false);
        }
    };

    const callRnBitlyApi = async () => {
        try{
            const requestBody = {
                "itms_id": parseInt(prevRequestId || '0'),
                "lead_id": parseInt(leadId || '0'),
                "advisor_user_id": advisorUserId || 0,
                "sentType": sendType,
                "customer_email": email,
                "business_type": businessType
            };

            setOpenLinkPopup(false);
            setDocumentPopup(false);
            const response = await sendCustomerDirectCommunication!(requestBody);

            // Check if the response indicates success
            if (response?.data?.message) {
                setSnackbarSeverity('success');
                setSnackbarMessage(response.data.message || `${sendTypeDisplay} sent successfully!`);
                setSnackbarOpen(true);
            } else {
                setSnackbarSeverity('error');
                setSnackbarMessage(`Failed to send ${sendTypeDisplay}`);
                setSnackbarOpen(true);
            }
            
        } catch (err: any) {
            console.error("Error in send customer direct communication", err);
            const errorMessage = err?.message || `Failed to send ${sendTypeDisplay}`;
            setSnackbarSeverity('error');
            setSnackbarMessage(errorMessage);
            setSnackbarOpen(true);
        }
    };

    return (
        <div className="tools-panel">
            <h4 className="tools-title">TOOLS</h4>
            <div className="tools-icons">
                {/* Mark Disposition */}
                <Button
                    component="a"
                    href="javascript:void(0)"
                    disabled={true}
                    onClick={() => openDisposition()}
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textTransform: "none",
                        gap: "6px",
                        opacity: 0.5,
                        cursor: "not-allowed"
                    }}
                >
                    <img
                        src={markIcon}
                        alt="Disposition"
                        style={{
                            width: "70px",
                            height: "70px",
                            // opacity: isLeadClosedCurrently ? 0.5 : 1, // 👈 dull image too
                        }}
                    />
                </Button>
                {/* Share Link */}
                <Button
                    component="a"
                    href="javascript:void(0)"
                    onClick={() => setOpenLinkPopup(true)}
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textTransform: "none",
                        gap: "6px",
                    }}
                >
                    <img src={shareLinkIcon} alt="Share Link" style={{ width: "70px", height: "70px" }} />
                </Button>

                {/* Download */}
                <Button
                    component="a"
                    href="javascript:void(0)"
                    onClick={() => setDocumentPopup(true)}
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textTransform: "none",
                        gap: "6px",
                    }}
                >
                    <img src={downloadIcon} alt="Download" style={{ width: "70px", height: "70px" }} />
                </Button>

                {/* EMI */}
                <Button
                    component="a"
                    href="javascript:void(0)"
                    onClick={() => setEmiPopup(true)}
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textTransform: "none",
                        gap: "6px",
                        height:"82px"
                    }}
                >
                    <span style={{ 
                        width: "60px", 
                        height: "60px", 
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                        alignItems: "center", 
                        justifyContent: "center",
                    }}>
                        <img src={EMI} alt="Download" style={{ width: "24px", height: "24px" }} />
                        <span style={{fontSize:"10px",color:"#333846",fontWeight:"400"}}>EMI</span>
                    </span>
                </Button>

                {/* Portability */}
                <Button
                    component="a"
                    href="javascript:void(0)"
                    onClick={() => setPortabilityPopup(true)}
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textTransform: "none",
                        gap: "6px",
                        height:"82px"
                    }}
                >
                    <span style={{ 
                        width: "60px", 
                        height: "60px", 
                        display: "flex", 
                        flexDirection: "column",
                        gap: "4px",
                        alignItems: "center", 
                        justifyContent: "center",
                    }}>
                        <img src={PortingIcon} alt="Download" style={{ width: "24px", height: "24px" }} />
                        <span style={{fontSize:"10px",color:"#333846",fontWeight:"400"}}>Portability</span>
                    </span>
                </Button>
            </div>

            {/* Share Link Drawer */}
            <Drawer
                anchor="right"
                open={openLinkPopup}
                onClose={() => setOpenLinkPopup(false)}
                PaperProps={{
                    sx: {
                        width: 480,
                        padding: "16px",
                        borderRadius: "8px 0 0 8px",
                    },
                }}
            >
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600, fontFamily:"Poppins" }}>Link</h3>
                    <IconButton onClick={() => setOpenLinkPopup(false)} size="small">
                        <CloseIcon />
                    </IconButton>
                </div>

                {/* Table Header */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "12px 140px 12px 24px",
                        fontWeight: 600,
                        border: "1px solid #EAECF0",
                        background:"#F9FAFB",
                        borderRadius: "8px 8px 0px 0px"
                    }}
                >
                    <span style={{ fontFamily:"Poppins"}}>Name</span>
                    <span style={{ fontFamily:"Poppins"}}>Action</span>
                </div>

                {/* Links */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0px 24px",
                        border: "1px solid #EAECF0",
                        borderRadius: "0px 0px 8px 8px"
                    }}
                >
                    <span style={{ fontFamily:"Poppins"}}>{businessType === 'B2C' ? 'Payment Link' : 'Bitly link'}</span>
                    <div style={{ display: "flex", gap: "8px" }}>
                        {/* Show Open icon only for B2B */}
                        {businessType === 'B2B' && (
                            <Button
                                component="a"
                                href={bitlyUrl ? bitlyUrl : undefined}
                                target={bitlyUrl ? "_blank" : undefined}
                                rel="noopener noreferrer"
                                disabled={!bitlyUrl}
                                sx={{ opacity: bitlyUrl ? 1 : 0.5 }}
                            >
                                <img
                                    src={openIcon}
                                    alt="Open"
                                    style={{
                                        width: "70px",
                                        height: "70px",
                                        opacity: bitlyUrl ? 1 : 0.5,
                                    }}
                                />
                            </Button>
                        )}
                        <Button
                            onClick={() =>
                                handleOpenSendPopup(businessType === 'B2C' ? RENEWAL_SEND_TYPE.PAYMENT_LINK : RENEWAL_SEND_TYPE.BITLY_LINK, businessType === 'B2C' ? "Payment Link" : "Bitly Link")
                            }
                            disabled={businessType === 'B2B' && !bitlyUrl}
                            sx={{ opacity: (businessType === 'B2B' && !bitlyUrl) ? 0.5 : 1 }}
                        >
                            <img
                                src={sendIcon}
                                alt="Send"
                                style={{
                                    width: "70px",
                                    height: "70px",
                                    opacity: (businessType === 'B2B' && !bitlyUrl) ? 0.5 : 1,
                                }}
                            />
                        </Button>
                    </div>
                </div>
            </Drawer>

            {/* Document Drawer */}
            <Drawer
                anchor="right"
                open={documentPopup}
                onClose={() => setDocumentPopup(false)}
                PaperProps={{
                    sx: {
                        width: 480,
                        padding: "16px",
                        borderRadius: "8px 0 0 8px",
                    },
                }}
            >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600,fontFamily:"Poppins" }}>Link</h3>
                    <IconButton onClick={() => setDocumentPopup(false)} size="small">
                        <CloseIcon />
                    </IconButton>
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "12px 48px 12px 24px",
                        fontWeight: 600,
                        border: "1px solid #EAECF0",
                        background:"#F9FAFB",
                        borderRadius: "8px 8px 0px 0px"
                    }}
                >
                    <span style={{ fontFamily:"Poppins"}}>Document Name</span>
                    <span style={{ fontFamily:"Poppins"}}>Action</span>
                </div>

                {/* Renewal Notice */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0px 24px",
                        border: "1px solid #EAECF0",
                    }}
                >
                    <span style={{ fontFamily:"Poppins"}}>Renewal Notice</span>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <Button
                            onClick={() =>
                                handleOpenSendPopup(
                                    RENEWAL_SEND_TYPE.RENEWAL_NOTICE,
                                    "Renewal Notice"
                                )
                            }
                            disabled={!renewalDocUrl}
                            sx={{ opacity: renewalDocUrl ? 1 : 0.5 }}
                        >
                            <img
                                src={sendIcon}
                                alt="Send"
                                style={{ width: "70px", height: "70px" }}
                            />
                        </Button>
                        <Button
                            disabled={!renewalDocUrlLink}
                            onClick={() => setRenewalDocIframeOpen(true)}
                            sx={{ opacity: renewalDocUrlLink ? 1 : 0.5, minWidth: 70, minHeight: 70 }}
                        >
                            <img
                                src={viewIcon}
                                alt="View"
                                style={{ width: "70px", height: "70px" }}
                            />
                        </Button>
                    </div>
                </div>

                {/* Pyp Doc */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0px 24px",
                        border: "1px solid #EAECF0",
                        borderRadius: "0px 0px 8px 8px"
                    }}
                >
                    <span style={{ fontFamily:"Poppins"}}>Pyp Doc</span>
                    <Button
                        // disabled={!pypDocUrl || loadingPdf}
                        disabled={true}
                        onClick={handleViewPypDoc}
                        // sx={{ opacity: pypDocUrl ? 1 : 0.5, minWidth: 70, minHeight: 70 }}
                        sx={{ opacity: 0.5, minWidth: 70, minHeight: 70, cursor: "not-allowed" }}
                    >
                        {loadingPdf ? (
                            <CircularProgress size={24} />
                        ) : (
                            <img
                                src={viewIcon}
                                alt="View"
                                style={{ 
                                    width: "70px", 
                                    height: "70px",
                                    opacity: pypDocUrl ? 1 : 0.5
                                }}
                            />
                        )}
                    </Button>
                </div>
            </Drawer>

            {/* EMI Drawer - Only show for B2C */}
            {businessType === 'B2C' && (
                <Drawer
                    anchor="right"
                    open={emiPopup}
                    onClose={() => setEmiPopup(false)}
                    PaperProps={{
                        sx: {
                            width: 480,
                            padding: "16px",
                            borderRadius: "8px 0 0 8px",
                        },
                    }}
                >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                        <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600, fontFamily: "Poppins" }}>EMI</h3>
                        <IconButton onClick={() => setEmiPopup(false)} size="small">
                            <CloseIcon />
                        </IconButton>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "16px 24px",
                            border: "1px solid #EAECF0",
                            borderRadius: "8px",
                            background: "#F9FAFB",
                        }}
                    >
                        <span style={{ fontFamily: "Poppins", fontSize: "14px", fontWeight: 500 }}>No Cost EMI Opted</span>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={isEmiOpted}
                                    onChange={handleEmiToggle}
                                    disabled={isUpdatingEmi}
                                    color="primary"
                                />
                            }
                            label={isEmiOpted ? "Yes" : "No"}
                            labelPlacement="end"
                            sx={{
                                fontFamily: "Poppins",
                                "& .MuiFormControlLabel-label": {
                                    fontFamily: "Poppins",
                                    fontSize: "14px",
                                }
                            }}
                        />
                    </div>
                </Drawer>
            )}

            {/* Portability Drawer - Only show for B2C */}
            {businessType === 'B2C' && (
                <Drawer
                    anchor="right"
                    open={portabilityPopup}
                    onClose={() => setPortabilityPopup(false)}
                    PaperProps={{
                        sx: {
                            width: 480,
                            padding: "16px",
                            borderRadius: "8px 0 0 8px",
                        },
                    }}
                >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                        <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600, fontFamily: "Poppins" }}>Portability</h3>
                        <IconButton onClick={() => setPortabilityPopup(false)} size="small">
                            <CloseIcon />
                        </IconButton>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "16px 24px",
                            border: "1px solid #EAECF0",
                            borderRadius: "8px",
                            background: "#F9FAFB",
                        }}
                    >
                        <span style={{ fontFamily: "Poppins", fontSize: "14px", fontWeight: 500 }}>Portability Opted</span>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={isPortabilityOpted}
                                    onChange={handlePortabilityToggle}
                                    disabled={isUpdatingPortability}
                                    color="primary"
                                />
                            }
                            label={isPortabilityOpted ? "Yes" : "No"}
                            labelPlacement="end"
                            sx={{
                                fontFamily: "Poppins",
                                "& .MuiFormControlLabel-label": {
                                    fontFamily: "Poppins",
                                    fontSize: "14px",
                                }
                            }}
                        />
                    </div>
                </Drawer>
            )}

            {/* Send Popup (Dialog) */}
            <Dialog
                open={sendPopupOpen}
                onClose={() => setSendPopupOpen(false)}
                maxWidth="xs"
                fullWidth
                PaperProps={{
                    sx: {
                        position: "relative",
                        left: "-20px", // shift left by 20px
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        fontWeight: 600,
                        fontSize: "18px",
                        pr: 5,
                        position: "relative",
                        fontFamily:"Poppins",
                    }}
                >
                    Send {sendTypeDisplay}
                    <IconButton
                        onClick={() => setSendPopupOpen(false)}
                        size="small"
                        sx={{
                            position: "absolute",
                            right: 8,
                            top: 8,
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ display: "flex", flexDirection: "column", gap: "16px", mt: 1 ,fontFamily:"Poppins"}}>
                    <TextField
                        fullWidth
                        //label="Enter Email ID"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "#d32f2f",
                            "&:hover": { backgroundColor: "#b71c1c" },
                            borderRadius: "8px",
                            textTransform: "none",
                            fontFamily:"Poppins"
                        }}
                        onClick={() => {
                            callRnBitlyApi();
                            setSendPopupOpen(false);
                        }}
                    >
                        Send
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Renewal Notice iframe Dialog */}
            <Dialog
                open={renewalDocIframeOpen}
                onClose={() => setRenewalDocIframeOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: { height: "90vh" },
                }}
            >
                <DialogTitle sx={{ fontFamily: "Poppins", fontWeight: 600 }}>
                    Renewal Notice
                    <IconButton
                        onClick={() => setRenewalDocIframeOpen(false)}
                        size="small"
                        sx={{ position: "absolute", right: 8, top: 8 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 0, height: "100%" }}>
                    <iframe
                        src={renewalDocUrlLink}
                        width="100%"
                        height="100%"
                        style={{ border: "none" }}
                        title="Renewal Notice"
                    />
                </DialogContent>
            </Dialog>

            <Dialog
                open={!!pdfUrl}
                onClose={handleClose}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: { height: "90vh" },
                }}
            >
                <DialogTitle>
                    Policy Document
                    <IconButton
                        onClick={handleClose}
                        size="small"
                        sx={{ position: "absolute", right: 8, top: 8 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: 0, height: "100%" }}>
                    <iframe
                        src={`https://docs.google.com/gview?url=${encodeURIComponent(pdfUrl || '')}&embedded=true`}
                        width="100%"
                        height="100%"
                        style={{ border: "none" }}
                        title="Policy Document"
                    />
                </DialogContent>
            </Dialog>

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setSnackbarOpen(false)}
                    severity={snackbarSeverity}
                    sx={{ width: '100%',fontFamily:"Poppins" }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default ToolsPanel;

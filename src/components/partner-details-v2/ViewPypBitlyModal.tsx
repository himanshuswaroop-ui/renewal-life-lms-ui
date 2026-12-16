import React, { useEffect, useState } from "react";
import {
    Popover,
    Button,
    Divider,
    Snackbar,
    Alert,
    Box,
    CircularProgress,
} from "@mui/material";

interface ViewPypBitlyModalV2Props {
    anchorEl: HTMLElement | null;
    onClose: () => void;
    offlineInsurerLink?: string;
    loadingBitly?: boolean;
    pypDocPlainLink?: string;
}

const GOOGLE_DOCS_VIEWER_BASE = "https://docs.google.com/gview";

const buildViewerSrc = (pdfUrl: string): string => {
    const params = new URLSearchParams({
        url: pdfUrl,
        embedded: "true",
    });
    return `${GOOGLE_DOCS_VIEWER_BASE}?${params.toString()}`;
};

const ViewPypBitlyModal: React.FC<ViewPypBitlyModalV2Props> = ({
    anchorEl,
    onClose,
    offlineInsurerLink,
    loadingBitly,
    pypDocPlainLink,
}) => {
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [loadingPdf, setLoadingPdf] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");

    const open = Boolean(anchorEl);

    const handleViewPypDoc = async (): Promise<void> => {
        setPdfUrl(null);
        if (!pypDocPlainLink) return;
        setLoadingPdf(true);
        setPdfUrl(pypDocPlainLink);
        setLoadingPdf(false);
    };

    // Auto-open the PYP document when the modal is opened with a valid PYP URL.
    // This removes the extra click from the PartnerDetailsV2 flow while keeping
    // the existing UI/structure of this component intact.
    useEffect(() => {
        if (open && pypDocPlainLink && !pdfUrl && !loadingBitly) {
            setLoadingPdf(true);
            setPdfUrl(pypDocPlainLink);
            setLoadingPdf(false);
        }
    }, [open, pypDocPlainLink, pdfUrl, loadingBitly]);

    const handleClose = (): void => {
        setPdfUrl(null);
        setErrorMessage("");
        onClose();
    };

    return (
        <>
            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                        minWidth: pdfUrl ? 500 : 250,
                        boxShadow: "0px 4px 20px rgba(0,0,0,0.2)",
                        backgroundColor: "#f9f9f9",
                        p: 1,
                    },
                }}
            >
                {!pdfUrl ? (
                    <Box display="flex" flexDirection="column" gap={1}>
                        {/* View Bitly */}
                        <Button
                            variant="text"
                            disabled={!offlineInsurerLink || loadingBitly}
                            onClick={() => {
                                if (offlineInsurerLink)
                                    window.open(offlineInsurerLink, "_blank");
                            }}
                            sx={{
                                justifyContent: "flex-start",
                                color: offlineInsurerLink ? "#1A73E8" : "#999",
                                textTransform: "none",
                                fontFamily: "Poppins",
                            }}
                        >
                            {loadingBitly ? (
                                <CircularProgress size={18} />
                            ) : (
                                "View Bitly Link"
                            )}
                        </Button>
                        <Divider />
                        {/* View PYP Doc */}
                        <Button
                            variant="text"
                            disabled={!pypDocPlainLink || loadingBitly}
                            onClick={handleViewPypDoc}
                            sx={{
                                justifyContent: "flex-start",
                                color: "#1A73E8",
                                textTransform: "none",
                                fontFamily: "Poppins",
                            }}
                        >
                            {loadingBitly || loadingPdf ? <CircularProgress size={18} /> : "View PYP Doc"}
                        </Button>
                    </Box>
                ) : (
                    <Box sx={{ height: "90vh", width: "600px" }}>
                        <iframe
                            src={buildViewerSrc(pdfUrl)}
                            width="100%"
                            height="100%"
                            style={{ border: "none" }}
                            title="Policy Document"
                        />
                        <Box display="flex" justifyContent="space-between" mt={1}>
                            <Button onClick={handleClose} variant="outlined" sx={{ fontFamily: "Poppins" }}>
                                Close
                            </Button>
                        </Box>
                    </Box>
                )}
            </Popover>

            {/* Snackbar for error messages */}
            <Snackbar
                open={!!errorMessage}
                autoHideDuration={3000}
                onClose={() => setErrorMessage("")}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert
                    severity="error"
                    variant="filled"
                    onClose={() => setErrorMessage("")}
                    sx={{ width: "100%" }}
                >
                    {errorMessage}
                </Alert>
            </Snackbar>
        </>
    );
};

export default ViewPypBitlyModal;


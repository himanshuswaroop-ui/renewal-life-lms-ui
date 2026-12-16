import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton,
    Button,
    Box,
    Tooltip,
    CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import '../../css/components/rnPartnerActivity.css';
import type { ViewBitlyModalProps } from '../../types/partnerDetails';

const ViewBitlyModal: React.FC<ViewBitlyModalProps> = ({ open, onClose, offlineInsurerLink = "", loading }) => {
    const [copied, setCopied] = useState<boolean>(false);

    const handleCopy = (): void => {
        navigator.clipboard.writeText(offlineInsurerLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const renderOfflineInsurerLink = (): React.ReactElement => (
        <Box sx={{ textAlign: 'center', p: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                    mb: 2,
                    flexWrap: 'wrap'
                }}
            >
                <Tooltip title={copied ? "Copied!" : "Copy Link"} arrow>
                    <IconButton size="small" onClick={handleCopy}>
                        <ContentCopyIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>

            <Button
                variant="contained"
                color="primary"
                onClick={() => window.open(offlineInsurerLink, '_blank')}
            >
                Open Link
            </Button>
        </Box>
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            PaperProps={{ style: { borderRadius: 20, maxWidth: '560px' } }}
        >
            <DialogTitle
                className="activity-dialog-title"
                sx={{ fontSize: 24, fontWeight: 600 }}
            >
                View Bitly
                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{ position: 'absolute', right: '30px' }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent className="activity-dialog-content">
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : offlineInsurerLink ? (
                    renderOfflineInsurerLink()
                ) : (
                    <Box sx={{ textAlign: 'center', p: 2, color: '#777' }}>
                        Bitly not present for this lead.
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default ViewBitlyModal;

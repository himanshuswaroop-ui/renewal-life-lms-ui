import React from 'react';
import {
    Dialog,
    IconButton,
    Box,
    Typography,
    Avatar,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { SalesHierarchyModalProps } from '../../types/partnerDetails';

// Mock DotsLoader component - this should be imported from actual elements
const DotsLoader: React.FC = () => (
    <Box sx={{ display: 'flex', gap: '4px' }}>
        <Box sx={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#333846', animation: 'pulse 1.5s infinite' }} />
        <Box sx={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#333846', animation: 'pulse 1.5s infinite 0.2s' }} />
        <Box sx={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#333846', animation: 'pulse 1.5s infinite 0.4s' }} />
    </Box>
);

interface HierarchyPerson {
    id: number;
    designation_id: number;
    designation_name: string;
    name: string;
    email: string;
    mobile?: string;
    initials?: string;
}

const SalesHierarchyModal: React.FC<SalesHierarchyModalProps> = ({ open, onClose, salesHierarchyData, loading }) => {
    const getDesignationName = (person: HierarchyPerson): string => {
        return person.designation_name || `Designation ${person.designation_id}`;
    };

    const getInitials = (name: string): string => {
        if (!name) return '';
        const names = name.trim().split(' ').filter(n => n.length > 0);
        if (names.length >= 2) {
            return (names[0][0] + names[names.length - 1][0]).toUpperCase();
        }
        return name[0]?.toUpperCase() || '';
    };

    const hierarchyData: HierarchyPerson[] = salesHierarchyData?.data || [];

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth={false}
            maxWidth={false}
            PaperProps={{
                className: 'sales-hierarchy-modal',
                sx: {
                    width: '483px',
                    height: 'auto',
                    minHeight: 'auto',
                    maxHeight: 'none',
                    margin: '0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    padding: '20px',
                    gap: '12px',
                    background: '#FFFFFF',
                    boxShadow: '0px 0px 48px rgba(0, 0, 0, 0.12)',
                    borderRadius: '16px'
                }
            }}
        >
            {/* Header Section */}
            <Box
                className="sales-hierarchy-header"
                sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    padding: '0px',
                    gap: '10px',
                    width: '100%',
                    height: '28px',
                    flex: 'none',
                    order: 0,
                    alignSelf: 'stretch',
                    flexGrow: 0
                }}
            >
                <Typography
                    className="sales-hierarchy-title"
                    sx={{
                        width: '119px',
                        height: '28px',
                        fontFamily: 'Poppins',
                        fontStyle: 'normal',
                        fontWeight: 600,
                        fontSize: '15px',
                        lineHeight: '27px',
                        color: '#333846',
                        flex: 'none',
                        order: 0,
                        flexGrow: 0,
                        whiteSpace:'nowrap'
                    }}
                >
                    Sales Hierarchy
                </Typography>

                <IconButton
                    onClick={onClose}
                    className="sales-hierarchy-close-btn"
                    sx={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '32px',
                        flex: 'none',
                        order: 1,
                        flexGrow: 0,
                        padding: 0,
                        transition: 'background-color 0.2s ease',
                        '&:hover': {
                            backgroundColor: 'rgba(51, 56, 70, 0.04)'
                        }
                    }}
                >
                    <CloseIcon
                        className="sales-hierarchy-close-icon"
                        sx={{
                            fontSize: '16px',
                            color: '#333846'
                        }}
                    />
                </IconButton>
            </Box>

            {/* Content Section */}
            <Box
                className="sales-hierarchy-content"
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '0px',
                    gap: '12px',
                    width: '100%',
                    height: 'auto',
                    minHeight: 'auto',
                    flex: 'none',
                    order: 1,
                    flexGrow: 0,
                    overflow: 'visible'
                }}
            >
                {loading ? (
                    <Box
                        className="sales-hierarchy-loading"
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '200px',
                            width: '100%'
                        }}
                    >
                        <DotsLoader />
                    </Box>
                ) : hierarchyData.length > 0 ? (
                    hierarchyData.map((person: HierarchyPerson, index: number) => {
                        const designationName = getDesignationName(person);

                        return (
                            <React.Fragment key={person.id}>
                                <Box
                                    className="sales-hierarchy-entry"
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'row',
                                        alignItems: 'flex-end',
                                        padding: '0px',
                                        gap: '12px',
                                        width: '443px',
                                        height: '68px',
                                        flex: 'none',
                                        order: 0,
                                        alignSelf: 'stretch',
                                        flexGrow: 0
                                    }}
                                >
                                    {/* Avatar */}
                                    <Box
                                        className="sales-hierarchy-avatar"
                                        sx={{
                                            width: '48px',
                                            height: '48px',
                                            flex: 'none',
                                            order: 0,
                                            flexGrow: 0,
                                            position: 'relative'
                                        }}
                                    >
                                        <Avatar
                                            sx={{
                                                position: 'absolute',
                                                width: '48px',
                                                height: '48px',
                                                left: '0px',
                                                top: '-5px',
                                                background: 'linear-gradient(141.81deg, #FDF4EA 0%, #F2BF82 137.58%)',
                                                borderRadius: '88px',
                                                fontFamily: 'Poppins',
                                                fontStyle: 'normal',
                                                fontWeight: 600,
                                                fontSize: '20px',
                                                lineHeight: '150%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                textAlign: 'center',
                                                color: '#AA6B22'
                                            }}
                                        >
                                            {person.initials || getInitials(person.name)}
                                        </Avatar>
                                    </Box>

                                    {/* Content */}
                                    <Box
                                        className="sales-hierarchy-entry-content"
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-start',
                                            padding: '0px',
                                            gap: '4px',
                                            width: '279px',
                                            height: '68px',
                                            flex: 'none',
                                            order: 1,
                                            flexGrow: 0
                                        }}
                                    >
                                        {/* Role */}
                                        <Typography
                                            className="sales-hierarchy-role"
                                            sx={{
                                                width: '279px',
                                                height: '20px',
                                                fontFamily: 'Poppins',
                                                fontStyle: 'normal',
                                                fontWeight: 400,
                                                fontSize: '13px',
                                                lineHeight: '150%',
                                                color: 'rgba(51, 56, 70, 0.7)',
                                                flex: 'none',
                                                order: 0,
                                                flexGrow: 0,
                                                margin: 0
                                            }}
                                        >
                                            {designationName}
                                        </Typography>

                                        {/* Name */}
                                        <Typography
                                            className="sales-hierarchy-name"
                                            sx={{
                                                height: '20px',
                                                fontFamily: 'Poppins',
                                                fontStyle: 'normal',
                                                fontWeight: 600,
                                                fontSize: '13px',
                                                lineHeight: '150%',
                                                color: '#333846',
                                                flex: 'none',
                                                order: 1,
                                                flexGrow: 0,
                                                margin: 0
                                            }}
                                        >
                                            {person.name}
                                        </Typography>

                                         {/* Email and Mobile in horizontal layout */}
                                         <Box
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                gap: '12px',
                                                width: '100%',
                                                height: '20px',
                                                flex: 'none',
                                                order: 2,
                                                flexGrow: 0,
                                                margin: 0
                                            }}
                                        >
                                            {/* Email */}
                                            <Typography
                                                className="sales-hierarchy-email"
                                                sx={{
                                                    fontFamily: 'Poppins',
                                                    fontStyle: 'normal',
                                                    fontWeight: 400,
                                                    fontSize: '13px',
                                                    lineHeight: '150%',
                                                    color: '#333846',
                                                    margin: 0
                                                }}
                                            >
                                                {person.email}
                                            </Typography>
                                             {/* Mobile Number (if available) */}
                                             {person.mobile && (
                                                <Typography
                                                    className="sales-hierarchy-mobile"
                                                    sx={{
                                                        fontFamily: 'Poppins',
                                                        fontStyle: 'normal',
                                                        fontWeight: 400,
                                                        fontSize: '13px',
                                                        lineHeight: '150%',
                                                        color: '#333846',
                                                        margin: 0
                                                    }}
                                                >
                                                    {person.mobile}
                                                </Typography>
                                            )}
                                        </Box>

                                    </Box>
                                </Box>

                                {/* Divider (except for last item) */}
                                {index < hierarchyData.length - 1 && (
                                    <Box
                                        className="sales-hierarchy-divider"
                                        sx={{
                                            width: '100%',
                                            height: '1px',
                                            background: 'rgba(51, 56, 70, 0.1)',
                                            flex: 'none',
                                            alignSelf: 'stretch',
                                            flexGrow: 0
                                        }}
                                    />
                                )}
                            </React.Fragment>
                        );
                    })
                ) : (
                    <Box
                        className="sales-hierarchy-empty"
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: '200px',
                            textAlign: 'center',
                            width: '100%'
                        }}
                    >
                        <Typography
                            className="sales-hierarchy-empty-text"
                            sx={{
                                fontSize: '18px',
                                color: '#666',
                                fontStyle: 'italic'
                            }}
                        >
                            No sales hierarchy found for the partner
                        </Typography>
                    </Box>
                )}
            </Box>
        </Dialog>
    );
};

export default SalesHierarchyModal;

import React from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TablePagination,
    Checkbox,
    Tooltip,
    IconButton,
} from '@mui/material';
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DescriptionIcon from '@mui/icons-material/Description';
import type { LeadRow } from '../../types/partnerDetails';

interface PartnerDetailsTableProps {
    // Data props
    leadRows: LeadRow[];
    leadTotal: number;
    selectedLeads: number[];
    
    // Pagination props
    page: number;
    rowsPerPage: number;
    onPageChange: (event: unknown, newPage: number) => void;
    onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    
    // Selection props
    onSelectAllLeads: (checked: boolean) => void;
    onSelectLead: (leadId: number, checked: boolean) => void;
    
    // Action props
    onViewActivity: (leadId: number, policyNo: string) => void;
    onViewQuotes: (url: string) => void;
    onViewMore: (e: React.MouseEvent<HTMLButtonElement>, row: LeadRow) => void;
}

const PartnerDetailsTable: React.FC<PartnerDetailsTableProps> = ({
    leadRows,
    leadTotal,
    selectedLeads,
    page,
    rowsPerPage,
    onPageChange,
    onRowsPerPageChange,
    onSelectAllLeads,
    onSelectLead,
    onViewActivity,
    onViewQuotes,
    onViewMore,
}) => {
    return (
        <>
            <Typography fontSize='17px' fontWeight='600' padding='16px 24px'>
                NOPs : {leadTotal}
            </Typography>

            {/* Lead Table */}
            <Paper variant="outlined" className="table-container">
                <Box sx={{ overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 1100 }}>
                        <TableHead className="table-head">
                            <TableRow>
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        color="primary"
                                        checked={selectedLeads.length === leadRows.length && leadRows.length > 0}
                                        indeterminate={
                                            selectedLeads.length > 0 && selectedLeads.length < leadRows.length
                                        }
                                        onChange={(e: any) => onSelectAllLeads(e.target.checked)}
                                    />
                                </TableCell>
                                <TableCell>Request ID</TableCell>
                                <TableCell>Customer Name</TableCell>
                                <TableCell>Policy Status</TableCell>
                                <TableCell>Policy No</TableCell>
                                <TableCell>Expiry</TableCell>
                                <TableCell>Disposition</TableCell>
                                <TableCell>Policy Type</TableCell>
                                <TableCell>Insurer</TableCell>
                                <TableCell>Plan</TableCell>
                                <TableCell>View Quotes</TableCell>
                                <TableCell>Sum Assured</TableCell>
                                <TableCell>Tenure</TableCell>
                                <TableCell>Pre Premium</TableCell>
                                <TableCell>Lead Step</TableCell>
                                <TableCell></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {leadRows.slice(0, rowsPerPage).map((row, index) => {
                                return (
                                    <React.Fragment key={index}>
                                        <TableRow hover>
                                            <TableCell padding="checkbox">
                                                <Checkbox
                                                    color="primary"
                                                    checked={selectedLeads.includes(row.lead_id)}
                                                    onChange={(e: any) => onSelectLead(row.lead_id, e.target.checked)}
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <Box>
                                                    <div>{row?.request_id || "--"}</div>
                                                    <div
                                                        style={{ color: "#1A73E8", cursor: "pointer", fontSize: "12px" }}
                                                        onClick={() => onViewActivity(row?.lead_id || 0, row?.policy_no || '')}
                                                    >
                                                        View Activity
                                                    </div>
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                <Box>
                                                    <div>{row?.customer_name || "--"}</div>
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                <Box>
                                                    <div>{row?.policy_status || "--"}</div>
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                <Box>
                                                    <div>{row?.policy_no || " --"}</div>
                                                </Box>
                                            </TableCell>

                                            <TableCell>{row?.expiry_date?.split("T")[0] || " --"}</TableCell>
                                            <TableCell>{row?.disposition || "--"}</TableCell>
                                            <TableCell>{row?.policy_type || "--"}</TableCell>
                                            <TableCell>{row?.insurer_name || "--"}</TableCell>
                                            <TableCell>{row?.plan_name || "--"}</TableCell>
                                            <TableCell>
                                                <Tooltip title="View Quotes">
                                                    <IconButton
                                                        onClick={() => {
                                                            if (row?.lead_step_url) {
                                                                onViewQuotes(row.lead_step_url);
                                                            }
                                                        }}
                                                    >
                                                        <DescriptionIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                            <TableCell>{row?.sum_assured ?? "--"}</TableCell>
                                            <TableCell>{row?.tenure ?? "--"}</TableCell>
                                            <TableCell>{row?.pre_premium || row?.previous_premium || "--"}</TableCell>
                                            <TableCell>{row?.lead_step_name || "--"}</TableCell>
                                            <TableCell align="right">
                                                <Tooltip title="View More" arrow>
                                                    <IconButton
                                                        onClick={(e: any) => onViewMore(e, row)}
                                                    >
                                                        <MoreVertIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                );
                            })}
                        </TableBody>
                    </Table>
                    <TablePagination
                        component="div"
                        count={leadTotal}
                        page={page}
                        onPageChange={onPageChange}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={onRowsPerPageChange}
                    />
                </Box>
            </Paper>
        </>
    );
};

export default PartnerDetailsTable;

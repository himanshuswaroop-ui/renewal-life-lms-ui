/**
 * Used for B2C customer details; can be reused for B2B later.
 * Same API as CustomerDispositionModal; different layout only.
 */
import { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Typography,
    Box,
    IconButton,
    CircularProgress,
    Snackbar,
    Alert,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
    MARK_DISPOSITION_COMMENT_MAX_LENGTH,
    MARK_DISPOSITION_PICK_HOUR_START,
    MARK_DISPOSITION_PICK_HOUR_END,
} from "../../constants/appConfig";
import { getCustomerDispositionsForStage } from "../../constants/dispositionConstants";
import { useAppSelector } from "../../app/hooks";
import type {
    MarkDispositionDisposition,
    MarkDispositionSubDisposition,
    MarkDispositionModalProps,
} from "../../types/markDisposition";
import { useCustomerDetailsB2C } from "../../hooks/useCustomerDetailsB2C";
import "../../css/components/markDispositionModal.css";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];

/** Format date and time in IST as "YYYY-MM-DD HH:mm:00" (24-hour) for fetch-booked-slots API */
function formatDateTimeIST(date: Date, hour: number, minute: number = 0): string {
    const formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    });
    const parts = formatter.formatToParts(date);
    const year = parts.find((p) => p.type === "year")?.value ?? "";
    const month = parts.find((p) => p.type === "month")?.value ?? "";
    const day = parts.find((p) => p.type === "day")?.value ?? "";
    const h = String(hour).padStart(2, "0");
    const m = String(minute).padStart(2, "0");
    return `${year}-${month}-${day} ${h}:${m}:00`;
}

/** 5-minute slot offsets for an hour: 0, 5, 10, ..., 55 */
const FIVE_MIN_SLOTS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

/** Add 5 minutes to a slot time string in "YYYY-MM-DD HH:mm:00" format */
function addFiveMinutesToSlot(slotTime: string): string {
    const [datePart, timePart] = slotTime.split(" ");
    const [h, m] = timePart.split(":").map(Number);
    const totalMinutes = h * 60 + m + 5;
    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = totalMinutes % 60;
    return `${datePart} ${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}:00`;
}

/** Check if a 5-minute slot window [slotTime, slotTime+5min) overlaps any booked event */
function isSlotBooked(slotTime: string, events: Array<{ startTime: string; endTime: string }>): boolean {
    const slotEnd = addFiveMinutesToSlot(slotTime);
    return events.some((ev) => slotTime < ev.endTime && ev.startTime < slotEnd);
}

function formatHourLabel(hour: number): string {
    if (hour === 0) return "12:00 AM";
    if (hour === 12) return "12:00 PM";
    if (hour < 12) return `${hour}:00 AM`;
    return `${hour - 12}:00 PM`;
}

function formatTimeLabel(hour: number, minute: number): string {
    const h = hour % 24;
    const suffix = h >= 12 ? "PM" : "AM";
    const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const mm = String(minute).padStart(2, "0");
    return `${displayHour}:${mm} ${suffix}`;
}

/** Current hour (0–23) in IST. Used so today's pick-hour start is not in the past. */
function getCurrentHourIST(): number {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        hour12: false,
    }).formatToParts(new Date());
    const hourPart = parts.find((p) => p.type === "hour");
    return hourPart ? parseInt(hourPart.value, 10) : 0;
}

/** True if the given date is the same calendar day as now in IST. */
function isTodayIST(date: Date): boolean {
    const fmt = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    });
    return fmt.format(date) === fmt.format(new Date());
}

/** Current date-time in IST as "YYYY-MM-DD HH:mm:00" for comparing with slot times (past = disabled). */
function getCurrentDateTimeISTString(): string {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
    return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}:00`;
}

function getAvailabilityDates(weekOffset: number): Date[] {
    const dates: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() + weekOffset * 7);
    for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        dates.push(d);
    }
    return dates;
}

function getAvailabilityDayLabel(d: Date, today: Date): string {
    const isToday = d.toDateString() === today.toDateString();
    return isToday ? "Today" : DAY_LABELS[d.getDay()];
}

const mapApiDispositionToModal = (api: { dialerStatusId?: number; dialerStatusName?: string }): MarkDispositionDisposition => ({
    dialer_sub_status_id: api.dialerStatusId ?? 0,
    dialer_sub_status_name: api.dialerStatusName ?? "",
    status_name: api.dialerStatusName ?? "",
});

const mapApiSubDispositionToModal = (api: any): MarkDispositionSubDisposition => ({
    dialer_sub_sub_status_id: api.dialerSubStatusId ?? 0,
    dialer_sub_sub_status_name: api.dialerSubStatusName ?? "",
    status_name: api.dialerStatusName ?? "",
    sub_status_name: api.dialerSubStatusName ?? "",
    sub_sub_status_name: api.dialerSubStatusName ?? "",
    status_id: api.dialerStatusId,
    sub_status_id: api.dialerSubStatusId,
    sub_sub_status_id: api.dialerSubStatusId,
    dialer_status_name: api.dialerStatusName ?? "",
    dialer_sub_status_name_slug: api.dialerSubStatusName ?? "",
    dialer_sub_sub_status_name_slug: api.dialerSubStatusName ?? "",
    dialer_status_id: api.dialerStatusId,
    dialer_sub_status_id: api.dialerSubStatusId,
    priority: api.priority ?? 0,
    is_callback: api.isCallback ?? false,
    is_close_status: api.isCloseStatus ?? false,
    is_hot: api.isHot ?? false,
    is_booking_status: api.isBookingStatus ?? false,
    is_calender: api.isCalender ?? false,
    isRedial: api.isRedial ?? false,
});

const MarkDispositionModal: React.FC<MarkDispositionModalProps> = ({
    open,
    onClose,
    leadId,
    employeeCode,
    businessType,
    getLeadActivityDetails = () => {},
    stage: stageProp,
}) => {
    const { caseStage: caseStageB2C } = useAppSelector((state) => state.customerB2C);
    const { caseStage: caseStageB2B } = useAppSelector((state) => state.customerB2B);
    const caseStage = businessType === "B2C" ? caseStageB2C : caseStageB2B;
    const effectiveStage = stageProp ?? caseStage ?? undefined;

    const {
        fetchRenewalsSubDispositionList,
        markCustomerDisposition,
        bookedSlotsEvents,
        loadingBookedSlots,
        bookedSlotsError,
        fetchBookedSlots,
        clearBookedSlots,
    } = useCustomerDetailsB2C();
    const [disposition, setDisposition] = useState<MarkDispositionDisposition | "">("");
    const [subDisposition, setSubDisposition] = useState<MarkDispositionSubDisposition | "">("");
    const [comment, setComment] = useState("");
    const [dispositionList, setDispositionList] = useState<MarkDispositionDisposition[]>([]);
    const [subDispositionList, setSubDispositionList] = useState<MarkDispositionSubDisposition[]>([]);
    const [apiDispositionList, setApiDispositionList] = useState<any[]>([]);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [availabilityWeekOffset, setAvailabilityWeekOffset] = useState(0);
    const [selectedTimeSlot, setSelectedTimeSlot] = useState<number | null>(null);
    const [selectedMinuteSlot, setSelectedMinuteSlot] = useState<number | null>(null);

    useEffect(() => {
        if (!open) return;
        // Customer dispositions from constants, filtered by lead stage (stage >= apiStage)
        const allowed = getCustomerDispositionsForStage(effectiveStage);
        setDispositionList(allowed.map((d) => mapApiDispositionToModal({ dialerStatusId: d.dialerStatusId, dialerStatusName: d.dialerStatusName })));
        setApiDispositionList(allowed);
        setDisposition("");
        setSubDisposition("");
        setComment("");
        setSubDispositionList([]);
        setSelectedDate(null);
        setAvailabilityWeekOffset(0);
        setSelectedTimeSlot(null);
        setSelectedMinuteSlot(null);
        clearBookedSlots();
    }, [open, effectiveStage, clearBookedSlots]);

    useEffect(() => {
        if (!disposition || typeof disposition !== "object") {
            setSubDisposition("");
            setSubDispositionList([]);
            return;
        }
        setSubDisposition("");
        setSubDispositionList([]);
        setSelectedDate(null);
        setAvailabilityWeekOffset(0);
        setSelectedTimeSlot(null);
        setSelectedMinuteSlot(null);
        clearBookedSlots();
        const apiDisposition = apiDispositionList.find(
            (api) => api.dialerStatusId === disposition.dialer_sub_status_id
        );
        if (apiDisposition?.dialerId != null) {
            fetchRenewalsSubDispositionList(apiDisposition.dialerId, disposition.dialer_sub_status_id)
                .then((res) => {
                    if (Array.isArray(res)) {
                        setSubDispositionList(res.map(mapApiSubDispositionToModal));
                    }
                })
                .catch(() => setSubDispositionList([]));
        }
    }, [disposition, apiDispositionList, fetchRenewalsSubDispositionList, clearBookedSlots]);

    useEffect(() => {
        const sub = subDisposition && typeof subDisposition === "object" ? subDisposition as MarkDispositionSubDisposition : null;
        if (sub?.is_calender) {
            setSelectedDate((prev) => prev || new Date(new Date().setHours(0, 0, 0, 0)));
        } else {
            setSelectedDate(null);
            setSelectedTimeSlot(null);
            setSelectedMinuteSlot(null);
            clearBookedSlots();
        }
    }, [subDisposition, clearBookedSlots]);

    useEffect(() => {
        if (!selectedDate) {
            setSelectedTimeSlot(null);
            setSelectedMinuteSlot(null);
            clearBookedSlots();
        }
    }, [selectedDate, clearBookedSlots]);

    const handleTimeSlotSelect = async (hour: number) => {
        setSelectedTimeSlot(hour);
        setSelectedMinuteSlot(null);
        if (!selectedDate || !employeeCode) return;
        const startTime = formatDateTimeIST(selectedDate, hour, 0);
        await fetchBookedSlots(startTime, employeeCode);
    };

    const handleSubmit = async () => {
        if (!disposition || typeof disposition !== "object" || !subDisposition || typeof subDisposition !== "object") {
            return;
        }
        const sub = subDisposition as MarkDispositionSubDisposition;
        let followupDatetime = "";
        if (sub.is_calender && selectedDate) {
            const hour = selectedTimeSlot ?? 9;
            const minute = selectedMinuteSlot ?? 0;
            const y = selectedDate.getFullYear();
            const m = String(selectedDate.getMonth() + 1).padStart(2, "0");
            const d = String(selectedDate.getDate()).padStart(2, "0");
            const h = String(hour).padStart(2, "0");
            const min = String(minute).padStart(2, "0");
            followupDatetime = `${y}-${m}-${d}T${h}:${min}:00`;
        }
        setIsSubmitting(true);
        try {
            await markCustomerDisposition({
                lead_id: leadId,
                business_type: businessType,
                agent_id: employeeCode,
                dialer_status_id: sub.dialer_status_id ?? 0,
                dialer_sub_status_id: sub.dialer_sub_status_id ?? 0,
                dialer_status_name: sub.dialer_status_name ?? "",
                dialer_sub_status_name: sub.dialer_sub_sub_status_name ?? "",
                comments: comment,
                call_type: "Outbound",
                call_connected_status: 0,
                call_datetime: new Date().toISOString(),
                is_hot: sub.is_hot ? 1 : 0,
                priority: sub.priority ?? 0,
                followup_datetime: followupDatetime,
                is_calender: sub.is_calender ? 1 : 0,
            });
            setSnackbarSeverity("success");
            setSnackbarMessage("Disposition marked successfully!");
            setSnackbarOpen(true);
            onClose();
            setDisposition("");
            setSubDisposition("");
            setComment("");
            setSelectedDate(null);
            setAvailabilityWeekOffset(0);
            setSelectedTimeSlot(null);
            setSelectedMinuteSlot(null);
            clearBookedSlots();
            getLeadActivityDetails();
        } catch (err) {
            console.error(err);
            setSnackbarSeverity("error");
            setSnackbarMessage("Failed to mark disposition.");
            setSnackbarOpen(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    const sub = subDisposition && typeof subDisposition === "object" ? subDisposition as MarkDispositionSubDisposition : null;
    const showAvailability = !!sub?.is_calender;
    const canSubmit =
        disposition && typeof disposition === "object" &&
        subDisposition && typeof subDisposition === "object" &&
        comment.trim().length > 0 &&
        (!showAvailability || (selectedDate != null && (selectedTimeSlot == null || selectedMinuteSlot != null))) &&
        !isSubmitting;

    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    const availabilityDates = getAvailabilityDates(availabilityWeekOffset);

    return (
        <>
            <Dialog
                open={open}
                onClose={() => {}}
                maxWidth={false}
                className="mark-disposition-dialog-root"
                PaperProps={{ className: "mark-disposition-dialog" }}
            >
                <DialogTitle className="mark-disposition-dialog-title" component="div">
                    Mark Disposition
                </DialogTitle>
                <DialogContent className="mark-disposition-dialog-content">
                    <Box className="mark-disposition-section" sx={{marginTop: "12px"}}>
                        <Typography variant="subtitle2" className="mark-disposition-section-title">
                            Select Disposition
                        </Typography>
                        <Box className="mark-disposition-chips">
                            {dispositionList.map((item) => (
                                <Button
                                    key={item.dialer_sub_status_id}
                                    variant="outlined"
                                    size="small"
                                    onClick={() => setDisposition(item)}
                                    className={
                                        disposition && typeof disposition === "object" &&
                                        disposition.dialer_sub_status_id === item.dialer_sub_status_id
                                            ? "mark-disposition-chip mark-disposition-chip--selected"
                                            : "mark-disposition-chip"
                                    }
                                >
                                    {item.dialer_sub_status_name}
                                </Button>
                            ))}
                        </Box>
                    </Box>

                    <Box className="mark-disposition-section">
                        <Typography variant="subtitle2" className="mark-disposition-section-title">
                            Select Sub Disposition
                        </Typography>
                        <Box className="mark-disposition-chips">
                            {subDispositionList.map((item) => (
                                <Button
                                    key={item.dialer_sub_sub_status_id}
                                    variant="outlined"
                                    size="small"
                                    onClick={() => setSubDisposition(item)}
                                    className={
                                        subDisposition && typeof subDisposition === "object" &&
                                        subDisposition.dialer_sub_sub_status_id === item.dialer_sub_sub_status_id
                                            ? "mark-disposition-chip mark-disposition-chip--selected"
                                            : "mark-disposition-chip"
                                    }
                                >
                                    {item.dialer_sub_sub_status_name}
                                </Button>
                            ))}
                        </Box>
                    </Box>

                    {showAvailability && (
                        <Box className="mark-disposition-section">
                            <Box className="mark-disposition-availability-header">
                                <Typography variant="subtitle2" className="mark-disposition-section-title">
                                    Availability
                                </Typography>
                                <Box className="mark-disposition-availability-arrows">
                                    <IconButton
                                        size="small"
                                        onClick={() => setAvailabilityWeekOffset((o) => Math.max(0, o - 1))}
                                        disabled={availabilityWeekOffset === 0}
                                        className="mark-disposition-availability-arrow"
                                        aria-label="Previous dates"
                                    >
                                        <ChevronLeftIcon />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        onClick={() => setAvailabilityWeekOffset((o) => o + 1)}
                                        className="mark-disposition-availability-arrow"
                                        aria-label="Next dates"
                                    >
                                        <ChevronRightIcon />
                                    </IconButton>
                                </Box>
                            </Box>
                            <Box className="mark-disposition-availability-dates">
                                {availabilityDates.map((d) => {
                                    const isSelected = selectedDate?.toDateString() === d.toDateString();
                                    return (
                                        <Button
                                            key={d.toISOString()}
                                            variant="outlined"
                                            size="small"
                                            onClick={() => setSelectedDate(d)}
                                            className={
                                                isSelected
                                                    ? "mark-disposition-date-chip mark-disposition-date-chip--selected"
                                                    : "mark-disposition-date-chip"
                                            }
                                        >
                                            <span className="mark-disposition-date-chip-label">
                                                <span className="mark-disposition-date-chip-day">{getAvailabilityDayLabel(d, todayDate)}</span>
                                                <span className="mark-disposition-date-chip-num">{d.getDate()}</span>
                                            </span>
                                        </Button>
                                    );
                                })}
                            </Box>
                        </Box>
                    )}

                    {showAvailability && selectedDate && (
                        <>
                            <Box className="mark-disposition-section">
                                <Typography variant="subtitle2" className="mark-disposition-section-title">
                                    Pick Hour
                                </Typography>
                                <Box className="mark-disposition-time-slots">
                                    {(() => {
                                        const pickStartHour = isTodayIST(selectedDate)
                                            ? getCurrentHourIST()
                                            : MARK_DISPOSITION_PICK_HOUR_START;
                                        const pickEndHour = MARK_DISPOSITION_PICK_HOUR_END;
                                        const hours = Array.from(
                                            { length: Math.max(0, pickEndHour - pickStartHour + 1) },
                                            (_, i) => pickStartHour + i
                                        );
                                        return hours.map((hour) => {
                                            const isSelected = selectedTimeSlot === hour;
                                            return (
                                                <Button
                                                    key={hour}
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={() => handleTimeSlotSelect(hour)}
                                                    disabled={loadingBookedSlots}
                                                    sx={{ borderRadius: "20px" }}
                                                    className={
                                                        isSelected
                                                            ? "mark-disposition-chip mark-disposition-chip--selected mark-disposition-time-slot"
                                                            : "mark-disposition-chip mark-disposition-time-slot"
                                                    }
                                                >
                                                    {formatHourLabel(hour)}
                                                </Button>
                                            );
                                        });
                                    })()}
                                </Box>
                            </Box>
                            {selectedTimeSlot != null && (
                                <Box className="mark-disposition-section">
                                    {loadingBookedSlots ? (
                                        <Typography variant="body2" color="textSecondary">Loading slots...</Typography>
                                    ) : bookedSlotsError ? (
                                        <Box className="mark-disposition-slots-error">
                                            <Typography variant="body2" color="error">Could not load available slots.</Typography>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                onClick={() => handleTimeSlotSelect(selectedTimeSlot)}
                                                className="mark-disposition-retry-btn"
                                            >
                                                Retry
                                            </Button>
                                        </Box>
                                    ) : (
                                        <Box className="mark-disposition-time-slots mark-disposition-five-min-slots">
                                            {FIVE_MIN_SLOTS.map((minute) => {
                                                const slotTime = formatDateTimeIST(selectedDate, selectedTimeSlot, minute);
                                                const booked = isSlotBooked(slotTime, bookedSlotsEvents);
                                                const isPast = slotTime < getCurrentDateTimeISTString();
                                                const disabled = booked || isPast;
                                                const isSelected = selectedMinuteSlot === minute;
                                                return (
                                                    <Button
                                                        key={minute}
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => !disabled && setSelectedMinuteSlot(minute)}
                                                        disabled={disabled}
                                                        sx={{ borderRadius: "20px" }}
                                                        className={
                                                            disabled
                                                                ? "mark-disposition-chip mark-disposition-time-slot mark-disposition-slot-booked"
                                                                : isSelected
                                                                    ? "mark-disposition-chip mark-disposition-chip--selected mark-disposition-time-slot"
                                                                    : "mark-disposition-chip mark-disposition-time-slot"
                                                        }
                                                    >
                                                        {formatTimeLabel(selectedTimeSlot, minute)}
                                                    </Button>
                                                );
                                            })}
                                        </Box>
                                    )}
                                </Box>
                            )}
                        </>
                    )}

                    <Box className="mark-disposition-section">
                        <Typography variant="subtitle2" className="mark-disposition-section-title">
                            Add Comment
                        </Typography>
                        <TextField
                            placeholder="Write comment"
                            value={comment}
                            onChange={(e) => setComment(e.target.value.slice(0, MARK_DISPOSITION_COMMENT_MAX_LENGTH))}
                            multiline
                            rows={3}
                            fullWidth
                            size="small"
                            inputProps={{ maxLength: MARK_DISPOSITION_COMMENT_MAX_LENGTH }}
                            className="mark-disposition-comment-field"
                        />
                        <Typography variant="caption" className="mark-disposition-comment-count">
                            {comment.length}/{MARK_DISPOSITION_COMMENT_MAX_LENGTH} characters
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions className="mark-disposition-actions">
                    <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={!canSubmit}
                        className="mark-disposition-submit-btn"
                    >
                        {isSubmitting ? (
                            <CircularProgress size={20} />
                        ) : (
                            "Submit"
                        )}
                    </Button>
                </DialogActions>
            </Dialog>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert
                    onClose={() => setSnackbarOpen(false)}
                    severity={snackbarSeverity}
                    className="mark-disposition-snackbar-alert"
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </>
    );
};

export default MarkDispositionModal;
export type { MarkDispositionModalProps };

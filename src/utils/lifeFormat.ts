/**
 * Display helpers for Life policy fields. One place so every screen shows the same words.
 * Bucket names come from the API (LifePremiumRules): Upcoming, Grace, Lapsed, Paid, Lost.
 */

export const FREQUENCY_LABEL: Record<string, string> = {
    annual: "Yearly",
    half_yearly: "Half-yearly",
    quarterly: "Quarterly",
    monthly: "Monthly",
};

/** Short suffix for a premium amount, e.g. "₹1,620 / month". */
const FREQUENCY_PER: Record<string, string> = {
    annual: "year",
    half_yearly: "half-year",
    quarterly: "quarter",
    monthly: "month",
};

export const PRODUCT_LABEL: Record<string, string> = {
    term: "Term",
    ulip: "ULIP",
    endowment: "Endowment",
    whole_life: "Whole life",
    money_back: "Money back",
    pension: "Pension",
};

export const AUTO_DEBIT_LABEL: Record<string, string> = {
    active: "Active",
    not_registered: "Not set up",
    failed: "Failed",
};

export const POLICY_STATUS_LABEL: Record<string, string> = {
    in_force: "In force",
    grace: "In grace period",
    lapsed: "Lapsed",
    paid_up: "Paid-up",
    surrendered: "Surrendered",
};

/** Agent-facing name for each bucket. */
export const BUCKET_LABEL: Record<string, string> = {
    Upcoming: "Due soon",
    Grace: "In grace",
    Lapsed: "Lapsed",
    Paid: "Paid",
    Lost: "Lost",
};

/** Chip colours per bucket: background / text. */
export const BUCKET_COLORS: Record<string, { bg: string; fg: string }> = {
    Upcoming: { bg: "#e0ecff", fg: "#1e40af" },
    Grace: { bg: "#fff1d6", fg: "#8a4b00" },
    Lapsed: { bg: "#ffe0e3", fg: "#a1121f" },
    Paid: { bg: "#dcf5e7", fg: "#0f6b3b" },
    Lost: { bg: "#ececec", fg: "#444" },
};

export const label = (map: Record<string, string>, key?: string | null) =>
    (key && map[key]) || (key ? key.replace(/_/g, " ") : "--");

export const formatRupees = (value?: number | string | null) => {
    if (value === null || value === undefined || value === "") return "--";
    const n = Number(value);
    if (!Number.isFinite(n)) return "--";
    return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

/** Large amounts in lakhs / crores, e.g. ₹1.5 Cr, ₹6 L. */
export const formatCover = (value?: number | string | null) => {
    const n = Number(value);
    if (value === null || value === undefined || !Number.isFinite(n)) return "--";
    if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} Cr`;
    if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} L`;
    return formatRupees(n);
};

export const formatPremium = (amount?: number | string | null, frequency?: string | null) => {
    const money = formatRupees(amount);
    const per = frequency ? FREQUENCY_PER[frequency] : undefined;
    return money !== "--" && per ? `${money} / ${per}` : money;
};

/** "2026-12-25" -> "25 Dec 2026". */
export const formatDay = (ymd?: string | null) => {
    if (!ymd) return "--";
    const [y, m, d] = ymd.slice(0, 10).split("-").map(Number);
    if (!y || !m || !d) return ymd;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d} ${months[m - 1]} ${y}`;
};

/** Default due-date window for the customer listing: recent lapses and grace, plus the coming month. */
export const DEFAULT_DUE_WINDOW = { daysBack: 60, daysAhead: 30 };

export const getDefaultDueDateRange = () => {
    const ymd = (d: Date) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const today = new Date();
    const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - DEFAULT_DUE_WINDOW.daysBack);
    const to = new Date(today.getFullYear(), today.getMonth(), today.getDate() + DEFAULT_DUE_WINDOW.daysAhead);
    return { from: ymd(from), to: ymd(to) };
};

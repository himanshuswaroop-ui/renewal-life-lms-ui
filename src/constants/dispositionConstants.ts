/**
 * Customer-level disposition list and stage mapping.
 * Used on customer details (B2B/B2C) to avoid calling get-dialer-status-list API.
 * Sub-dispositions are still fetched via API when a disposition is selected.
 */

export interface CustomerDispositionItem {
    dialerId: number;
    dialerStatusId: number;
    dialerStatusName: string;
    stage: number;
}

/**
 * Life customer call outcomes with stage (1-5). IDs match the dialer_status rows seeded by the API
 * (scripts/local-db-setup.ts). Sub-outcomes are fetched from the API when an outcome is picked.
 */
export const CUSTOMER_DISPOSITIONS: CustomerDispositionItem[] = [
    { dialerId: 3, dialerStatusId: 12, dialerStatusName: "Premium Paid", stage: 5 },
    { dialerId: 3, dialerStatusId: 13, dialerStatusName: "Will Pay", stage: 4 },
    { dialerId: 3, dialerStatusId: 14, dialerStatusName: "Connected", stage: 3 },
    { dialerId: 3, dialerStatusId: 15, dialerStatusName: "Not Connected", stage: 2 },
    { dialerId: 3, dialerStatusId: 16, dialerStatusName: "Not Interested", stage: 5 },
    { dialerId: 3, dialerStatusId: 17, dialerStatusName: "Not Workable", stage: 5 },
    { dialerId: 3, dialerStatusId: 18, dialerStatusName: "NYC", stage: 1 },
];

/**
 * Returns dispositions allowed for the given lead stage.
 * Only dispositions with stage >= apiStage are shown.
 * @param apiStage Stage from get-lead-details/case-details API (1–5). Use 0 or omit when API doesn't return stage (shows all).
 */
export function getCustomerDispositionsForStage(apiStage: number | null | undefined): CustomerDispositionItem[] {
    const minStage = apiStage != null && apiStage >= 1 ? apiStage : 1; // 0 or missing → show all
    return CUSTOMER_DISPOSITIONS.filter((d) => d.stage >= minStage);
}

export const API_URLS = {
    LIFE_LMS_API: {
        LOGIN_API: "/api/v1/user/login",
        ZOHO_LOGIN_API: "/api/v1/user/zoho-login",
        DEV_LOGIN_API: "/api/v1/user/dev-login",
        REFRESH_TOKEN_API: "/api/v1/user/refresh",
        LOGOUT_API: "/api/v1/user/logout",
        PARTNER_LISTING_API: "/api/v1/partner/listing",
        DISPOSITION_API: "/api/v1/disposition/get-dialer-status-list",
        SUB_DISPOSITION_API: "/api/v1/disposition/get-dialer-sub-status-list",
        GET_USER_LIST_API: "/api/v1/user/list",
        PARTNER_FOLLOWUP_API: "/api/v1/disposition/followup",
        PARTNER_CASES_API: "/api/v1/leads/partner-cases",
        CUSTOMER_CALL_SUMMARY_API: "/api/v1/leads/customer-call-summary",
        ACTIVITY_API: "/api/v1/activity/get-activity",
        BITLY_PYP_DOC_URL_API: "/api/v1/leads/view-bitly-pyp-doc",
        PARTNER_CASE_DETAILS_API: "/api/v1/partner/case-details",
        PARTNER_CALL_DETAILS_API: "/api/v1/partner/call-details",
        MARK_LEAD_DISPOSITION_API: "/api/v1/disposition/mark-lead-disposition",
        MARK_DISPOSITION_API: "/api/v1/disposition/mark-disposition",
        SEND_PARTNER_BASE_API: "/api/v1/communication/send-partner-base",
        SEND_PARTNER_BITLY_RN_API: "/api/v1/communication/send-partner-bitly-and-rn",
        WHATSAPP_REDIRECT_API: "/api/v1/whatsapp/create-and-assign-gcare",
        PARTNER_CLICK_TO_CALL_API: "/api/v1/dialer/click-to-call",
        PARTNER_ALTERNATE_CLICK_TO_CALL_API: "/api/v1/dialer/partner-alternate-click-to-call",
        CHECK_DEALER_EXISTS_API: "/api/v1/partner/partner-exists",
        ACTIVITY_COMMENT_API: "/api/v1/activity/advisor-comments",
        GET_SALES_HIERARCHY_API: "/api/v1/partner/get-sales-hierarchy",
        CUSTOMER_LISTING_API: "/api/v1/leads/list",
        CUSTOMER_LEAD_DETAILS_API: "/api/v1/leads/customer-lead-details",
        CUSTOMER_CALL_DETAILS_API: "/api/v1/leads/customer-call-details",
        POLICY_DETAILS_API: "/api/v1/leads/get-policy-details",
        SEND_CUSTOMER_BITLY_AND_RN_API: "/api/v1/communication/send-customer-bitly-and-rn",
        MARK_CUSTOMER_DISPOSITION_API: "/api/v1/disposition/mark-customer-disposition",
        FETCH_BOOKED_SLOTS_API: "/api/v1/disposition/fetch-booked-slots",
        CHECK_LEAD_EXISTS_API: "/api/v1/leads/lead-exists",
        LEAD_ASSIGNMENT_API: "/api/v1/leads/lead-assignment",
        CUSTOMER_CLICK_TO_CALL_API: "/api/v1/dialer/customer-click-to-call",
        UPLOAD_LIST_ID: "/api/v1/uploader/list-ids-uploader",
        UPDATE_LEAD_LMW_API: "/api/v1/leads/update-lead-lmw",
        ENABLE_RENEWAL_PORTING_API: "/api/v1/leads/enable-renewal-porting",
        BOT_DETAILS_API: "/api/v1/voicebot/bot-details",
        PARTNER_ALTERNATE_CONTACT_DETAILS_API: "/api/v1/partner/alternate-contact-details",
        SET_UNSET_DEFAULT_MOBILE_API: "/api/v1/partner/set-unset-default-mobile",
    },
};

export const ROLE_TYPES_MAPPING = {
    ADMIN: "admin",
    ADVISOR: "advisor",
    SALES: "sales",
    ADVISOR_PARTNER: "advisor_partner",
    ADVISOR_CUSTOMER: "advisor_customer",
    ADVISOR_CUSTOMER_B2B: "advisor_customer_b2b",
    ADVISOR_CUSTOMER_B2C: "advisor_customer_b2c",
};

export const LIMIT_TYPES_MAPPING = {
    LIMIT_10: 10,
    LIMIT_50: 50,
    LIMIT_100: 100,
    LIMIT_200: 200,
};

export const EXPIRY_DATE_TYPES_MAPPING = [
    { value: "Today", label: "Due today" },
    { value: "In 3 Days", label: "Due in 3 days" },
    { value: "In 7 Days", label: "Due in 7 days" }
];

export const RAG_FILTER_TYPES_MAPPING = [
    { value: "Red", label: "Red" },
    { value: "Amber", label: "Amber" },
    { value: "Green", label: "Green" },
];

export const DISPOSITION_TYPES_MAPPING = {
    "PARTNER_CASE_LEVEL": "PARTNER_CASE_LEVEL",
    "PARTNER_LEVEL": "PARTNER_LEVEL",
    "CUSTOMER_LEVEL": "CUSTOMER_LEVEL",
};

export const USER_ROLE_NAME_MAPPING = {
    "ADMIN": 'Admin',
    "SALES": 'Sales',
    "ADVISOR": 'Advisor',
    "ADVISOR_PARTNER": "Advisor_Partner",
    "ADVISOR_CUSTOMER": "Advisor_Customer",
    "ADVISOR_CUSTOMER_B2B": "Advisor_Customer_B2B",
    "ADVISOR_CUSTOMER_B2C": "Advisor_Customer_B2C",
}

export const FOLLOW_TYPE_MAPPING = {
    "PARTNER": 'partner',
    "CUSTOMER": 'customer',
}

export const PRODUCTS_MAPPING = {
    name: {
        motor: 'motor'
    }
};

export const BUSINESS_MAPPING = {
    name: {
        B2B: 'B2B',
        B2C: 'B2C'
    }
};

export const POLICY_TYPE_MAPPING: Record<string, string> = {
    comprehensive: 'Comprehensive',
    third_party: 'Third Party',
    zero_dep: 'Zero Depreciation'
};

export const RENEWALS_PARTNER_PAGE_BUCKET = {
    UPCOMING: 'upcoming',
    LOST: 'lost',
    RENEWED: 'renewed',
    GRACE: 'grace',
    ALL: 'all',
};

export const LEAD_STATUS = {
    CLOSED: 0,
    OPEN: 1
};

export const RENEWAL_LEAD_STATUS_TYPE = {
    RENEWED: 'renewed',
    MISSED: 'missed',
    UPCOMING: 'upcoming'
};

export const ROLE_ID = {
    RENEWAL_ADVISOR: 2
};

export const RENEWAL_SEND_TYPE = {
    BITLY_LINK: 'BITLY_LINK',
    RENEWAL_NOTICE: 'RENEWAL_NOTICE',
    PAYMENT_LINK: "PAYMENT_LINK"
};

export const ROLES_MAPPING: Record<number, string> = {
    1: 'admin',
    2: 'advisor',
    3: 'sales',
    4: 'advisor_partner',
    5: 'advisor_customer',
    6: 'advisor_customer_b2b',
    7: 'advisor_customer_b2c',
};

export const VEHICLE_CATEGORY: Record<string, string> = {
    'CAR': 'Car',
    'BIKE': 'Bike',
    'COMMERCIAL': 'Commercial Vehicle',
    'TWO_WHEELER': 'Two Wheeler',
    'FOUR_WHEELER': 'Four Wheeler'
};

export const PARNTER_LEAD_STATUS_MAPPING: Record<string, string> = {
    ALL: "ALL",
    OPEN: "OPEN",
    CLOSED: "CLOSED",
    BOOKING_PENDING: "BOOKING_PENDING",
};

export const PERMISSIONS_MAPPING = {
    "LIST_PARTNER": "list_partner",
    "PARTNER_LEADS": "partner_leads",
    "CUSTOMER_LEADS_B2B": "customer_leads_b2b",
    "CUSTOMER_LEADS_B2C": "customer_leads_b2c",
    "CUSTOMER_LEADS": "customer_leads",
    "UPLOADER": "uploader",
    "LIST_ID_UPLOADER": "list_id_uploader"
};

/** Socket.IO namespace for real-time followup updates (NestJS backend) */
export const FOLLOWUP_SOCKET_NAMESPACE = "/followups";

/** Routes where followup socket is connected (customer B2C + customer B2B) */
export const FOLLOWUP_SOCKET_ROUTES = [
    "/customer-listing-b2c",
    "/customer-details-b2c",
    "/customer-listing-b2b",
    "/customer-details-b2b",
] as const;

/** Role names that can see followups; socket connects only for these (advisor-type roles). Values match user.roleName (case-insensitive). */
export const FOLLOWUP_SOCKET_ADVISOR_ROLES = [
    USER_ROLE_NAME_MAPPING.ADVISOR,
    USER_ROLE_NAME_MAPPING.ADVISOR_PARTNER,
    USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER,
    USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2B,
    USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2C,
] as const;

/** Mark Disposition modal: max characters for comment field */
export const MARK_DISPOSITION_COMMENT_MAX_LENGTH = 300;

/** Mark Disposition Pick Hour: 9 AM to 9 PM (hours 9–21) */
export const MARK_DISPOSITION_PICK_HOUR_START = 9;
export const MARK_DISPOSITION_PICK_HOUR_END = 21;

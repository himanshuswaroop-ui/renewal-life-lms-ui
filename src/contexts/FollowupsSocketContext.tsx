/**
 * Real-time followups: Socket.IO context for the /followups namespace.
 * Connects when the user is on a followup route (e.g. customer B2C listing/details);
 * listens for followups_changed and triggers refetch of the matching list; disconnects on leave or logout.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import { io, type Socket } from "socket.io-client";
import {
  FOLLOWUP_SOCKET_NAMESPACE,
  FOLLOWUP_SOCKET_ROUTES,
  FOLLOWUP_SOCKET_ADVISOR_ROLES,
} from "../constants/appConfig";
import authService from "../services/authService";

/** Payload emitted by the backend on followups_changed (e.g. followup_type: "customer", business_type: "B2C"). */
export type FollowupsChangedPayload = {
  followup_type: string;
  business_type: string;
};

type RefetchFn = () => Promise<void>;

type FollowupsSocketContextValue = {
  registerRefetch: (
    followupType: string,
    businessType: string,
    refetch: RefetchFn
  ) => void;
  unregisterRefetch: (followupType: string, businessType: string) => void;
};

const FollowupsSocketContext = createContext<FollowupsSocketContextValue | null>(
  null
);

/** Same base URL as REST API (from env). */
function getSocketBaseUrl(): string {
  const base = import.meta.env.VITE_RN_HEALTH_LMS_API_URL;
  if (!base) return "";
  return base.replace(/\/$/, "");
}

/** Map key for refetch callbacks: e.g. "customer:B2C". */
function refetchKey(followupType: string, businessType: string): string {
  return `${followupType}:${businessType}`;
}

/** True if the stored user has an advisor role that can see followups. */
function isAdvisorWithFollowups(): boolean {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return false;
    const user = JSON.parse(raw) as { roleName?: string };
    const role = (user?.roleName ?? "").toLowerCase();
    return (FOLLOWUP_SOCKET_ADVISOR_ROLES as readonly string[]).some(
      (r) => r.toLowerCase() === role
    );
  } catch {
    return false;
  }
}

/** Provider: connects to /followups when on a followup route, exposes register/unregister refetch. */
export function FollowupsSocketProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const socketRef = useRef<Socket | null>(null);
  const refetchMapRef = useRef<Map<string, RefetchFn>>(new Map());

  /** Register a refetch for (followupType, businessType); called by e.g. FollowUpSection on mount. */
  const registerRefetch = useCallback(
    (followupType: string, businessType: string, refetch: RefetchFn) => {
      refetchMapRef.current.set(refetchKey(followupType, businessType), refetch);
    },
    []
  );

  /** Unregister refetch on unmount so we don't call stale callbacks. */
  const unregisterRefetch = useCallback(
    (followupType: string, businessType: string) => {
      refetchMapRef.current.delete(refetchKey(followupType, businessType));
    },
    []
  );

  // Connect when on a followup route; disconnect when leaving or when not logged in
  useEffect(() => {
    const baseUrl = getSocketBaseUrl();
    const token = authService.getToken();
    const hasUser = !!localStorage.getItem("user");
    const isAdvisor = isAdvisorWithFollowups();
    const isFollowupRoute = (FOLLOWUP_SOCKET_ROUTES as readonly string[]).includes(
      location.pathname
    );
    // Connect only for advisor roles, on a followup route, when logged in (token or refresh_token cookie)
    const shouldConnect = baseUrl && isFollowupRoute && isAdvisor && (token || hasUser);

    if (!shouldConnect) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current.removeAllListeners();
        socketRef.current = null;
      }
      return;
    }

    const socketUrl = `${baseUrl}${FOLLOWUP_SOCKET_NAMESPACE}`;
    const socket: Socket = io(socketUrl, {
      path: "/socket.io",
      withCredentials: true, // Send refresh_token cookie for cross-origin auth (backend can use cookie if access token expired)
      auth: token ? { token } : undefined,
      query: token ? { token } : undefined,
      extraHeaders: token ? { Authorization: `Bearer ${token}` } : undefined,
      transports: ["websocket", "polling"],
    });

    // On server emit: refetch the list for that (followup_type, business_type) and replace state
    socket.on("followups_changed", (payload: FollowupsChangedPayload) => {
      const key = refetchKey(
        payload.followup_type ?? "",
        payload.business_type ?? ""
      );
      const refetch = refetchMapRef.current.get(key);
      if (refetch) refetch().catch((err) => console.error("Followup refetch failed:", err));
    });

    socket.on("connect", () => {
      console.info("[Followups socket] Connected", socket.id ? `(id: ${socket.id})` : "");
    });
    socket.on("disconnect", (reason) => {
      console.info("[Followups socket] Disconnected", reason ? `(${reason})` : "");
    });
    socket.on("connect_error", (err) => {
      console.warn("[Followups socket] Connect error", err.message);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socket.removeAllListeners();
      socketRef.current = null;
    };
  }, [location.pathname]);

  const value: FollowupsSocketContextValue = {
    registerRefetch,
    unregisterRefetch,
  };

  return (
    <FollowupsSocketContext.Provider value={value}>
      {children}
    </FollowupsSocketContext.Provider>
  );
}

/** Use inside FollowupsSocketProvider; throws if used outside. */
export function useFollowupsSocket(): FollowupsSocketContextValue {
  const ctx = useContext(FollowupsSocketContext);
  if (!ctx) {
    throw new Error(
      "useFollowupsSocket must be used within FollowupsSocketProvider"
    );
  }
  return ctx;
}

/** Returns null when outside provider (e.g. on routes that don't use followups). Use in FollowUpSection. */
export function useFollowupsSocketOptional(): FollowupsSocketContextValue | null {
  return useContext(FollowupsSocketContext);
}

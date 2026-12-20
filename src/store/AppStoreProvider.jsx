import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { appReducer, makeActionEnvelope, migrateStoredState, STORE_SCHEMA_VERSION, STORE_STORAGE_KEY } from "./reducer.js";
import { createMockApi } from "../services/mockApi.js";

const AppStoreContext = createContext(null);

export function AppStoreProvider({ children }) {
  const { currentUser } = useAuth();
  const [state, dispatch] = useReducer(appReducer, undefined, () => migrateStoredState());
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const userId = currentUser?.id ?? null;
    if (state.currentActorId !== userId) dispatch({ type: "session/setActor", actorUserId: userId });
  }, [currentUser?.id, state.currentActorId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify({ ...state, currentActorId: null, schemaVersion: STORE_SCHEMA_VERSION }));
    } catch (error) {
      console.warn("CollabFlow demo data could not be saved in this browser.", error);
    }
  }, [state]);

  const runAction = useCallback((type, payload = {}) => {
    const currentState = stateRef.current;
    const envelope = makeActionEnvelope(currentState, type, payload, currentState.currentActorId);
    const result = appReducer(currentState, envelope);
    // Keep synchronous callers consistent when they dispatch multiple related
    // mutations in one event, while React still owns the actual reducer state.
    stateRef.current = result;
    dispatch(envelope);
    switch (type) {
      case "campaign/create": return result.campaigns[0];
      case "campaign/update":
      case "campaign/status": return result.campaigns.find((item) => item.id === Number(payload.id));
      case "creator/update": return result.creators.find((item) => item.id === Number(payload.id));
      case "brand/update": return result.brands.find((item) => item.id === Number(payload.id));
      case "user/update":
      case "user/status": return result.users.find((item) => item.id === Number(payload.id));
      case "collaboration/invite": return result.collaborations[0];
      case "collaboration/respond": return result.collaborations.find((item) => item.id === Number(payload.id));
      case "collaboration/status": return result.collaborations.find((item) => item.id === Number(payload.id));
      case "deliverable/submit":
      case "deliverable/review":
      case "deliverable/comment": return result.deliverables.find((item) => item.id === Number(payload.id));
      case "notification/add": return result.notifications[0];
      case "notification/read": return result.notifications.find((item) => item.id === Number(payload.id));
      case "notification/readAll": return true;
      case "coupon/order": return result.orders[0];
      case "store/reset": return result;
      case "shortlist/toggle": return result.shortlist;
      default: return true;
    }
  }, []);

  const storeApi = useMemo(() => ({
    getState: () => stateRef.current,
    runAction,
    updateCreator: (id, updates) => runAction("creator/update", { id, updates }),
    updateBrand: (id, updates) => runAction("brand/update", { id, updates }),
    updateUser: (id, updates) => runAction("user/update", { id, updates }),
    setCollaborationStatus: (id, status) => runAction("collaboration/status", { id, status }),
  }), [runAction]);
  const api = useMemo(() => createMockApi(storeApi), [storeApi]);

  const value = useMemo(() => ({ state, dispatch, runAction, api }), [state, runAction, api]);
  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const value = useContext(AppStoreContext);
  if (!value) throw new Error("useAppStore must be used inside AppStoreProvider.");
  return value;
}

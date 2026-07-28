import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from "react";
import Purchases, { type CustomerInfo } from "react-native-purchases";
import {
  configurePurchases,
  isPro as computeIsPro,
  isPurchasesConfigured,
  isVipEmail,
  purchasePlan,
  restorePurchases,
  type Plan,
  type PurchaseOutcome,
} from "@/lib/purchases";
import { useSession } from "@/context/SessionProvider";

interface SubscriptionContextType {
  isPro: boolean;
  isReady: boolean;
  purchase: (plan: Plan) => Promise<PurchaseOutcome>;
  restore: () => Promise<boolean>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(
  undefined
);

export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user, isAuthenticated } = useSession();
  const [rcPro, setRcPro] = useState(false);
  const [isReady, setIsReady] = useState(!isPurchasesConfigured);
  const loggedInUserRef = useRef<string | null>(null);

  // VIP allowlist (VIP_ACCESS env) grants Pro for free, regardless of RC.
  const isVip = isAuthenticated && isVipEmail(user?.email);
  const isPro = rcPro || isVip;

  const syncProStatus = useCallback((pro: boolean) => {
    setRcPro(pro);
  }, []);

  // Configure once at mount and keep isPro live via the update listener.
  useEffect(() => {
    if (!isPurchasesConfigured) return;
    configurePurchases();

    const listener = (info: CustomerInfo) => syncProStatus(computeIsPro(info));
    Purchases.addCustomerInfoUpdateListener(listener);

    Purchases.getCustomerInfo()
      .then((info) => syncProStatus(computeIsPro(info)))
      .catch(() => {})
      .finally(() => setIsReady(true));

    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [syncProStatus]);

  // Tie purchases to the Better Auth user once known.
  useEffect(() => {
    if (!isPurchasesConfigured) return;
    if (isAuthenticated && user?.id) {
      if (loggedInUserRef.current === user.id) return;
      loggedInUserRef.current = user.id;
      Purchases.logIn(user.id)
        .then(async ({ customerInfo }) => {
          if (computeIsPro(customerInfo)) {
            syncProStatus(true);
            return;
          }
          try {
            const info = await restorePurchases();
            syncProStatus(computeIsPro(info));
          } catch {
            syncProStatus(false);
          }
        })
        .catch(() => {});
    } else if (!isAuthenticated && loggedInUserRef.current) {
      loggedInUserRef.current = null;
      Purchases.logOut()
        .then((info) => syncProStatus(computeIsPro(info)))
        .catch(() => {});
    }
  }, [isAuthenticated, user?.id, syncProStatus]);

  const purchase = useCallback(
    async (plan: Plan): Promise<PurchaseOutcome> => {
      const outcome = await purchasePlan(plan);
      if (outcome.status === "purchased") {
        syncProStatus(computeIsPro(outcome.customerInfo));
      }
      return outcome;
    },
    [syncProStatus]
  );

  const restore = useCallback(async (): Promise<boolean> => {
    const info = await restorePurchases();
    const pro = computeIsPro(info);
    if (info) syncProStatus(pro);
    return pro;
  }, [syncProStatus]);

  const value = useMemo<SubscriptionContextType>(
    () => ({ isPro, isReady, purchase, restore }),
    [isPro, isReady, purchase, restore]
  );

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = (): SubscriptionContextType => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error(
      "useSubscription must be used within a SubscriptionProvider"
    );
  }
  return context;
};

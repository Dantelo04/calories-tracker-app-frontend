// RevenueCat wrapper — keeps SDK calls in one place so SubscriptionProvider and
// the paywall don't reach into react-native-purchases directly. Key comes from
// app.config.js `extra` (REVENUECAT_API_KEY), so no EXPO_PUBLIC_ prefix is needed
// and the app no-ops cleanly when it's absent (Expo Go / unconfigured dev).
import Constants from "expo-constants";
import Purchases, {
  LOG_LEVEL,
  PACKAGE_TYPE,
  type CustomerInfo,
  type PurchasesOffering,
  type PurchasesPackage,
} from "react-native-purchases";

// Must match the entitlement identifier configured in the RevenueCat dashboard.
export const PRO_ENTITLEMENT = "pro";

const apiKey = Constants.expoConfig?.extra?.revenuecatApiKey as
  | string
  | undefined;

export const isPurchasesConfigured = !!apiKey;

/** Emails granted Pro for free (VIP_ACCESS env, comma-separated). Read from
 *  app.config.js `extra` like the RC key, normalized to lowercase/trimmed. */
const vipEmails = new Set(
  ((Constants.expoConfig?.extra?.vipAccess as string | undefined) ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

/** Whether an email is on the VIP allowlist and should get Pro unconditionally,
 *  regardless of RevenueCat state. */
export const isVipEmail = (email: string | null | undefined): boolean =>
  !!email && vipEmails.has(email.trim().toLowerCase());

export type Plan = "monthly" | "yearly";

/** Configure the SDK once at app start. No-op + warn when the key is missing
 *  (Expo Go / unconfigured dev) so nothing downstream crashes. */
export const configurePurchases = () => {
  if (!isPurchasesConfigured) {
    if (__DEV__) {
      console.warn(
        "[purchases] REVENUECAT_API_KEY missing — RevenueCat disabled."
      );
    }
    return;
  }
  Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.VERBOSE : LOG_LEVEL.ERROR);
  Purchases.configure({ apiKey: apiKey! });
};

/** Whether the customer currently holds Pro. Checks the named entitlement first,
 *  then falls back to *any* active entitlement or active subscription — so a
 *  dashboard entitlement-id mismatch (or an entitlement not attached to the beta
 *  product) still unlocks Pro for a customer with a live subscription. */
export const isPro = (info: CustomerInfo | null | undefined): boolean => {
  if (!info) return false;
  if (info.entitlements.active[PRO_ENTITLEMENT] !== undefined) return true;
  if (Object.keys(info.entitlements.active).length > 0) return true;
  return info.activeSubscriptions.length > 0;
};

/** The current offering, or null if none is configured in the dashboard. */
export const getCurrentOffering =
  async (): Promise<PurchasesOffering | null> => {
    if (!isPurchasesConfigured) return null;
    const offerings = await Purchases.getOfferings();
    return offerings.current ?? null;
  };

/** Resolve the package for a plan from an offering. Tries the typed monthly/annual
 *  slots first, then falls back to scanning availablePackages by packageType. */
export const packageForPlan = (
  offering: PurchasesOffering,
  plan: Plan
): PurchasesPackage | null => {
  if (plan === "monthly") {
    if (offering.monthly) return offering.monthly;
    return (
      offering.availablePackages.find(
        (p) => p.packageType === PACKAGE_TYPE.MONTHLY
      ) ?? null
    );
  }
  if (offering.annual) return offering.annual;
  return (
    offering.availablePackages.find(
      (p) => p.packageType === PACKAGE_TYPE.ANNUAL
    ) ?? null
  );
};

/** Localized, store-accurate price for a plan, pulled from the offering. */
export type PlanPrice = {
  /** Pre-formatted price in the store's currency, e.g. "$9.99". */
  priceString: string;
  /** Raw price for cross-plan math (e.g. computing yearly savings). */
  price: number;
  /** ISO 8601 subscription period from the store product, e.g. "P1M", "P1Y". */
  period: string | null;
};

export type OfferingPrices = {
  monthly: PlanPrice | null;
  yearly: PlanPrice | null;
};

const priceFromPackage = (pkg: PurchasesPackage | null): PlanPrice | null =>
  pkg
    ? {
        priceString: pkg.product.priceString,
        price: pkg.product.price,
        period: pkg.product.subscriptionPeriod ?? null,
      }
    : null;

/** Fetch the real monthly/yearly prices for the current offering. Returns nulls
 *  when RevenueCat is unconfigured or no offering exists, so the UI can fall back. */
export const getOfferingPrices = async (): Promise<OfferingPrices> => {
  if (__DEV__ && !isPurchasesConfigured) {
    console.warn("[purchases] no API key — prices will fall back");
  }
  const offering = await getCurrentOffering();
  if (__DEV__) {
    console.log(
      "[purchases] current offering:",
      offering?.identifier ?? "NONE",
      "packages:",
      offering?.availablePackages.map((p) => ({
        type: p.packageType,
        id: p.product.identifier,
        price: p.product.priceString,
      })) ?? []
    );
  }
  if (!offering) return { monthly: null, yearly: null };
  return {
    monthly: priceFromPackage(packageForPlan(offering, "monthly")),
    yearly: priceFromPackage(packageForPlan(offering, "yearly")),
  };
};

export type PurchaseOutcome =
  | { status: "purchased"; customerInfo: CustomerInfo }
  | { status: "cancelled" };

/** Purchase a plan. Returns a cancelled marker on user-cancel (so the UI stays
 *  put silently); rethrows real errors for the caller to surface. */
export const purchasePlan = async (plan: Plan): Promise<PurchaseOutcome> => {
  const offering = await getCurrentOffering();
  if (!offering) {
    throw new Error("No subscription offering is available right now.");
  }
  const pkg = packageForPlan(offering, plan);
  if (!pkg) {
    throw new Error(`No ${plan} package found in the current offering.`);
  }
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return { status: "purchased", customerInfo };
  } catch (e: any) {
    if (e?.userCancelled) return { status: "cancelled" };
    // Already-subscribed path: tapping buy on an active sub makes StoreKit report
    // "already purchased". Pull fresh info and treat as success if it unlocks Pro,
    // so the active entitlement gets reflected instead of surfacing an error.
    const info = await Purchases.getCustomerInfo().catch(() => null);
    if (isPro(info)) return { status: "purchased", customerInfo: info! };
    throw e;
  }
};

/** Restore prior purchases; returns the refreshed customer info. */
export const restorePurchases = async (): Promise<CustomerInfo | null> => {
  if (!isPurchasesConfigured) return null;
  return Purchases.restorePurchases();
};

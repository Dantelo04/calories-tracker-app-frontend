// Local notification helper for the trial reminder shown in the paywall timeline
// ("In 2 Days — Reminder"). Best-effort: requests permission and swallows denial
// so a declined prompt never blocks the purchase flow.
import * as Notifications from "expo-notifications";

// Reminder fires one day before the 3-day trial converts to a paid subscription.
const TRIAL_REMINDER_DELAY_DAYS = 2;

/** Schedule the trial-ending reminder. No-op if permission is denied. Pass the
 *  localized title/body so the copy follows the user's language. */
export const scheduleTrialReminder = async (title: string, body: string) => {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    let granted = status === "granted";
    if (!granted) {
      const req = await Notifications.requestPermissionsAsync();
      granted = req.status === "granted";
    }
    if (!granted) return;

    const seconds = TRIAL_REMINDER_DELAY_DAYS * 24 * 60 * 60;
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
      },
    });
  } catch {
    // Notifications are a nice-to-have around the trial — never block on them.
  }
};

import type en from "./locales/en";

// Type the `t` function against the English resource shape so keys are checked.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: {
      translation: typeof en;
    };
  }
}

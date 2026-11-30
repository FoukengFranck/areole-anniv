import { siteConfig } from "./config";

/** Remplace {prenom} et {expediteur} par les valeurs de la configuration. */
export function personalize(text: string): string {
  return text
    .split("{prenom}")
    .join(siteConfig.friendName)
    .split("{expediteur}")
    .join(siteConfig.senderName);
}

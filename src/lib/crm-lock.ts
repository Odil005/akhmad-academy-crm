/**
 * Temporary CRM block.
 *
 * Set CRM_LOCKED to false and publish to reopen the CRM.
 * Scope: the staff CRM only (every screen under /_authenticated).
 * Not affected: the public site, the parent portal, the Telegram mini app
 * and the scheduled report jobs (they run as server routes).
 */
export const CRM_LOCKED = false;

export const CRM_LOCK_MESSAGE =
  "CRM vaqtincha bloklangan. Tizim administratori ochgach sahifani yangilang — hammasi avvalgidek ishlaydi.";

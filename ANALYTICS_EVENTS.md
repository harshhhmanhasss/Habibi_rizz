# Habibi Rizz — Analytics Events Reference

All events are tracked via Firebase Analytics and visible in the Firebase console under **Analytics → Events**.

---

## Onboarding — Welcome Screen

| Event | What it means |
|---|---|
| `onboarding_started` | User opened the app for the first time and landed on the welcome screen |
| `onboarding_get_started` | User tapped the "Get Started" button to begin onboarding |

---

## Onboarding — Setup Flow (Steps 1–10)

| Event | What it means | Key Parameters |
|---|---|---|
| `onboarding_step_viewed` | User reached a specific onboarding step | `step_number`, `step_name` |
| `onboarding_language_selected` | User chose their preferred language | `language` |
| `onboarding_dialect_selected` | User chose their Arabic dialect | `dialect` |
| `onboarding_genz_toggled` | User toggled Gen-Z mode on or off | `enabled` (1=on, 0=off) |
| `onboarding_tone_selected` | User picked their Rizz tone/personality | `tone` |
| `onboarding_feedback_submitted` | User completed the feedback step | — |
| `onboarding_upload_action` | User action on the upload screen | `action`: `uploaded` / `manual` / `skipped` |
| `onboarding_api_completed` | User successfully finished onboarding setup | `language`, `dialect`, `rizz_type`, `gender` |
| `onboarding_api_failed` | Onboarding setup failed (server error) | — |

### Step name reference
| step_number | step_name |
|---|---|
| 1 | upload_chat_intro |
| 2 | language_selection |
| 3 | dialect_selection |
| 4 | customizing_loader |
| 5 | language_mode |
| 6 | dialect_preferences |
| 7 | genz_mode |
| 8 | rizz_tone |
| 9 | share_feedback |
| 10 | upload_input |

---

## Paywall

| Event | What it means | Key Parameters |
|---|---|---|
| `paywall_viewed` | User landed on the paywall screen | — |
| `paywall_plan_selected` | User tapped a subscription plan | `plan` (weekly / yearly) |
| `paywall_trial_toggled` | User toggled the free trial switch | `enabled` (1=on, 0=off) |
| `purchase_initiated` | User tapped the subscribe/continue button | `plan`, `price` |
| `purchase_completed` | Purchase was successful | `plan`, `product_id` |
| `purchase_cancelled` | User dismissed the payment sheet without buying | `plan` |
| `purchase_failed` | Purchase failed due to an error | `error_message` |
| `one_time_offer_shown` | The special discount modal was shown to the user | — |
| `restore_tapped` | User tapped "Restore Purchases" | — |
| `restore_success` | Restore found an active subscription | — |
| `restore_failed` | Restore found nothing or errored | — |

---

## Key Funnel to Monitor

```
onboarding_started
    → onboarding_get_started
        → onboarding_api_completed
            → paywall_viewed
                → purchase_initiated
                    → purchase_completed  ✅
                    → purchase_cancelled  ❌
```

**Conversion rate** = `purchase_completed` / `paywall_viewed`  
**Drop-off steps** = compare counts of each `onboarding_step_viewed` step number to find where users quit

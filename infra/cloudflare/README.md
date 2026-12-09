# Free Cloudflare Email Worker Setup for VoteTrace `/admin` Inbox

Use this optional 3-minute setup so every incoming email sent to `agboola@votetrace.ng` or `admin@votetrace.ng` BOTH forwards to your personal Gmail/Outlook AND lands inside `/admin -> Inbox` (auto-threading replies!).

## Steps

1. In Cloudflare Dashboard -> `votetrace.ng` -> **Email -> Email Routing -> Email Workers**, click **Create**.
2. Name the Worker `votetrace-inbound-email`, paste the code from [inbound-email-worker.js](inbound-email-worker.js), and click **Save and Deploy**.
3. Open that Worker's **Settings -> Variables and Secrets** and add:
   * `FORWARD_TO_EMAIL` (Text): your verified personal Gmail/Outlook address (same one verified in Email Routing Destination addresses)
   * `VOTETRACE_INBOUND_WEBHOOK_URL` (Text): `https://votetrace.ng/api/v1/webhooks/inbound-email`
   * `INTERNAL_API_SECRET` (Secret, encrypted): the exact same `INTERNAL_API_SECRET` configured in Dokploy for `votetrace-web`
4. Back in **Email Routing -> Routing rules**, edit `agboola@votetrace.ng` and `admin@votetrace.ng` -> set Action to **Send to a Worker** -> choose **`votetrace-inbound-email`** -> **Save**.

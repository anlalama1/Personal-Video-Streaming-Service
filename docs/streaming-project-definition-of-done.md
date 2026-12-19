# Definition of Done — Personal Streaming Service (Portfolio Spike)

**Goal:** Prove I can build an end-to-end adaptive video streaming service across web, iOS, and Android — then capture proof and tear it down. This is a *portfolio spike*, not a permanent product.

**Guiding principle:** Small library, local transcoding, personal AWS account, budget alarm on, tear down when proof is captured. Target out-of-pocket cost: a few dollars total.

---

## Definition of Done (the finish line)

The project is **done** when all of the following are true:

- [x] I can play **one of my own movies** on **all three** targets:
  - [x] Laptop browser (The Scroll Web Viewer)
  - [x] iPhone (Safari / web player)
  - [x] Android app (my own ExoPlayer/Media3 build)
- [x] Playback is **adaptive** — I can demonstrate quality/bitrate switching under changing network conditions (HLS multi-bitrate ladder).
- [x] Content is **access-controlled** — pre-signed S3 URLs and CloudFront OAC authorization.
- [x] **Multi-Tenancy Validated** — Data is strictly isolated by `custom:familyId` and `custom:tenantId` at the database and API layers.
- [x] **Authenticated Access** — User management and API security are handled via **AWS Cognito** (Decoupled Admin vs Customer User Pools).
- [ ] **DRM demonstrated** — Widevine-protected playback works on Android/web (stretch: AES-128 as a stepping stone; PlayReady understood conceptually; FairPlay explicitly out of scope).
- [x] **Adaptive bitrate demonstrated at the algorithm level** — I can observe, tune, and force the player's rendition-switching decisions.
- [x] **Captions rendered** — embedded CEA-608/708 captions display with a toggle.
- [ ] **Custom Player Engine (Stretch)** — Create my own low-level video renderer using `MediaCodec` and `AudioTrack` instead of depending on the common `ExoPlayer` library.
- [x] **Codec matrix handled** — AVC + HEVC video and AAC + EAC3 audio all play, with active codecs visible in the overlay.
- [x] **Bedrock-powered AI Metadata & Recommendations** — Multimodal Claude Vision auto-drafting and Heritage Genre classification over the catalog.
- [x] I have **durable proof** captured (AI Collaboration Log + Git Commit History).
- [ ] AWS resources are **torn down** and a **final billing check** confirms no lingering charges.
- [x] **Brand Identity Validated** — Custom domain (`alexandria-plus.com` / `api.alexandria-plus.com`) and SSL certificates active via Route 53 and ACM.

---

## Milestones (in order)

### Milestone 0 — Setup & guardrails
- [x] Create a **personal AWS account** (own credit card, not corporate/internal).
- [x] Set an **AWS Budget alarm** (e.g., alert at $10).
- [x] Confirm internal policy if considering any employee account/credit (default: don't).
- [x] Install Android Studio, FFmpeg, and set up a Git repository for the project.

### Milestone 1 — Android fundamentals (prerequisite learning)
- [x] Complete the first units of **Android Basics with Compose**.
- [x] Build 2-3 throwaway apps (counter, converter, static list + detail navigation).
- [x] Build a small **Room + ViewModel + Compose** list app (first taste of MVVM).

### Milestone 2 — Media pipeline spike (decoupled from any app)
- [x] Rip **one** movie you own.
- [x] Transcode it into **3 renditions** (1080p/720p/480p) with **FFmpeg**.
- [x] Handle a **codec matrix**: AVC (H.264) and HEVC (H.265) video; keep/handle **EAC3** audio from the rip alongside **AAC**.
- [x] Package into **HLS** (`.m3u8` + segments) and **DASH** (`.mpd` + segments).
- [x] Include captions: embedded **CEA-608/708** and/or sidecar **WebVTT**.
- [x] Play it locally (VLC or a local hls.js/Shaka page) to confirm the pipeline works.

### Milestone 3 — Storage & delivery (AWS)
- [x] Upload manifests + segments to **S3**.
- [x] Put **CloudFront** in front of S3 with Origin Access Control (OAC).
- [x] Add **signed URLs / pre-signed authorization** so content requires authorization.
- [x] Confirm playback from the CloudFront URL in a browser.

### Milestone 4 — Web client (laptop + iPhone)
- [x] Build a simple web player page (**Shaka Player**).
- [x] Confirm playback in a **laptop browser**.
- [x] Confirm playback in **iPhone Safari** (native HLS support).

### Milestone 5 — Android app (main learning vehicle)
- [x] Browse/catalog screen — Compose grid/rows of thumbnails (**MVVM**), metadata from Scribe API Gateway.
- [x] Basic playback — drop in **ExoPlayer/Media3**, play HLS streams.
- [x] **Player lifecycle** — correctly release/resume across background, rotation, and process death.
- [x] Adaptive streaming + **codec/bitrate overlay** showing current resolution/bitrate/codec (AVC/HEVC/AAC/EAC3).
- [x] **ABR algorithms (depth):**
  - [x] Baseline: enable ExoPlayer's default (hybrid) adaptive track selection.
  - [x] Observability: overlay showing estimated bandwidth, buffer health, and a log of rendition switches.
  - [x] Control: customize `AdaptiveTrackSelection` parameters and articulate the tradeoffs.
  - [x] Proof: throttle the network and record the player adapting 1080p→720p→480p.
- [x] **Captions** — render embedded **CEA-608/708** with a toggle.
- [x] **Custom controls** — seek bar with buffered-progress (Canvas/custom View).
- [x] Player screen refactored to **MVI** (single immutable state, explicit intents).
- [x] Player events (buffering, position, errors) modeled as **Flow** (reactive requirement).
- [x] **Animations** — fading controls and thumbnail-to-player transitions.
- [x] **Hilt / DI / ViewModel** wiring the ViewModels, repository, and player.

### Milestone 6 — Small backend
- [x] Catalog/auth API on **Lambda + API Gateway + DynamoDB** (Free Tier).
- [x] Issues pre-signed URLs to authenticated family users.
- [x] **Watch-history store** — record play events (`/play` endpoint, `LogPlayEventFunction` Lambda writing to DynamoDB).

### Milestone 7 — Quality & performance (requirement proof)
- [x] **Unit tests** for ViewModels and repository.
- [x] **Android Profiler** pass: confirm player is released (no memory leak), check for jank during control animations, and watch for excessive recomposition.

### Milestone 8 — DRM capstone
- [ ] AES-128 encrypted HLS working (stepping stone), OR
- [ ] **Widevine** DRM working on Android/web against a license server.
- [ ] Understand **PlayReady** conceptually — the third DRM ecosystem alongside Widevine and FairPlay.

### Milestone 9 — Capture proof, then tear down
- [x] Write a short **architecture write-up / README** (diagram + tech decisions + requirement mappings).
- [x] Push all code to a **public (or shareable) Git repo**.
- [ ] **Tear down AWS:** delete CloudFront distribution, empty + delete S3 buckets, remove Lambda/API Gateway/DynamoDB.
- [ ] **Final billing check** to confirm charges have stopped.

### Milestone 10 — Bedrock-powered recommendations & metadata
- [x] Backend **recommendations & metadata endpoints**: fetch user watch history + catalog metadata, build prompt, call **AWS Bedrock**.
- [x] **Constrain + validate**: instruct Bedrock Claude Vision to recommend/classify strictly from approved categories (guards against hallucination).
- [x] Use Bedrock to **enrich catalog metadata** — synopses, mood/theme tags, Heritage Genres.
- [x] Keep Bedrock **server-side only** (never called directly from client).

### Milestone 11 — Knowledge Mastery & Audit
- [x] Complete the **[Knowledge Audit](./knowledge-audit.md)** self-assessment.
- [x] Achieve a 100% score on architectural and strategic reasoning.

### Milestone 16 — Brand Identity: Custom Domain & Route 53
- [x] **Domain Registration**: Acquired `alexandria-plus.com` via Route 53.
- [x] **Security (ACM)**: Provisioned SSL/TLS certificates for `alexandria-plus.com` and `api.alexandria-plus.com`.
- [x] **DNS & Routing**: Created Hosted Zone, mapped custom domain to CloudFront and API Gateway using Alias Records.

### Milestone 18 — The Scroll (Web): Cross-Platform Viewer
- [x] **Web Engine**: Integrated **Shaka Player** for resilient, multi-bitrate streaming on web browsers.
- [x] **Responsive UI**: Built the viewer using **React + Tailwind** (`app-viewer`), with Netflix-style category rows.
- [x] **Unified CI/CD**: Added web deployment stage (`DeployScrollViewer`) to CodePipeline.

### Milestone 23 — Cleanup & Governance: Deletion & Rejection Workflows
- [x] **Review Rejection**: Implemented "Reject & Purge" action in Demetrius Review Board (`DELETE /catalog/{videoId}/{familyId}`).
- [x] **Library Deletion**: Implemented `handleDeleteVideo` in Lambda `index.js`.
- [x] **Soft Delete Strategy**: Implemented two-phase soft delete (`DELETED` status with 30-day retention).

### Milestone 28 — Verification Code Identity & Custom Email Sender (Amazon SES)
- [x] **Auth Flow Parity**: Configure `USER_PASSWORD_AUTH` and `USER_SRP_AUTH` explicitly in `AuthStack.ts`, `app-admin`, and `app-viewer` for cross-platform login parity.
- [x] **Custom Domain Verification (SES)**: Verify `alexandria-plus.com` identity and DKIM keys in Amazon SES.
- [x] **Custom FROM Identity**: Configure AWS Cognito User Pool to send transactional emails from `no-reply@alexandria-plus.com`.
- [x] **Branded Verification Templates**: Configure custom HTML/text verification email templates with Alexandria+ Heritage Gold aesthetic.
- [x] **CDK Integration**: Update `AuthStack.ts` to programmatically provision `cognito.UserPoolEmail.withSES` and link SES domain identity.

### Milestone 29 — Serverless Multi-Tenant Vault Management & Cryptographic Isolation
- [x] **DynamoDB Tenant Registry**: Provisioned `/tenants` REST endpoints backed by Single-Table Design (`PK = "TENANTS_REGISTRY"`, `SK = "TENANT#<familyId>"`).
- [x] **Cryptographic Tenancy Enforcement**: Enforced `claims['custom:familyId']` extraction in Lambda (`index.js`), guaranteeing data isolation between family vaults.
- [x] **Demetrius Tenant Operations**: Integrated `/admin/tenants` registry page and on-the-fly vault provisioning drawers in Demetrius (`app-admin`).
- [x] **Decoupled Customer Onboarding**: Authenticate and confirm the customer identity first; then allow a server-validated join request (pending administrator approval) or creation of a new vault with the creator as administrator.
- [x] **Authenticated Identity & Token Inspection**: Decoded Cognito ID Token payloads (`session.tokens.idToken.payload`) to display authenticated user emails and family partition keys across web and mobile clients.

### Milestone 30 — Durable Auth (Google Registration, Unconfirmed Rerouting & Resend Code)
- [x] **Unconfirmed Account Rerouting**: Intercepted `UserNotConfirmedException` during sign-in across Web (`Auth.tsx`) and Android (`AuthViewModel.kt`), automatically re-routing unconfirmed users directly to the 6-digit Verification Code screen.
- [x] **Resend Verification Code**: Added "Resend Verification Code" button in `Auth.tsx` and `SignupScreen.kt` invoking Cognito `resendSignUpCode`.
- [x] **15-Minute Code Expiration**: Configured `codeValidity: cdk.Duration.minutes(15)` in `AuthStack.ts` for both `adminUserPool` and `customerUserPool`.
- [x] **Google OAuth Identity Federation**: Enabled 1-click Google OAuth 2.0 social sign-in across Web (`Auth.tsx`) and Android (`LoginScreen.kt`), configured Hosted UI domain in `AuthStack.ts`, and bound federated identities to family vault codes.

### Milestone 31 — Tiered Storage Metering, Short-Form Passthrough & FinOps Engine
- [ ] **SaaS Pricing & Storage Tier Architecture**: Free 2 GB Starter Vault, $8.99/mo Base Plan (200 GB + 100% features), 500 GB ($14.99/mo), 1 TB ($24.99/mo), 2.5 TB ($49.99/mo), 5 TB ($89.99/mo).
- [ ] **Actively Streamed Media Rule (S3 Standard)**: Keep active video streaming assets (HLS & short MP4s) strictly in S3 Standard / CloudFront Cache ($0.00 read retrieval fee).
- [ ] **Raw Master Backup Rule (Glacier Instant Retrieval)**: Transition raw uploaded master MP4s of long transcoded videos to S3 Glacier Instant Retrieval ($0.004/GB/mo) after 30 days.
- [ ] **Short-Form Video Passthrough (< 3 Minutes)**: Probe duration; skip heavy Fargate HLS ladders for clips under 3 minutes, serving direct MP4 passthrough (~85% compute cost reduction).

### Milestone 32 — Instant Publish Push Notifications (Rich FCM Notifications)
- [x] **Device Token Registration Endpoint**: Provisioned `POST /vault/device-token` in Scribe Lambda (`index.js`) and bound resource to `dualAuthorizer` in `ApiStack.ts`.
- [x] **Backend Publish Notification Dispatch**: Configured `handlePublishVideo` in Lambda `index.js` to query registered family device tokens and dispatch push notification payloads with video thumbnail URLs.
- [x] **Android Push Notification Manager**: Created `AlexandriaPushNotificationManager.kt` on Android to register device tokens upon login and render rich system notifications (`BigPictureStyle`) with video thumbnails and `"<email> uploaded a new video: <title>"`.
- [x] **Publisher Exclusion & Family Isolation**: Notifications are routed strictly to device tokens matching `custom:familyId` while excluding the video publisher.

### Milestone 33 — "Nuclear Option" System Factory Reset Lambda
- [x] **Destructive Administrative Utility**: Provisioned `NuclearResetFunction` (`nuclearReset.js`) to execute automated environment teardowns.

### Milestone 34 — Media Authorization & CDN Security (CloudFront Signed Cookies)
- [x] **CloudFront Key Group Provisioning**: Provisioned RSA 2048-bit `cloudfront.PublicKey` and `cloudfront.KeyGroup` in `StorageStack.ts`, stored key credentials in SSM Parameter Store (`/alexandria/cloudfront/*`), and enforced `trustedKeyGroups` on `/hls/*` distribution behavior.
- [x] **Play Session & Cookie Issuance API**: Provisioned `POST /play/session` in Lambda `index.js`, verifying user `custom:familyId` authorization before issuing short-lived CloudFront Signed Cookies (`CloudFront-Policy`, `CloudFront-Signature`, `CloudFront-Key-Pair-Id`).
- [x] **Android Media3 Cookie Injection**: Updated `VideoPlayerViewModel.kt` to request play authorization sessions and configure `DefaultHttpDataSource.Factory` with explicit `Cookie` request properties for all HLS manifest and segment HTTP requests.
- [x] **Desktop / Web Viewer Playback Security**: Updated `app-viewer` player to fetch CloudFront signed cookies / play sessions before stream initialization.

### Milestone 35 — User Approval Request Notifications (SES Email & Mobile Push Actions)
- [x] **Amazon SES IAM Permissions**: Granted `ses:SendEmail` permissions to `scribeLambda` in `ApiStack.ts`.
- [x] **Membership Request Dispatch**: Updated `handleJoinVault` in `infrastructure/lambda/index.js` to send transactional SES emails and FCM push notifications (`"VAULT_APPROVAL_REQUEST"`) to all vault administrators displaying requestor email and username.
- [x] **Android Interactive Notification Actions**: Updated `AlexandriaFirebaseService.kt` to construct system notifications with "Approve" and "Reject" action buttons directly in the Android notification drawer.
- [x] **Background Action Receiver**: Registered `VaultActionBroadcastReceiver` in `AndroidManifest.xml` and `AlexandriaFirebaseService.kt` to execute `/vault/members/approve` or `/vault/members/reject` in the background when action buttons are tapped.
- [x] **Approval Confirmation Dispatch**: Updated `handleManageVaultMember` in `index.js` to dispatch SES confirmation emails and FCM push notifications (`"VAULT_APPROVAL_CONFIRMED"`) to requestors upon administrator approval.

### Milestone 36 — Idempotent Uploads & Deferred Control Plane Registration
- [x] **Review Board Query Protection**: Updated `handleGetCatalog` in `index.js` to strictly exclude `UPLOADING` and `UPLOAD_FAILED` items from catalog and review queue query responses.
- [x] **Immediate Review Board Visibility**: Configured `handleGetCatalog` (`reviewQueue=true`) to include `["PROCESSING", "UPLOADED", "REVIEW_PENDING"]` so uploaded videos immediately appear on the Review Board (displaying "AI Metadata Generating..." badge while Bedrock processes keyframes).
- [x] **Deterministic Client Video IDs**: Updated `S3UploadWorker.kt` to generate `videoId` deterministically from file URI + size (`mobile_memory_${sessionHash}_${index}`), ensuring network retries update existing records rather than creating duplicate orphaned rows.
- [x] **Atomic S3 Completion Registration**: Updated `orchestrator.js` to construct and promote DynamoDB catalog items atomically upon S3 `ObjectCreated` completion.

### Milestone 37 — Upload Status Notifications (Failure Alerts & Review Ready FCM Alerts)
- [x] **Batch Upload Failure Notifications**: Updated `S3UploadWorker.kt` to track failed file uploads across a batch and trigger a system notification (`"Upload Failed: Failed to upload N of N video(s). Tap to retry."`) if all requests fail.
- [x] **Review Ready FCM Dispatch**: Updated `orchestrator.js` to dispatch FCM Push Notifications (`"VIDEO_READY_FOR_REVIEW"`) to family vault devices when Bedrock AI processing completes and transitions status to `REVIEW_PENDING`.
- [x] **Android Review Ready Renderer**: Updated `AlexandriaFirebaseService.kt` to handle `"VIDEO_READY_FOR_REVIEW"` payloads and render rich system notifications with thumbnail previews navigating to the Review Board.

### Milestone 38 — Android 13+ Notification Permission Prompting
- [x] **Multiple Permissions Launcher**: Upgraded `MainActivity.kt` permission handling to `ActivityResultContracts.RequestMultiplePermissions()`.
- [x] **POST_NOTIFICATIONS First-Launch Prompt**: Added runtime check for `Manifest.permission.POST_NOTIFICATIONS` on Android 13+ (API 33, TIRAMISU), prompting users upon first install to enable system notifications alongside media storage permissions.

### Milestone 39 — Light Mode Theme Toggle (Warm Heritage Parchment Palette)
- [x] **Light Color Scheme Design Tokens**: Defined `LightColorScheme` in `Theme.kt` and `Color.kt` using warm light parchment background (`#FBF9F7`), white card surfaces (`#FFFFFF`), dark stone text (`#1C1917`), and amber brand accents (`#F59E0B`).
- [x] **Android Persistent Theme ViewModel**: Created `ThemeViewModel.kt` to persist light/dark theme preference in Android `SharedPreferences` and expose reactive `isDarkTheme` StateFlow to Compose layout roots.
- [x] **Profile Settings Switch (Android App)**: Added "Light Mode Theme" toggle switch exclusively inside the Vault Admin / Profile Settings screen (`VaultAdminScreen.kt`).
- [x] **Profile Settings Switch (Web Viewer)**: Added Light Mode Theme toggle switch inside the Account Details Modal (`AppNavbar.tsx`), persisting in `localStorage` and dynamically applying CSS `light-theme` class to root HTML elements.

### Milestone 40 — Investor Pitch & SaaS Unit Economics Deck Page
- [x] **Investor Pitch Page (`/investors`)**: Provisioned `Investors.tsx` in `app-viewer`, articulating market vision, product pillars, subscription pricing matrix, interactive MRR/ARR revenue simulator, and GitHub repository due diligence link.
- [x] **Public Route & Navigation Binding**: Configured `/investors` in `App.tsx` as a public, unauthenticated route accessible to potential investors without requiring login, and added an Investor Deck entry in `AppNavbar.tsx`.

### Milestone 41 — Projected Use of Funds & Strategic GTM Acceleration
- [x] **Projected Use of Funds Section (`/investors`)**: Added a dedicated Use of Funds card section to `Investors.tsx`, highlighting $0 engineering capital risk (100% de-risked software platform) and visual capital allocation breakdown (60% Performance Marketing, 25% B2B Digitization Channels, 15% PR & Advisory).
- [x] **Operational Advisor Invitation**: Integrated an invitation card for operational angels and marketing VPs offering Strategic Advisory Shares (0.5%–1.5% FAST agreement) for GTM mentorship and warm agency introductions.

### Milestone 42 — Full-Time Execution Roadmap & Institutional Seed Capital Plan
- [x] **2-Stage Capital Strategy (`/investors`)**: Updated `Investors.tsx` in `app-viewer` to display the 2-Stage Capital Strategy (Stage 1 $0 Autopilot Phase vs Stage 2 $2.0M Institutional Seed Raise with $250,000/yr full-time founder executive compensation matching Senior L5 SDE market baseline).

### Milestone 43 — B2B Digitization Store Partner Channel & Revenue Share
- [x] **Digitization Channel Section (`/investors`)**: Updated `Investors.tsx` in `app-viewer` with B2B retail digitization store partner model (e.g. Walgreens, CVS, local labs) offering $100 point-of-sale family vault onboarding packages.
- [x] **70/30 Revenue Split Economics**: Detailed partner labor margin ($70 / 70% to store) vs Alexandria+ setup fee ($30 / 30%) + long-term recurring SaaS subscriber acquisition at $0 CAC.

### Milestone 44 — Subscription Tier Feature & Member Limit Differentiations
- [x] **Differentiated Tier Feature Matrix (`/investors`)**: Refactored `PRICING_TIERS` in `Investors.tsx` with specific feature arrays (`features: string[]`), clearly communicating clip duration limits (5-min cap on Free vs Unlimited on paid), AI execution caps (10/wk on Free vs Unlimited on paid), and vault member caps (4 on Free, 20 on Family Base, 100 on Collector, Unlimited on Legacy/Archival/Museum).
- [x] **Anti-Vault-Sharing Limits**: Enforced clear progressive user caps across tiers to prevent unbounded free media access and account sharing abuse.

### Milestone 45 — Native Mobile App & Feature Screenshot Gallery
- [x] **Live Product Showcase Section (`/investors`)**: Added `MOBILE_SCREENSHOTS` gallery to `Investors.tsx` in `app-viewer`, showcasing 6 core native Android product features (Cinematic Category Rows, Local Media Picker, AI Vision Review Queue, Vault Administration, AWS Zero-Training Privacy Guarantee, and Family Member Profiles).
- [x] **Interactive Full-Screen Lightbox Modal**: Integrated full-screen preview lightbox modal with detailed feature annotations and tech stack tags for potential investors.

### Milestone 46 — "Try It Yourself" Interactive Demo Links & .jpg Asset Binding
- [x] **"Try It Yourself" Section (`/investors`)**: Added a dedicated live demo card section directly after the Mobile Screenshot Gallery on `Investors.tsx`, featuring direct CTA links for the Desktop Web Viewer (`https://www.alexandria-plus.com/`) and Android Beta APK download (`https://alexandria-plus.com/download/latest-beta.apk`).
- [x] **Real Asset Extension Binding (.jpg)**: Updated `MOBILE_SCREENSHOTS` image sources in `Investors.tsx` from `.png` to `.jpg` (`home.jpg`, `daily_life.jpg`, `picker.jpg`, `review.jpg`, `admin.jpg`, `privacy.jpg`, `profile.jpg`).

### Milestone 47 — Business KPI Dashboard & CloudWatch Reporter Lambda (ObservabilityStack)
- [x] **Scheduled Business KPI Reporter (`kpiReporter.js`)**: Implemented a Node.js 22.x Lambda executing every 15 minutes via EventBridge (`rate(15 minutes)`), aggregating DynamoDB Single-Table family vaults and user emails, summing S3 media storage in Gigabytes (GB), and publishing metrics to CloudWatch namespace `Alexandria/BusinessKPIs`.
- [x] **Observability Stack Decoupling (`ObservabilityStack.ts`)**: Encapsulated `kpiReporterLambda`, EventBridge schedule rules, and `Alexandria-Business-KPIs` CloudWatch Dashboard construct cleanly inside `ObservabilityStack.ts`, maintaining strict CDK stack boundary separation.

### Milestone 48 — Competitive Comparison Matrix & Market Moat
- [x] **Competitive Comparison Matrix (`/investors`)**: Added an 8-dimension feature matrix table to `Investors.tsx` in `app-viewer` directly comparing Alexandria+ against FamilyAlbum, Google/Apple Photos, and YouTube.
- [x] **4 Strategic Advantage Cards**: Detailed core moats: Long-Form Family Heritage vs. Shorts/Reels, Intelligent Memory Catalog vs. Raw File Dump, AWS Zero-Training Privacy, and Local B2B Channel Partnerships ($0 CAC).

### Milestone 49 — Public CloudWatch Business KPI Dashboard Embed & Link
- [x] **Live Business KPI Telemetry Section (`/investors`)**: Integrated an interactive CloudWatch Public Dashboard iFrame and CTA button directly on `Investors.tsx` in `app-viewer`, placed between Tiered SaaS Subscriptions and the Financial Simulator.
- [x] **Public Dashboard iFrame Embedding**: Embedded public dashboard URL (`Alexandria-Business-KPIs`) allowing potential investors to view live 15-minute operational telemetry (Total Vaults Created, Total Registered Emails, Total S3 Storage GB, Average Storage Per Vault GB) directly in the browser.

### Milestone 50 — Multi-Tenant Vault Subscription Tier Enforcement & Token Bucket Engine
- [x] **Subscription Tier Registry (`index.js` / `orchestrator.js`)**: Implemented `SUBSCRIPTION_TIERS` registry supporting 6 plans (`FREE_STARTER` 2GB / 5-min clip cap / 10 AI tokens/wk / 4 members, `FAMILY_BASE` 200GB / 20 members, `COLLECTOR_VAULT` 500GB / 100 members, `LEGACY_ARCHIVE` 1TB, `ARCHIVAL_VAULT` 2.5TB, `MUSEUM_ESTATE` 5TB).
- [x] **Weekly AI Token Bucket Auto-Replenishment**: Built token bucket state manager in `orchestrator.js` that auto-replenishes 10 tokens every 7 days (`7 * 24 * 60 * 60 * 1000` ms). Bypasses Bedrock AI when tokens are exhausted and flags video for manual review (`aiTokenExhausted = true`).
- [x] **5-Minute Clip Length Cap & Member Limits**: Enforces 300-second clip length cap and roster member caps (`maxVaultMembers`) during intake and member approvals.

### Milestone 51 — Centralized Subscription Tier Configuration Module
- [x] **Centralized Subscription Config (`subscriptionConfig.js`)**: Extracted all multi-tenant subscription tier quotas, storage limits, clip duration caps, weekly AI token bucket allocations, and member limits into a single-source-of-truth configuration module (`infrastructure/lambda/subscriptionConfig.js`).
- [x] **Zero Hardcoded Limit References**: Refactored `index.js` and `orchestrator.js` to reference exported constants (`SUBSCRIPTION_TIERS`, `getTierConfig`, `DEFAULT_FREE_TIER_ID`, `WEEKLY_RESET_MS`, `BYTES_TO_GIGABYTES`) from `subscriptionConfig.js`, eliminating all hardcoded subscription limit references across the codebase.

### Milestone 52 — Weekly AI Token Bucket Counter in Web & Mobile Review Queues
- [x] **Subscription API Route (`GET /vault/subscription`)**: Registered `GET /vault/subscription` endpoint in `ApiStack.ts` and `index.js`, returning `subscriptionTier`, `aiTokensRemaining`, `aiTokensResetEpochMs`, and `maxVideoDurationSec`.
- [x] **Web Viewer Review Queue Banner (`ConsumerUpload.tsx`)**: Renders reactive `Free Starter Tier: X / 10 AI Metadata Tokens Remaining This Week` banner with a direct link to `/investors` to upgrade.
- [x] **Android App Token Notice (`FamilyReviewPane.kt` & `MediaFile.kt`)**: Added `aiTokenExhausted` boolean property across DTOs and Compose models, displaying a Jetpack Compose notice card on the mobile Review Board when weekly AI tokens are depleted.

### Milestone 53 — Vault Admin Tier Upgrade Engine & Instant Testing Upgrades (Web & Mobile)
- [x] **Backend Upgrade API (`POST /vault/subscription/upgrade`)**: Registered `POST /vault/subscription/upgrade` on API Gateway (`ApiStack.ts`) and `index.js`, requiring `requireVaultAdmin(claims)` to update vault subscription records in DynamoDB Single-Table (`PK = VAULT#<familyId>`, `SK = SUBSCRIPTION`).
- [x] **Desktop Web Admin Tier Upgrade (`VaultAdmin.tsx` & `ConsumerUpload.tsx`)**: Added Subscription Tier Card & "Upgrade Vault Subscription" modal in `VaultAdmin.tsx` (admin-only) with "Instant Upgrade (Testing)" tier selection, and updated AI token warning messaging in `ConsumerUpload.tsx`.
- [x] **Android Mobile Admin Tier Upgrade (`VaultAdminScreen.kt` & `FamilyReviewPane.kt`)**: Added `UpgradeSubscriptionRequest` DTO & Retrofit endpoint in `StreamingApiService.kt`, Subscription Tier Card & Jetpack Compose Tier Upgrade Dialog in `VaultAdminScreen.kt`, and updated AI token notice card in `FamilyReviewPane.kt`.

### Milestone 54 — Centralized Web Client Subscription Configuration Module
- [x] **Web Client Subscription Config (`subscriptionConfig.ts`)**: Created single-source-of-truth TypeScript configuration module (`app-viewer/src/config/subscriptionConfig.ts`) exporting `TIER_OPTIONS` array and `SubscriptionTierItem` interface.
- [x] **Web Component Refactoring**: Refactored `VaultAdmin.tsx` and `Investors.tsx` to import `TIER_OPTIONS` from `subscriptionConfig.ts`, eliminating duplicate pricing tier definitions.

### Milestone 55 — Centralized Android Client Subscription Configuration Module
- [x] **Android Client Subscription Config (`SubscriptionConfig.kt`)**: Created single-source-of-truth Kotlin configuration object (`core/data/src/main/java/com/portfolio/videostreaming/core/data/model/SubscriptionTier.kt`) exporting `SubscriptionConfig.TIER_OPTIONS` list and `SubscriptionTierInfo` data class.
- [x] **Android UI Refactoring**: Refactored `VaultAdminScreen.kt` to import `SubscriptionConfig.TIER_OPTIONS` directly, eliminating hardcoded inline pricing tier lists.

### Milestone 56 — Per-User Email AI Token Bucket Engine
- [x] **Per-Email Token Bucket Schema (`USER#<email>#AI_TOKEN_BUCKET`)**: Re-architected Free Starter AI token bucket management in `orchestrator.js` and `index.js` to manage tokens per user email account (`PK = USER#<normalizedEmail>`, `SK = AI_TOKEN_BUCKET`), providing 10 weekly tokens per user email.
- [x] **Fairness & Anti-Hogging Protection**: Guaranteed that one family member uploading videos does not drain another member's weekly AI quota.
- [x] **Web & Mobile User Token Displays**: Updated `ConsumerUpload.tsx` and `FamilyReviewPane.kt` to display user email-specific token balances and upgrade notices.

### Milestone 57 — Payment & Entitlement Skeleton Engine (Stripe, Google Play & Apple StoreKit 2)
- [x] **Multi-Channel Verification Routes (`ApiStack.ts` & `index.js`)**: Registered `/subscription/checkout-session`, `/subscription/verify-play-purchase`, `/subscription/verify-apple-purchase`, and `/webhook/stripe` routes on API Gateway.
- [x] **Structured Skeleton Logging (`[PaymentSkeleton] WOULD call API`)**: Implemented skeleton verification handlers in `index.js` with explicit structured `WOULD call API` log entries for Stripe, Google Play Android Publisher API, and Apple App Store Server API.
- [x] **Client DTOs & API Helpers (`StreamingApiService.kt` & `VaultAdmin.tsx`)**: Added `VerifyPlayPurchaseRequest` and `VerifyApplePurchaseRequest` DTOs in Kotlin, and integrated `checkout-session` API calls in React web viewer.

### Milestone 58 — Financial KPI Telemetry & CloudWatch Financial Metrics
- [x] **Subscription Tier Price Mapping (`subscriptionConfig.js`)**: Added `monthlyPriceUSD` property to `SUBSCRIPTION_TIERS` registry ($0.00 Free, $8.99 Base, $14.99 Collector, $24.99 Legacy, $49.99 Archival, $89.99 Estate).
- [x] **Financial KPI Reporter (`kpiReporter.js`)**: Calculated `ProjectedMonthlyRevenueUSD`, `ProjectedMonthlyAwsCostUSD`, and `ProjectedMonthlyGrossProfitUSD` during 15-minute reporter Lambda executions and emitted metrics to CloudWatch namespace `Alexandria/BusinessKPIs`.
- [x] **CloudWatch Dashboard Expansion (`ObservabilityStack.ts`)**: Expanded `Alexandria-Business-KPIs` CloudWatch Dashboard with 3 new financial line-chart graph widgets tracking revenue ($), AWS cloud costs ($), and net monthly gross profit ($).

### Milestone 59 — Paid Vault Count & Conversion % CloudWatch Metrics
- [x] **Paid Vault Aggregation (`kpiReporter.js`)**: Updated `kpiReporter.js` to calculate `TotalPaidVaultsCreated` (count of vaults on `FAMILY_BASE` or higher paid tiers) and `PercentagePaidVaults` (`(TotalPaidVaultsCreated / max(1, TotalVaultsCreated)) * 100`).
- [x] **CloudWatch Dashboard Expansion (`ObservabilityStack.ts`)**: Added 2 new widgets to `Alexandria-Business-KPIs` CloudWatch Dashboard tracking Total Paid Vaults and Paid Vault Conversion Percentage (%).

### Milestone 60 — Alexandria+ Smart TV Application (`app-tv` Module)
- [x] **Smart TV App Module (`app-tv`)**: Registered `:app-tv` sub-project module in `settings.gradle.kts` and configured `app-tv/build.gradle.kts` with Leanback manifest declarations (`touchscreen required=false` and `LEANBACK_LAUNCHER`).
- [x] **10-Foot TV Experience (`TvHomeScreen.kt` & `TvPlayerScreen.kt`)**: Implemented 10-foot TV home screen with D-pad remote control category rows, Media3 ExoPlayer 4K/1080p playback engine, and empty vault prompt (*"Your Family Vault is empty. Upload via Mobile App or alexandria-plus.com"*).
- [x] **Strict Scope Exclusions**: Excluded uploads, review queue, and vault administration settings from the TV surface.

### Milestone 61 — Smart TV App CI/CD Build & Distribution Pipeline Stage
- [x] **Parallel Multi-APK Gradle Build (`PipelineStack.ts`)**: Updated `androidBuildStep` in `PipelineStack.ts` to execute `./gradlew :app:assembleDebug :app-tv:assembleDebug --no-daemon` and copy both `latest-beta.apk` (Mobile) and `latest-tv-beta.apk` (Smart TV) to CodePipeline artifacts.
- [x] **Automated S3 & CloudFront CDN Deployment**: Updated `UploadAndroidApk` CodeBuild step to deploy both APKs to the S3 App Distribution Bucket and invalidate CloudFront `/download/*`.

### Milestone 62 — Smart TV App Showcase Card & Amazon Appstore Certification Notice
- [x] **Smart TV Showcase Card (`/investors`)**: Added a 3rd interactive product card for the Smart TV App (`app-tv`) in the "Try It Yourself" section on `Investors.tsx` in `app-viewer`.
- [x] **Amazon Appstore Certification Notice**: Included explicit notice highlighting that the native 10-foot Smart TV application is 100% developed for Amazon Fire TV & Android TV, with direct APK download (`latest-tv-beta.apk`) available while pending official Amazon Appstore catalog certification listing.

### Milestone 63 — Continue with Google OAuth Sign-In for Smart TV App
- [x] **Smart TV Google Social Auth (`TvAuthScreen.kt`)**: Added a 10-foot focusable **"Continue with Google"** button to `TvAuthScreen.kt` in `app-tv`, connecting to `authViewModel.signInWithGoogle(activity)` via AWS Amplify Auth Hosted UI.

### Milestone 64 — Smart TV 5-Digit Numeric Device Code Pairing Engine (`/begintv`) & QR Code Flow
- [x] **Smart TV Pairing Backend APIs (`index.js` & `ApiStack.ts`)**: Registered `/tv/code`, `/tv/poll`, and `/tv/pair` routes on API Gateway. Implemented 5-digit numeric (`0-9` digits only) code generation, 3-second status polling, and 1-tap Cognito session pairing in DynamoDB Single-Table (`PK = TV_PAIRING#<userCode>`, `SK = PAIRING_SESSION`, 15-minute TTL).
- [x] **Web & Mobile Activation Page (`/begintv`)**: Created public `/begintv` web page in `BeginTv.tsx`, registered route in `App.tsx`, pre-filling 5-digit codes from query parameter `?code=84920` for 1-tap TV activation.
- [x] **10-Foot Smart TV Pairing & QR Code Generator (`TvAuthScreen.kt`)**: Implemented default 10-foot TV activation view displaying big 5-digit numeric code (`84920`), on-screen ZXing QR Code bitmap pointing to `alexandria-plus.com/begintv?code=84920`, 3-second auto-polling, and a toggleable link (*"TV code not working? Try other login options"*) expanding email/password and Google sign-in controls.
- [x] **Safety Handshake Protocol**: Enforced mandatory confirmation payload key (`confirmReset: "CONFIRM_SYSTEM_FACTORY_RESET_ALEXANDRIA"`), aborting without execution if missing.
- [x] **Multi-Resource Purging**: Recursively purges all objects across S3 buckets (`SOURCE`, `THUMBNAIL`, `DEST`), DynamoDB `VideoMetadataTable`, and Cognito User Pools.
- [x] **API Gateway Route Isolation**: Isolated reset Lambda from public API Gateway routes, requiring manual invocation via AWS CLI or AWS Console.

### Milestone 34 — Decoupled Identity Architecture (Shop Admin vs. Customer User Pools)
- [x] **Zero-Trust User Pool Decoupling**: Provisioned two completely separate Cognito User Pools: `adminUserPool` (`Alexandria-ShopAdmin-Vault`) and `customerUserPool` (`Alexandria-Customer-Vault`).
- [x] **REST Edge Authorizers**: Configured `adminAuthorizer` for administrative routes (`/ingest`, `/catalog/publish`, `/tenants`, `/upload/*`) and `dualAuthorizer` for catalog browsing.
- [x] **Pipeline Environment Binding**: Configured CodePipeline (`PipelineStack.ts`) to inject `adminUserPoolId` into Demetrius and `customerUserPoolId` into The Scroll Viewer and Android App.

### Milestone 35 — Dynamic Operator Tenancy & Hardcoded String Cleanup
- [x] **Dynamic Operator Tenant Generation**: Implemented 5-character uppercase alphanumeric Operator Tenant ID generation (`SHOP_A8K2P`), providing 60.46 Million unique keys.
- [x] **Structural Disambiguation**: Differentiated 5-character operator tenant IDs (`SHOP_5CHAR`) from 8-character Family Vault Codes (`FAM_8CHAR`), guaranteeing zero key space collisions.
- [x] **Fallback String Elimination**: Removed legacy hardcoded fallback strings (`SHOP_ADMIN`, `GLOBAL`) in favor of dynamic Cognito JWT claim resolution (`claims['custom:tenantId']`).

### Milestone 36 — Dynamic Heritage Genres & Single Source of Truth Registry
- [x] **Approved Heritage Memory Categories**: Standardized 8 Heritage Memory Categories (`Holidays, Birthdays and Special Occasions`, `Daily Life`, `Friends and Family`, `Milestones`, `School, Sports and Hobbies`, `Travel and Vacation`, `Reunions and Gatherings`, `Miscellaneous`).
- [x] **DynamoDB Single Source of Truth**: Exposed `GET /genres` and `POST /genres` backed by DynamoDB `PK = GENRES_REGISTRY`, `SK = GENRE#<id>`, allowing zero-code category management.
- [x] **Bedrock Vision Prompt Integration**: Configured Fargate tasks (`transcoder/index.js`) to query DynamoDB `PK = GENRES_REGISTRY` dynamically at runtime and format active genres directly into Claude Vision prompts.
- [x] **Cross-Platform Netflix-Style Category Rows**: Transformed Desktop Web Viewer (`Home.tsx`) and Android App (`CatalogScreen.kt`) to render horizontal scrolling category rows grouped by Heritage Genre.

### Milestone 37 — Self-Serve Family Media Uploads, Bottom Navigation & Review Board
- [x] **Strict Cryptographic Tenancy Enclosure**: Enforced `familyId = claims['custom:familyId']` for customer uploads in Lambda `index.js`, preventing client-side tenancy manipulation.
- [x] **Desktop Viewer Upload Button & Review Page**: Built consumer-facing upload interface (`ConsumerUpload.tsx`) in `app-viewer` with tabbed Upload and Family Review Queue.
- [x] **Android Mobile Bottom Navigation**: Added `AlexandriaBottomBar` featuring `Home`, `Add` (Local Gallery Video Picker), `Review` (Family Review Pane), and `Profile` (Account Modal).
- [x] **Android Local Video Picker**: Built 3-column previewable video picker grid (`LocalVideoPicker.kt`) querying `MediaStore.Video.Media` with multi-selection checkmarks.
- [x] **Android Family Review Pane**: Built `FamilyReviewPane.kt` displaying `REVIEW_PENDING` items for the user's `familyId` with Heritage Genre dropdowns and "Approve & Publish" action.

### Milestone 39 — Android Jetpack WorkManager Background Upload Engine & Privacy Controls
- [x] **Persistent WorkManager Service**: Built `S3UploadWorker.kt` (`CoroutineWorker`) running 10MB chunked S3 uploads as a system-managed background service that survives app closure, orientation changes, and screen locks.
- [x] **Foreground Progress Notification**: Configured `S3UploadWorker` with an ongoing system notification bar item showing real-time upload progress (`Uploading Family Memory 2/5 (60%)...`).
- [x] **Manual Privacy Ingestion Mode (Default)**: Implemented `useAi: false` Manual Mode across Web Viewer and Android App, bypassing Bedrock Fargate extraction tasks and making uploads immediately available on the Review Board.
- [x] **AWS Zero AI Training Guarantee Disclosure**: Integrated interactive `?` privacy disclosure modals in `AlexandriaNavbar.kt` and `AppNavbar.tsx` displaying AWS Bedrock's enterprise zero-model-training guarantee.

### Milestone 40 — Video Search Engine & Ranked Results Overlay
- [x] **Top Banner Search Trigger**: Integrated top-right search button triggers in `AppNavbar.tsx` (Web) and `AlexandriaNavbar.kt` (Android).
- [x] **3-Tier Priority Search Ranking Algorithm**: Evaluates live search queries with case-insensitive priority sorting:
  - **Priority 1**: Title starts with search query (Prefix Match).
  - **Priority 2**: Title contains search query elsewhere (Substring Match).
  - **Priority 3**: Description contains search query (Content Match).
- [x] **Input Gating & Result Bounding**: Enforces $\ge$ 3-character query length gating and caps output to top 10 ranked matches.
- [x] **Selection Navigation**: Selecting any search result card closes the overlay and redirects directly to the Title Preview / Details Page (`/details` on Web, `Screen.Details` on Android).

### Milestone 41 — Family Vault Administrator Governance & RBAC
- [x] **Cognito Governance Claims**: Added server-managed `custom:isAdmin` and `custom:isApproved` attributes; customer app clients can read, but cannot write, these authorization claims.
- [x] **First-Member Bootstrap & Quarantine**: The first verified member is atomically established as the vault administrator; later members remain quarantined until approval.
- [x] **Family-Scoped Member Administration**: Added member roster, approval/rejection, promotion, and ban APIs backed by immutable server-side family bindings; bans revoke sessions and immediately quarantine API access.
- [x] **Catalog Authorization**: Pending users are denied catalog and upload access; family video deletion and metadata edits require same-vault administrator claims, including for full-catalog views.
- [x] **Cross-Platform Governance Panels**: Added member auditing and access management plus video metadata editing and deletion in the Desktop Viewer and Android app.

### Milestone 43 — "Recently Added" Dynamic Top Category Row
- [x] **Configurable Recency Threshold**: Centralized `RECENTLY_ADDED_THRESHOLD_DAYS = 14` config constants across Web and Android client modules.
- [x] **Premier Top Category Row**: Prepend `"Recently Added"` as the premier top category row above all Heritage Genres in `Home.tsx` (Web) and `CatalogScreen.kt` (Android).
- [x] **Timestamp Delta Evaluation**: Evaluates `lastUpdated` timestamp deltas ($\Delta t \le 14 \text{ Days}$) dynamically on the client without mutating the backend DynamoDB video `genre` attribute.
- [x] **Automatic Content Expiration**: Videos automatically transition off the "Recently Added" row after 14 days and continue displaying under their assigned Heritage Genre.

### Milestone 44 — Multi-Frame Timeline AI Sampling & Instant Post-Approval Playback
- [x] **FFmpeg 1fps Keyframe Tile Grid Extraction**: Configured Fargate metadata tasks (`transcoder/index.js`) to extract keyframes across the video timeline at 1 frame/sec and compile them into a high-resolution 3x3 tile grid (`keyframe_grid.jpg`).
- [x] **Enhanced Multimodal Bedrock Claude Vision Analysis**: Sent the multi-frame 3x3 timeline grid to Amazon Bedrock Claude Vision, giving the AI 9x higher visual context across scene transitions and actions without increasing Bedrock API token costs.
- [x] **Instant Post-Approval Playback**: Configured `mapToCdn` in `index.js` to serve direct CloudFront MP4 URLs (`videoUrl`) immediately upon publication approval (`0-second post-approval playback wait`), with heavy multi-bitrate HLS transcoding running asynchronously in the background.
- [x] **Human Review Gate Preservation**: Preserved mandatory `REVIEW_PENDING` review queue isolation until approved by a Vault Admin or family member.

### Milestone 45 — Dual-Track Architecture (Lambda Instant Metadata & Post-Approval Fargate HLS)
- [x] **Track 1 Instant Metadata Intake (< 3s Turnaround)**: Configured SQS upload events to trigger `OrchestratorLambda` for instant keyframe extraction, thumbnail S3 uploads, and Bedrock Claude Vision AI drafting in < 3 seconds with zero container cold starts.
- [x] **Track 2 Heavy HLS Transcoding**: Reserved 4-vCPU Fargate tasks exclusively for post-approval multi-bitrate HLS encoding when a Vault Admin or user publishes a video.
- [x] **Zero Idle Cloud Cost ($0.00 / Month)**: Bypassed 24/7 EC2 server costs while achieving 0-second cold starts for Review Board intake.
- [x] **IAM Permission Integration**: Updated `MediaProcessingStack.ts` to grant `s3:GetObject`/`s3:PutObject` on `ThumbnailBucket` and `bedrock:InvokeModel` permissions to `OrchestratorLambda`.

### Milestone 46 — Codebase Modularization & Parallel Deployments
- [ ] **Complexity Inventory**: Identify oversized or highly coupled source files and prioritize candidates using complexity, change frequency, and testability.
- [ ] **Behavior-Preserving Module Boundaries**: Decompose prioritized files into cohesive modules with explicit interfaces while preserving existing application and infrastructure behavior.
- [ ] **Independent Deployment Units**: Separate suitable services, applications, or infrastructure components so they can be built and deployed independently.
- [ ] **Parallel Pipeline Execution**: Update CI/CD dependencies and stages to build and deploy independent units concurrently, while retaining required ordering for shared resources and integration.
- [ ] **Verification & Rollback Safety**: Add or update targeted tests and deployment checks to validate module boundaries, cross-module contracts, and safe rollback.

### Milestone 38 — Venture Capital Pitch Package & Live Demo Harness
- [ ] **10-Slide Investor Pitch Deck**: Slide-by-slide narrative script and visual layout specifications.
- [ ] **Financial Model & Unit Economics Spreadsheet**: 3-year SaaS financial model (87% Gross Margins).
- [ ] **3-Minute Live Demo Script & Harness**: Minute-by-minute live software demo script.
- [ ] **Executive Teaser One-Pager**: 1-page PDF executive summary for VC introduction emails.

### Milestone 42 — AWS KMS Envelope Encryption & Data-at-Rest Security
- [ ] **Customer Managed KMS Key (CMK)**: Provision a Customer Managed Key with automated key rotation in `StorageStack.ts` (`kms.Key`).
- [ ] **S3 SSE-KMS Encryption**: Configure `MediaSourceBucket`, `HlsOutputBucket`, and `ThumbnailBucket` to enforce Server-Side Encryption with AWS KMS (`SSE-KMS`).
- [ ] **CloudFront OAC KMS Decryption Grant**: Grant `kms:Decrypt` authority exclusively to `CloudFrontOACRole`, `FargateTaskRole`, and `ScribeLambdaRole`, locking out unauthorized IAM principals and account intruders.
- [ ] **Zero-Latency Streaming Verification**: Verify that HLS video streaming over CloudFront CDN maintains millisecond playback startup with KMS envelope decryption.

---

## Requirement Coverage Map

Confirm each résumé requirement is provably demonstrated:

| Requirement | Where it's proven |
|---|---|
| Android SDK, Activity/Fragment lifecycle | Milestone 5 (player lifecycle across rotation/background/process death) |
| Thread management | Milestone 5 (coroutines for network + player events off main thread) |
| Custom views | Milestone 5 (custom seek bar / controls via Canvas) |
| Compose + animations | Milestones 5, 10 (Compose UI, fading controls, transitions, "For You" row) |
| Architecture patterns (MVVM, MVI) | Milestone 5 (MVVM browse screen, MVI player screen) + DI |
| Reactive frameworks (RxJava/Flow) | Milestone 5 (player events as Flow) |
| Testing + performance tools | Milestone 7 (unit tests + Android Profiler) |
| HLS (preferred) / DASH | Milestones 2-5 (packaged both, lead with HLS) |
| DRM (PlayReady/Widevine) | Milestone 8 (Widevine demo; PlayReady conceptual) |
| ABR algorithms | Milestone 5 (custom track-selection policy + switch visualization + throttled proof) |
| Captions CEA-608/708 | Milestones 2, 5 (packaged and rendered with toggle) |
| Codecs AVC/HEVC/AAC/EAC3 | Milestone 2 (transcode/handle) + Milestone 5 (overlay shows active codecs) |
| AWS Bedrock | Milestone 10, 36 (multimodal keyframe analysis & Heritage Genre classification) |

---

## Cost Guardrails (recap)

- Personal AWS account, own card.
- Budget alarm set on day one (~$10).
- FinOps Optimization: Removed VPC Interface Endpoints to achieve **$0.00 idle cost**.
- Target total out-of-pocket: a few dollars.

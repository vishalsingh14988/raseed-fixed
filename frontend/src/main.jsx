import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bell, Check, ChevronDown, ClipboardList, Download, FileText, Home, Lock, Search,
  ShieldCheck, Settings, Upload, Camera, X, Clock3, Trash2, ExternalLink,
  Plus, RefreshCw, Pencil, Moon, Sun, Heart, FileCheck2, LogOut, UserRound, LogIn, Mail, Receipt, Wallet, Sparkles, Languages, BarChart3
} from "lucide-react";
import "./styles.css";

const API = (import.meta.env.VITE_API_URL || "https://billproof-starter.onrender.com").replace(/\/+$/, "");
const NAV_FILTERS = {
  "My Bills": ["All Documents", "Uploaded Bills", "Mail Bills", "Needs Review"],
  "Warranty Tracker": ["Active Warranties", "No Warranty"],
  "Reminders": ["Expiring Soon", "Expired"],
};
const NAV = [
  [Home, "Home"], [FileText, "My Bills"], [ShieldCheck, "Warranty Tracker"],
  [Bell, "Reminders"], [BarChart3, "Reports"], [Settings, "Settings"]
];
// Guided-tour anchors for the sidebar entries (see GuidedTour below).
const TOUR_NAV_TARGETS = {
  "My Bills": "nav-bills",
  "Warranty Tracker": "nav-warranty",
  "Reminders": "nav-reminders",
  "Settings": "nav-settings",
};

// ------------------------------------------------------------------
// Language — English / हिंदी. Every user-visible UI string lives in
// STRINGS and is read through t(). The choice persists in
// localStorage ("raseed_lang", default English) and is mirrored in
// the module-level CURRENT_LANG so components outside App (landing,
// login, modals, the guided tour) read the same language; App owns
// the state and changing it re-renders the whole tree, so a switch
// is instant — no reload. Bill data (product names, sellers) and
// values stored on the server (warranty status, category, filter
// names) are never translated as data — only their on-screen labels
// are, through the *Label helpers below.
// ------------------------------------------------------------------
const STRINGS = {
  en: {
    "brandCaption": "YOUR PERSONAL BILL VAULT",
    "language": "Language",
    "nav.home": "Home",
    "nav.bills": "My Bills",
    "nav.warranty": "Warranty Tracker",
    "nav.reminders": "Reminders",
    "nav.reports": "Reports",
    "nav.settings": "Settings",
    "sidebar.noteTitle": "Never lose a bill again!",
    "sidebar.noteSub": "You shop, we remember.",
    "sidebar.safe": "Your bills, in one safe place",
    "status.active": "Active",
    "status.soon": "Expiring Soon",
    "status.expired": "Expired",
    "status.none": "No Warranty",
    "filter.all": "All Documents",
    "filter.uploaded": "Uploaded Bills",
    "filter.mail": "Mail Bills",
    "filter.review": "Needs Review",
    "filter.activeWarranties": "Active Warranties",
    "filter.noWarranty": "No Warranty",
    "filter.expiringSoon": "Expiring Soon",
    "filter.expired": "Expired",
    "cat.Other": "Other",
    "cat.Food": "Food",
    "cat.Travel": "Travel",
    "cat.Electronics": "Electronics",
    "cat.Fashion": "Fashion",
    "cat.Home & Kitchen": "Home & Kitchen",
    "cat.Appliances": "Appliances",
    "cat.Furniture": "Furniture",
    "cat.Personal care": "Personal care",
    "cat.Education": "Education",
    "cat.Health": "Health",
    "cat.Entertainment": "Entertainment",
    "cat.Bills & Utilities": "Bills & Utilities",
    "purpose.personal": "Personal bills",
    "purpose.family": "Family bills",
    "purpose.business": "Business / shop bills",
    "purpose.warranties": "Tracking warranties",
    "purpose.everything": "A bit of everything",
    "greeting": "Good evening",
    "greetingName": "Good evening, {name}",
    "guest": "Guest",
    "friend": "friend",
    "hiUser": "Hi, {name}",
    "logout": "Log out",
    "tryAgain": "Try again",
    "cancel": "Cancel",
    "dismiss": "Dismiss",
    "refresh": "Refresh",
    "viewAll": "View all",
    "purchase": "Purchase",
    "untitledBill": "Untitled bill",
    "sub.home": "Every purchase, safely kept in one place.",
    "sub.bills": "Find and manage all your purchase receipts.",
    "sub.warranty": "Know what is covered and what needs attention.",
    "sub.reminders": "Bills with warranties that need a little attention.",
    "sub.reports": "Your personal spending and warranty overview.",
    "sub.settings": "Make Raseed work the way you like.",
    // Landing page
    "landing.features": "Features",
    "landing.how": "How it works",
    "landing.featuresEyebrow": "WHY RASEED",
    "landing.featuresTitle": "Everything your bills need, in one place",
    "landing.howEyebrow": "HOW IT WORKS",
    "landing.howTitle": "Set up in three simple steps",
    "landing.login": "Login",
    "getStarted": "Get Started",
    "getStartedFree": "Get Started Free",
    "landing.heroTitle": "Every bill. Every warranty. One vault.",
    "landing.heroCopy": "Raseed keeps your receipts safe, tracks every warranty, and reminds you before coverage ends — automatically.",
    "landing.haveAccount": "I already have an account",
    "landing.assure": "Free to use · Google or email sign-in · Your bills stay private",
    "landing.footer": "Raseed — your bills, in one safe place.",
    "chip.warrantyActive": "Warranty active",
    "chip.daysLeft": "{n} days left",
    "chip.billSaved": "Bill saved",
    "feat.storage.title": "Smart Bill Storage",
    "feat.storage.copy": "Snap or upload any receipt — OCR reads the product, seller, date and amount, and files it away for you.",
    "feat.warranty.title": "Warranty Tracking",
    "feat.warranty.copy": "A live countdown on every warranty, with reminders 30, 7 and 1 day before it ends — never after.",
    "feat.gmail.title": "Gmail Auto-Import",
    "feat.gmail.copy": "Connect Gmail once and invoice emails are saved straight into your vault, automatically.",
    "how.1.title": "Upload or connect Gmail",
    "how.1.copy": "Add bills by photo or PDF, or let your inbox do it for you.",
    "how.2.title": "We extract & track",
    "how.2.copy": "Details and warranty dates are pulled out, organised and counted down.",
    "how.3.title": "Get reminded in time",
    "how.3.copy": "Warnings land before a warranty expires — while you can still use it.",
    // Login / sign-up page
    "login.heroTitle": "Your personal bill vault",
    "login.tagline": "All your bills, warranties and purchases — safely kept in one smart place.",
    "login.featStorage": "Bill storage",
    "login.featStorageSub": "Every receipt saved, searchable and always at hand.",
    "login.featWarranty": "Warranty tracking",
    "login.featWarrantySub": "Know what is covered, and get reminded before it expires.",
    "login.featGmail": "Gmail auto-import",
    "login.featGmailSub": "Invoice emails flow into your vault automatically.",
    "backHome": "← Back to home",
    "signup.title": "Create your account",
    "login.title": "Welcome back",
    "signup.copy": "Sign up with your email to start your own bill vault — it takes a few seconds, and your bills stay private to your account.",
    "login.copy": "Login to open your vault. Your bills stay private to your account — nothing is shared.",
    "field.name": "Your name",
    "field.email": "Email",
    "field.password": "Password",
    "password.phNew": "At least 8 characters",
    "password.ph": "Your password",
    "signup.busy": "Creating your account…",
    "login.busy": "Logging in…",
    "signup.cta": "Create account",
    "login.cta": "Log in",
    "or": "or",
    "continueGoogle": "Continue with Google",
    "signup.note": "Already have an account? Go back and tap Login. Signed up with Google before? Continue with Google — the same email is the same vault.",
    "login.note": "New to Raseed? Go back and tap Get Started — creating your account takes a few seconds, then three quick questions set up your vault.",
    "err.nameRequired": "Please tell us your name.",
    "err.emailInvalid": "Please enter a valid email address.",
    "err.passwordShort": "Your password needs at least 8 characters.",
    "err.passwordRequired": "Please enter your password.",
    "err.generic": "Something went wrong. Please try again.",
    "err.serverWake": "Could not reach the server — it may be waking up. Please try again in a few seconds.",
    // Top bar / search
    "search.placeholder": "Search bills, products or brands...",
    "search.clear": "Clear search",
    "search.none": "No bills match “{q}”",
    "syncing": "Syncing…",
    "syncGmail": "Sync Gmail",
    "connectGmail": "Connect Gmail",
    "bell.reminders": "Warranty reminders",
    // Home
    "hero.copy": "All your bills, warranties and purchases in one smart place.",
    "hero.loginPill": "Login to see your bills",
    "hero.uploadPill": "Search or upload a bill…",
    "hero.hand": "Scan, Save, Stay worry-free!",
    "stat.summaryAria": "Your bill summary",
    "stat.totalBills": "Total Bills",
    "stat.savedInVault": "saved in your vault",
    "stat.totalSpent": "Total Spent",
    "stat.acrossBills": "across {n} bills",
    "stat.activeWarranties": "Active Warranties",
    "stat.currentlyCovered": "currently covered",
    "stat.expiringSoon": "Expiring Soon",
    "stat.inNext30": "in next 30 days",
    "recentBills": "Recent Bills",
    "empty.vaultPersonal": "Your vault is personal — your bills appear here only after you login.",
    "loginWithGoogle": "Login with Google",
    "empty.noBillsTitle": "No bills here yet",
    "empty.noBillsSub": "Upload your first receipt and it will appear here.",
    "addBill": "Add a bill",
    "uploadCard.title": "Scan / Upload Bill",
    "uploadCard.sub": "Drag & drop or click to upload",
    "uploadCard.small": "Supports images, PDFs and screenshots",
    "uploadCard.guestSub": "Login first — your bills are saved to your own vault.",
    "rail.warrantyEmpty": "No warranties yet — bills with a warranty will show here with their days left.",
    "rail.lifetimeWarranty": "Lifetime warranty",
    "rail.expiredOn": "Expired on {date}",
    "rail.expiresOn": "Expires on {date}",
    "pill.lifetime": "Lifetime",
    "spending.title": "Your Spending",
    "spending.allTime": "All time",
    "spending.empty": "No spending yet — add bills and your spending chart will appear here.",
    "spending.total": "Total",
    "spending.seeMore": "See more · {n} more {cats}",
    "spending.category": "category",
    "spending.categories": "categories",
    "spending.eyebrow": "YOUR SPENDING",
    "spending.allCategories": "All categories",
    "spending.modalCopy": "Every category in your vault, biggest first — nothing is hidden.",
    // Bills panel (My Bills / Warranty Tracker)
    "panel.eyebrowManage": "MANAGE YOUR RECEIPTS",
    "panel.eyebrowCollection": "YOUR COLLECTION",
    "panel.eyebrowWarranty": "WARRANTY ALERTS",
    "panel.eyebrowSettings": "APP SETTINGS",
    "panel.recentlyAdded": "Recently added bills",
    "panel.warrantyOverview": "Warranty overview",
    "panel.upcomingReminders": "Upcoming warranty reminders",
    "panel.warrantySub": "Warranty details are shown here, not on the home page.",
    "panel.remindersSub": "Items marked expiring soon are listed first.",
    "panel.openBillSub": "Open a bill to view or update its details.",
    "agent.title": "Ask Raseed",
    "agent.sub": "Your bill agent — it searches, totals and checks your vault for you.",
    "agent.placeholder": "Try: How much did I spend on food? · Which bills need review? · Check all my bills",
    "agent.thinking": "Thinking…",
    "agent.ask": "Ask",
    "agent.showLess": "Show less",
    "agent.showAll": "Show all {n} bills",
    "agent.sorry": "Sorry — {msg}",
    "review.chip": "Needs review",
    "bill.amount": "AMOUNT",
    "bill.warrantyEnds": "WARRANTY ENDS",
    "bill.neverLifetime": "Never (lifetime)",
    "loading.bills": "Loading your bills…",
    "empty.noMatchTitle": "No matching bills",
    "empty.noMatchSub": "Try a different search.",
    "empty.filterTitle": "No bills in this view",
    "empty.filterSub": "You have {n} bill{s} saved, but none match “{filter}” right now.",
    "showAllDocs": "Show all documents",
    // Reminders view
    "reminder.label": "REMINDER",
    "reminder.daysLeft": "DAYS LEFT",
    "reminder.dayWarning": "{n}-day warning",
    "reminder.expiryDay": "Expiry day",
    "reminder.warrantyEnds": "Warranty ends {date}",
    "reminders.emptyTitle": "Nothing needs attention",
    "reminders.emptySub": "Warranties expiring soon, or already expired, will appear here.",
    // Settings
    "settings.preferences": "Preferences",
    "settings.preferencesSub": "Simple controls for your Raseed workspace.",
    "settings.remindersSub": "Show bills whose warranty is expiring soon.",
    "settings.remindersPaused": "Warranty reminders paused.",
    "settings.remindersEnabled": "Warranty reminders enabled.",
    "settings.toggleReminders": "Toggle reminders",
    "settings.appearance": "Appearance",
    "settings.appearanceSub": "Switch between light and dark themes.",
    "settings.lightMode": "Light mode",
    "settings.darkMode": "Dark mode",
    "settings.languageSub": "Switch the app between English and Hindi.",
    "settings.tour": "Guided tour",
    "settings.tourSub": "Replay the quick walkthrough — search, Gmail sync, uploads, warranties and reminders, one step at a time.",
    "settings.replayTour": "Replay tour",
    "settings.storage": "File storage",
    "settings.storageSub": "Uploads are sent to your backend; Cloudinary credentials stay server-side.",
    "settings.gmail": "Gmail import",
    "settings.gmailConnected": "Connected ({email}) — import invoice emails into your vault.",
    "settings.gmailDisconnected": "Connect Gmail to import invoice emails automatically.",
    "settings.scanning": "Scanning…",
    "settings.importBills": "Import bills",
    "settings.disconnect": "Disconnect",
    "settings.yourAccount": "Your account",
    "settings.age": "Age {age}",
    // Notices, Gmail sync and errors (app-generated)
    "notice.reminderDismissed": "Reminder dismissed.",
    "notice.billUploaded": "Bill uploaded and saved successfully.",
    "notice.billDeleted": "Bill deleted.",
    "notice.billUpdated": "Bill details updated.",
    "confirm.deleteBill": "Delete “{product}” and its stored file?",
    "gmail.scanning": "Scanning your Gmail… checked {checked} email{s}, imported {imported} new bill{s2} so far. New bills appear in your list below as they are found — no need to refresh.",
    "gmail.done": "Checked {checked} emails — imported {imported} new bill{s}",
    "gmail.skippedPart": ", skipped {n} (already saved or not bills)",
    "gmail.renew": "Your Gmail connection needs to be renewed — please connect Gmail again.",
    "gmail.failed": "Gmail import failed.",
    "gmail.starting": "Starting your Gmail scan…",
    "gmail.disconnected": "Gmail disconnected. Bills already imported stay in your vault — connect again any time to import more.",
    "gmail.disconnectFailed": "Could not disconnect Gmail.",
    "gmail.signinError": "Google sign-in did not complete: {err}",
    "err.loadBills": "Could not load bills.",
    "err.loadBillsSuffix": "{msg}. Check that the backend is running and its URL is correct.",
    "err.remindersLoad": "Could not load reminders.",
    "err.dismissReminder": "Could not dismiss reminder.",
    "err.deleteBill": "Could not delete bill.",
    "err.updateBill": "Could not update bill.",
    "err.agent": "The agent could not answer.",
    "err.upload": "Upload failed.",
    "err.profileSave": "Could not save your details.",
    "err.age": "Please enter your age.",
    // First-time profile questions
    "profile.welcome": "Welcome to Raseed",
    "profile.copy": "First time here? Three quick questions and your vault is ready.",
    "profile.purpose": "What will you use Raseed for?",
    "profile.age": "Your age",
    "profile.saving": "Saving…",
    "profile.switchAccount": "Sign in with a different account",
    // Guided tour chrome (step text is built by buildTourSteps)
    "tour.stepOf": "Step {a} of {b}",
    "tour.skip": "Skip tour",
    "tour.back": "Back",
    "tour.next": "Next",
    "tour.finish": "Start using Raseed",
    "tour.aria": "Guided tour",
    "tour.s1.title": "Search your vault",
    "tour.s1.text": "Find any bill in seconds — just type a product, brand or shop, and matches pop up as you type.",
    "tour.s2.title": "Sync Gmail",
    "tour.s2.text": "Connect Gmail once, and invoice emails land in your vault on their own. Tap this button anytime to fetch the latest bills.",
    "tour.s3.title": "Scan / Upload Bill",
    "tour.s3.text": "Bought something new? Tap here and drop a photo, PDF or screenshot of the bill — Raseed reads the details for you.",
    "tour.s4.title": "Your vault at a glance",
    "tour.s4.text": "Total bills, total spent and how many warranties are still active — always up to date, nothing to maintain.",
    "tour.s5.title": "Warranty Reminders",
    "tour.s5.text": "Warranties ending soon appear here with their days left, so you can plan service or a replacement in time.",
    "tour.s6.text": "Every receipt you save lives here. Open any bill to see its file, amount and warranty details.",
    "tour.s7.text": "One list for all your coverage — see what is still protected and what has already expired.",
    "tour.s8.text": "Expiring-soon and expired warranties collect here, so nothing slips quietly past its last date.",
    "tour.s9.text": "Theme, reminder preferences and your Gmail connection live here — connect or disconnect Gmail anytime. That's the tour — you're ready!",
    // Upload modal
    "upload.eyebrow": "ADD TO YOUR VAULT",
    "upload.title": "Scan / Upload a bill",
    "upload.copy": "Choose a receipt image or PDF. The backend will extract what it can.",
    "upload.choose": "Choose a bill to upload",
    "upload.formats": "JPG, PNG, WEBP or PDF · up to 12 MB",
    "upload.ready": "Ready to upload · {kb} KB",
    "upload.ocrRunning": "Reading your bill with OCR… {pct}%",
    "upload.ocrDone": "Bill text read by OCR — details will be filled in automatically. You can still correct them below.",
    "upload.ocrFailed": "Couldn’t read text from this image here — the server will try, and you can fill the details in below.",
    "upload.pdfNote": "PDF selected — its text will be extracted on the server when you upload.",
    "upload.ocrNote": "OCR reads your bill (in your browser for photos, on the server for PDFs) and fills in product, seller, date and amount. Check the saved details against your original bill.",
    "upload.chooseFirst": "Please choose a receipt image or PDF first.",
    "upload.uploading": "Uploading…",
    "upload.cta": "Upload bill",
    "form.product": "Product / item",
    "form.seller": "Seller / brand",
    "form.purchaseDate": "Purchase date",
    "form.amount": "Amount (₹)",
    "form.warrantyDuration": "Warranty duration",
    "form.category": "Category",
    "warr.none": "No warranty / unknown",
    "warr.3m": "3 months",
    "warr.6m": "6 months",
    "warr.1y": "1 year",
    "warr.2y": "2 years",
    "warr.3y": "3 years",
    "warr.5y": "5 years",
    "warr.10y": "10 years",
    // Bill detail modal
    "bill.eyebrow": "YOUR SAVED RECEIPT",
    "bill.editTitle": "Edit bill details",
    "bill.detailsTitle": "Bill details",
    "bill.purchaseRecord": "Purchase record",
    "bill.added": "Added {date}",
    "bill.reviewFallback": "The agent could not fully verify this bill — please check it once.",
    "bill.markCorrect": "Mark as correct",
    "bill.unknownCompany": "Unknown company",
    "bill.companyUnknown": "Company not identified — showing the default bill logo",
    "bill.fromGmail": "From Gmail",
    "bill.scanned": "Scanned bill",
    "badge.gmail": "Imported from Gmail",
    "badge.scan": "Scanned / uploaded bill",
    "form.productShort": "Product",
    "form.sellerShort": "Seller",
    "form.warrantyMonths": "Warranty months",
    "form.lifetime": "Lifetime warranty",
    "form.invoiceNo": "Invoice number",
    "form.orderNo": "Order number",
    "d.product": "PRODUCT",
    "d.seller": "SELLER",
    "d.purchaseDate": "PURCHASE DATE",
    "d.category": "CATEGORY",
    "d.receivedOn": "RECEIVED ON",
    "d.warrantyDuration": "WARRANTY DURATION",
    "d.invoiceNo": "INVOICE NUMBER",
    "d.orderNo": "ORDER NUMBER",
    "bill.months": "{n} months",
    "bill.notSpecified": "Not specified",
    "bill.opening": "Opening…",
    "bill.viewOriginal": "View original bill",
    "bill.hideText": "Hide bill text",
    "bill.noFile": "No original file was saved for this bill — it was imported from the email's text.",
    "bill.originalSheet": "ORIGINAL BILL · READ FROM THE EMAIL",
    "bill.openError": "Could not open the bill file. Please try again.",
    "bill.openErrorDetail": "Could not open the bill file — {detail}",
    "bill.delete": "Delete",
    "bill.saveChanges": "Save changes",
    "bill.editDetails": "Edit details",
    "warranty.expiredAria": "Warranty expired",
    "warranty.daysLeftAria": "{n} days of warranty left",
    "hero.secureBadge": "VAULT SECURE · YOUR BILLS STAY PRIVATE",
    "hero.autoSynced": "Auto-synced from Gmail",
    "hero.vault": "Vault",
    "hero.coverage": "coverage",
    "stat.thisMonth": "+{n} this month",
    "stat.coveredPct": "{pct}% covered",
    "stat.actionRequired": "Action required",
    "home.scanSub": "Add physical bills or PDFs for zero-effort organization",
    "home.scanSupport": "Supports invoices, shop slips, warranty cards, and digital receipts",
    "home.scanOcr": "Automatic OCR extraction for items, totals & expiry dates",
    "home.scanPrivate": "Private to your personal vault",
    "home.browseFiles": "Browse Files",
    "home.upcomingExpiries": "Upcoming Expiries",
    "home.expiriesSub": "Stay ahead of maintenance & service claims",
    "home.expiriesFoot": "Full warranty details live in the Warranty Tracker.",
    "home.syncBannerTitle": "Smart Sync Connected",
    "home.syncBannerSub": "Gmail auto-import is on — new invoice emails are added to your vault automatically.",
    "ledger.title": "Invoice Ledger",
    "ledger.autoSynced": "AUTO-SYNCED",
    "ledger.sub": "All your invoices, bills and digital receipts, organized in one private vault.",
    "ledger.searchPlaceholder": "Search merchant, product, or invoice…",
    "ledger.uploadNew": "Upload New Bill",
    "ledger.totalProtected": "Total Protected across {n} Bills",
    "ledger.summarySub": "Every bill in your vault, counted once — nothing hidden.",
    "ledger.exportCsv": "Export CSV",
    "ledger.all": "All",
    "ledger.sortBy": "Sort by:",
    "ledger.sort.dateNew": "Purchase Date (Newest)",
    "ledger.sort.dateOld": "Purchase Date (Oldest)",
    "ledger.sort.amountHigh": "Amount (High to Low)",
    "ledger.sort.amountLow": "Amount (Low to High)",
    "ledger.col.product": "PRODUCT & MERCHANT",
    "ledger.col.category": "CATEGORY",
    "ledger.col.date": "PURCHASE DATE",
    "ledger.col.amount": "AMOUNT",
    "ledger.col.status": "WARRANTY STATUS",
    "ledger.col.actions": "ACTIONS",
    "ledger.viewBill": "View Bill",
    "ledger.showing": "Showing {a}–{b} of {n} bills",
    "ledger.vaultNote": "Saved safely in your personal vault",
    "rem.activeCount": "{n} Active Reminders",
    "rem.sub": "Automated alerts before a warranty runs out — while you can still act on it.",
    "rem.gmailActive": "Gmail Auto-Sync Active",
    "rem.syncTitle": "Zero-Friction Document Sync",
    "rem.syncSubConnected": "Automated reminders with zero manual tracking. Connected to {email}.",
    "rem.syncSubDisconnected": "Connect Gmail in Settings and invoice emails will flow into your vault automatically.",
    "rem.runCheck": "Run Check",
    "rem.alertsTitle": "Scheduled Vault Alerts",
    "rem.sortedBy": "SORTED BY URGENCY",
    "rem.expiresOn": "Expires on {date}",
    "rem.timeline": "Warranty Timeline",
    "rem.daysLapsed": "{a} of {b} Days Lapsed",
    "rem.viewInvoice": "View Invoice",
    "rem.channelsTitle": "Delivery Channels",
    "rem.channelsSub": "How your warranty alerts reach you.",
    "rem.inapp": "In-App Reminders",
    "rem.inappSub": "Alerts appear here and on the bell icon, 30, 7 and 1 day before expiry.",
    "rem.emailAlerts": "Email Alerts",
    "rem.emailSub": "A summary in your inbox before a warranty ends.",
    "rem.comingSoon": "Coming soon",
    "rem.cadenceTitle": "Standard Cadence Protocol",
    "rem.cadence30": "Early Notice",
    "rem.cadence7": "Action Alert",
    "rem.cadence1": "Final Call",
    "rem.helpTitle": "Need to Claim Warranty?",
    "rem.helpCopy": "Keep the original invoice and warranty card handy — most brands ask for the invoice number when you raise a claim. Open any alert here to view its invoice.",
    "report.period.all": "All Time",
    "report.period.thisYear": "This Year",
    "report.period.lastYear": "Last Year",
    "report.download": "Download Report",
    "report.avgBill": "Average Bill Value",
    "report.perBill": "per bill",
    "report.underWarranty": "Under Active Warranty",
    "report.monthlyTitle": "Monthly Spending",
    "report.monthlySub": "What you spent, month by month",
    "report.byCategory": "Spending by Category",
    "report.topStores": "Top Stores",
    "report.storeBills": "{n} bills",
    "report.warrantyTitle": "Warranty Coverage",
    "report.warrantySub": "How much of your spending is still protected",
    "report.coveredValue": "Value covered",
    "report.noWarranty": "No warranties in this period yet — add a bill with a warranty and it will appear here.",
    "report.emptyTitle": "No bills in this period",
    "report.emptySub": "Try another period, or upload a bill and your report builds itself.",
    "report.unknownStore": "Unknown store",
    "report.generatedOn": "Generated on {date}",
    "report.col.month": "Month",
    "report.col.store": "Store",
    "report.col.bills": "Bills",
  },
  hi: {
    "brandCaption": "आपका निजी बिल वॉल्ट",
    "language": "भाषा",
    "nav.home": "होम",
    "nav.bills": "मेरे बिल",
    "nav.warranty": "वारंटी ट्रैकर",
    "nav.reminders": "रिमाइंडर",
    "nav.reports": "रिपोर्ट",
    "nav.settings": "सेटिंग्स",
    "sidebar.noteTitle": "अब कोई बिल नहीं खोएगा!",
    "sidebar.noteSub": "आप खरीदारी करें, हम याद रखें।",
    "sidebar.safe": "आपके बिल, एक सुरक्षित जगह पर",
    "status.active": "सक्रिय",
    "status.soon": "जल्द खत्म होगी",
    "status.expired": "खत्म हो गई",
    "status.none": "कोई वारंटी नहीं",
    "filter.all": "सभी दस्तावेज़",
    "filter.uploaded": "अपलोड किए बिल",
    "filter.mail": "मेल बिल",
    "filter.review": "जाँच ज़रूरी",
    "filter.activeWarranties": "सक्रिय वारंटी",
    "filter.noWarranty": "कोई वारंटी नहीं",
    "filter.expiringSoon": "जल्द खत्म होने वाली",
    "filter.expired": "खत्म हो चुकी",
    "cat.Other": "अन्य",
    "cat.Food": "खाना",
    "cat.Travel": "यात्रा",
    "cat.Electronics": "इलेक्ट्रॉनिक्स",
    "cat.Fashion": "फ़ैशन",
    "cat.Home & Kitchen": "घर और रसोई",
    "cat.Appliances": "उपकरण",
    "cat.Furniture": "फ़र्नीचर",
    "cat.Personal care": "निजी देखभाल",
    "cat.Education": "शिक्षा",
    "cat.Health": "स्वास्थ्य",
    "cat.Entertainment": "मनोरंजन",
    "cat.Bills & Utilities": "बिल और उपयोगिताएँ",
    "purpose.personal": "निजी बिल",
    "purpose.family": "परिवार के बिल",
    "purpose.business": "व्यापार / दुकान के बिल",
    "purpose.warranties": "वारंटी ट्रैक करना",
    "purpose.everything": "थोड़ा-थोड़ा सब कुछ",
    "greeting": "शुभ संध्या",
    "greetingName": "शुभ संध्या, {name}",
    "guest": "मेहमान",
    "friend": "दोस्त",
    "hiUser": "नमस्ते, {name}",
    "logout": "लॉग आउट",
    "tryAgain": "फिर से कोशिश करें",
    "cancel": "रद्द करें",
    "dismiss": "हटाएं",
    "refresh": "रीफ़्रेश",
    "viewAll": "सभी देखें",
    "purchase": "खरीदारी",
    "untitledBill": "बिना नाम का बिल",
    "sub.home": "हर खरीदारी, एक ही जगह सुरक्षित।",
    "sub.bills": "अपनी सभी खरीद रसीदें खोजें और संभालें।",
    "sub.warranty": "जानें क्या कवर है और किस पर ध्यान देना है।",
    "sub.reminders": "वे बिल जिनकी वारंटी पर थोड़ा ध्यान देना है।",
    "sub.reports": "आपके निजी खर्च और वारंटी की झलक।",
    "sub.settings": "Raseed को अपने हिसाब से चलाएं।",
    "landing.features": "फ़ीचर्स",
    "landing.how": "यह कैसे काम करता है",
    "landing.featuresEyebrow": "रसीद ही क्यों",
    "landing.featuresTitle": "आपके बिलों के लिए सब कुछ, एक ही जगह",
    "landing.howEyebrow": "यह कैसे काम करता है",
    "landing.howTitle": "तीन आसान चरणों में शुरू करें",
    "landing.login": "लॉगिन",
    "getStarted": "शुरू करें",
    "getStartedFree": "मुफ़्त में शुरू करें",
    "landing.heroTitle": "हर बिल। हर वारंटी। एक वॉल्ट।",
    "landing.heroCopy": "Raseed आपकी रसीदें सुरक्षित रखता है, हर वारंटी ट्रैक करता है, और कवरेज खत्म होने से पहले अपने आप याद दिलाता है।",
    "landing.haveAccount": "मेरा पहले से अकाउंट है",
    "landing.assure": "मुफ़्त उपयोग · Google या ईमेल से साइन-इन · आपके बिल निजी रहते हैं",
    "landing.footer": "Raseed — आपके बिल, एक सुरक्षित जगह पर।",
    "chip.warrantyActive": "वारंटी सक्रिय",
    "chip.daysLeft": "{n} दिन बचे",
    "chip.billSaved": "बिल सेव हो गया",
    "feat.storage.title": "स्मार्ट बिल स्टोरेज",
    "feat.storage.copy": "किसी भी रसीद की फोटो लें या अपलोड करें — OCR प्रोडक्ट, विक्रेता, तारीख और रकम पढ़कर उसे आपके लिए संभाल देता है।",
    "feat.warranty.title": "वारंटी ट्रैकिंग",
    "feat.warranty.copy": "हर वारंटी पर लाइव काउंटडाउन, और खत्म होने से 30, 7 और 1 दिन पहले रिमाइंडर — कभी बाद में नहीं।",
    "feat.gmail.title": "Gmail ऑटो-इम्पोर्ट",
    "feat.gmail.copy": "Gmail एक बार कनेक्ट करें और इनवॉइस ईमेल अपने आप सीधे आपके वॉल्ट में सेव हो जाएंगे।",
    "how.1.title": "अपलोड करें या Gmail कनेक्ट करें",
    "how.1.copy": "फोटो या PDF से बिल जोड़ें, या अपने इनबॉक्स को यह काम करने दें।",
    "how.2.title": "हम जानकारी निकालते और ट्रैक करते हैं",
    "how.2.copy": "जानकारी और वारंटी की तारीखें निकालकर व्यवस्थित की जाती हैं और काउंटडाउन चलता है।",
    "how.3.title": "समय पर रिमाइंडर पाएं",
    "how.3.copy": "वारंटी खत्म होने से पहले चेतावनी मिलती है — जब आप उसका उपयोग कर सकते हैं।",
    "login.heroTitle": "आपका निजी बिल वॉल्ट",
    "login.tagline": "आपके सभी बिल, वारंटी और खरीदारी — एक ही स्मार्ट जगह पर सुरक्षित।",
    "login.featStorage": "बिल स्टोरेज",
    "login.featStorageSub": "हर रसीद सेव, खोजने योग्य और हमेशा आपके पास।",
    "login.featWarranty": "वारंटी ट्रैकिंग",
    "login.featWarrantySub": "जानें क्या कवर है, और खत्म होने से पहले रिमाइंडर पाएं।",
    "login.featGmail": "Gmail ऑटो-इम्पोर्ट",
    "login.featGmailSub": "इनवॉइस ईमेल अपने आप आपके वॉल्ट में आ जाते हैं।",
    "backHome": "← होम पर वापस",
    "signup.title": "अपना अकाउंट बनाएं",
    "login.title": "फिर से स्वागत है",
    "signup.copy": "अपना बिल वॉल्ट शुरू करने के लिए ईमेल से साइन अप करें — बस कुछ सेकंड लगेंगे, और आपके बिल सिर्फ आपके अकाउंट में रहेंगे।",
    "login.copy": "अपना वॉल्ट खोलने के लिए लॉगिन करें। आपके बिल सिर्फ आपके अकाउंट में रहते हैं — कुछ भी शेयर नहीं होता।",
    "field.name": "आपका नाम",
    "field.email": "ईमेल",
    "field.password": "पासवर्ड",
    "password.phNew": "कम से कम 8 अक्षर",
    "password.ph": "आपका पासवर्ड",
    "signup.busy": "आपका अकाउंट बन रहा है…",
    "login.busy": "लॉगिन हो रहा है…",
    "signup.cta": "अकाउंट बनाएं",
    "login.cta": "लॉगिन",
    "or": "या",
    "continueGoogle": "Google से जारी रखें",
    "signup.note": "पहले से अकाउंट है? वापस जाकर लॉगिन दबाएं। पहले Google से साइन अप किया था? Google से जारी रखें — वही ईमेल, वही वॉल्ट।",
    "login.note": "Raseed पर नए हैं? वापस जाकर Get Started दबाएं — अकाउंट बनने में कुछ सेकंड लगेंगे, फिर तीन आसान सवालों से आपका वॉल्ट तैयार हो जाएगा।",
    "err.nameRequired": "कृपया अपना नाम बताएं।",
    "err.emailInvalid": "कृपया सही ईमेल पता लिखें।",
    "err.passwordShort": "पासवर्ड में कम से कम 8 अक्षर होने चाहिए।",
    "err.passwordRequired": "कृपया अपना पासवर्ड लिखें।",
    "err.generic": "कुछ गड़बड़ हो गई। कृपया फिर से कोशिश करें।",
    "err.serverWake": "सर्वर से संपर्क नहीं हुआ — वह जाग रहा हो सकता है। कृपया कुछ सेकंड बाद फिर कोशिश करें।",
    "search.placeholder": "बिल, प्रोडक्ट या ब्रांड खोजें...",
    "search.clear": "खोज साफ़ करें",
    "search.none": "“{q}” से कोई बिल मेल नहीं खाता",
    "syncing": "सिंक हो रहा है…",
    "syncGmail": "Gmail सिंक करें",
    "connectGmail": "Gmail कनेक्ट करें",
    "bell.reminders": "वारंटी रिमाइंडर",
    "hero.copy": "आपके सभी बिल, वारंटी और खरीदारी एक ही स्मार्ट जगह पर।",
    "hero.loginPill": "अपने बिल देखने के लिए लॉगिन करें",
    "hero.uploadPill": "बिल खोजें या अपलोड करें…",
    "hero.hand": "स्कैन करें, सेव करें, बेफ़िक्र रहें!",
    "stat.summaryAria": "आपके बिलों का सारांश",
    "stat.totalBills": "कुल बिल",
    "stat.savedInVault": "आपके वॉल्ट में सेव",
    "stat.totalSpent": "कुल खर्च",
    "stat.acrossBills": "{n} बिलों में",
    "stat.activeWarranties": "सक्रिय वारंटी",
    "stat.currentlyCovered": "अभी कवर हैं",
    "stat.expiringSoon": "जल्द खत्म होने वाली",
    "stat.inNext30": "अगले 30 दिनों में",
    "recentBills": "हाल के बिल",
    "empty.vaultPersonal": "आपका वॉल्ट निजी है — आपके बिल लॉगिन के बाद ही यहाँ दिखेंगे।",
    "loginWithGoogle": "Google से लॉगिन करें",
    "empty.noBillsTitle": "अभी यहाँ कोई बिल नहीं है",
    "empty.noBillsSub": "अपनी पहली रसीद अपलोड करें, वह यहाँ दिखेगी।",
    "addBill": "बिल जोड़ें",
    "uploadCard.title": "बिल स्कैन / अपलोड करें",
    "uploadCard.sub": "खींचकर छोड़ें या क्लिक करके अपलोड करें",
    "uploadCard.small": "इमेज, PDF और स्क्रीनशॉट चलते हैं",
    "uploadCard.guestSub": "पहले लॉगिन करें — आपके बिल आपके अपने वॉल्ट में सेव होते हैं।",
    "rail.warrantyEmpty": "अभी कोई वारंटी नहीं — वारंटी वाले बिल यहाँ बचे दिनों के साथ दिखेंगे।",
    "rail.lifetimeWarranty": "लाइफ़टाइम वारंटी",
    "rail.expiredOn": "{date} को खत्म",
    "rail.expiresOn": "{date} को खत्म होगी",
    "pill.lifetime": "लाइफ़टाइम",
    "spending.title": "आपका खर्च",
    "spending.allTime": "सभी समय",
    "spending.empty": "अभी कोई खर्च नहीं — बिल जोड़ें और आपका खर्च चार्ट यहाँ दिखेगा।",
    "spending.total": "कुल",
    "spending.seeMore": "और देखें · {n} और {cats}",
    "spending.category": "श्रेणी",
    "spending.categories": "श्रेणियाँ",
    "spending.eyebrow": "आपका खर्च",
    "spending.allCategories": "सभी श्रेणियाँ",
    "spending.modalCopy": "आपके वॉल्ट की हर श्रेणी, सबसे बड़ी पहले — कुछ भी छिपा नहीं है।",
    "panel.eyebrowManage": "अपनी रसीदें संभालें",
    "panel.eyebrowCollection": "आपका कलेक्शन",
    "panel.eyebrowWarranty": "वारंटी अलर्ट",
    "panel.eyebrowSettings": "ऐप सेटिंग्स",
    "panel.recentlyAdded": "हाल में जोड़े गए बिल",
    "panel.warrantyOverview": "वारंटी सारांश",
    "panel.upcomingReminders": "आने वाले वारंटी रिमाइंडर",
    "panel.warrantySub": "वारंटी की जानकारी यहाँ दिखती है, होम पेज पर नहीं।",
    "panel.remindersSub": "जल्द खत्म होने वाले बिल पहले दिखते हैं।",
    "panel.openBillSub": "जानकारी देखने या बदलने के लिए बिल खोलें।",
    "agent.title": "Raseed से पूछें",
    "agent.sub": "आपका बिल एजेंट — यह आपके लिए वॉल्ट में खोजता, जोड़ता और जाँचता है।",
    "agent.placeholder": "पूछें: खाने पर कितना खर्च हुआ? · किन बिलों की जाँच ज़रूरी है? · मेरे सभी बिल देखें",
    "agent.thinking": "सोच रहा है…",
    "agent.ask": "पूछें",
    "agent.showLess": "कम दिखाएं",
    "agent.showAll": "सभी {n} बिल दिखाएं",
    "agent.sorry": "क्षमा करें — {msg}",
    "review.chip": "जाँच ज़रूरी",
    "bill.amount": "रकम",
    "bill.warrantyEnds": "वारंटी खत्म",
    "bill.neverLifetime": "कभी नहीं (लाइफ़टाइम)",
    "loading.bills": "आपके बिल लोड हो रहे हैं…",
    "empty.noMatchTitle": "कोई मेल खाता बिल नहीं",
    "empty.noMatchSub": "कुछ और खोजकर देखें।",
    "empty.filterTitle": "इस दृश्य में कोई बिल नहीं",
    "empty.filterSub": "आपके पास {n} बिल{s} सेव हैं, लेकिन अभी कोई “{filter}” से मेल नहीं खाता।",
    "showAllDocs": "सभी दस्तावेज़ दिखाएं",
    "reminder.label": "रिमाइंडर",
    "reminder.daysLeft": "बचे दिन",
    "reminder.dayWarning": "{n} दिन पहले की चेतावनी",
    "reminder.expiryDay": "खत्म होने का दिन",
    "reminder.warrantyEnds": "वारंटी {date} को खत्म",
    "reminders.emptyTitle": "अभी किसी चीज़ पर ध्यान देने की ज़रूरत नहीं",
    "reminders.emptySub": "जल्द खत्म होने वाली या खत्म हो चुकी वारंटी यहाँ दिखेंगी।",
    "settings.preferences": "प्राथमिकताएँ",
    "settings.preferencesSub": "आपके Raseed वर्कस्पेस के लिए आसान सेटिंग।",
    "settings.remindersSub": "जिन बिलों की वारंटी जल्द खत्म हो रही है, वे दिखाएं।",
    "settings.remindersPaused": "वारंटी रिमाइंडर रोके गए।",
    "settings.remindersEnabled": "वारंटी रिमाइंडर चालू किए गए।",
    "settings.toggleReminders": "रिमाइंडर चालू/बंद करें",
    "settings.appearance": "दिखावट",
    "settings.appearanceSub": "लाइट और डार्क थीम के बीच बदलें।",
    "settings.lightMode": "लाइट मोड",
    "settings.darkMode": "डार्क मोड",
    "settings.languageSub": "ऐप को English और हिंदी के बीच बदलें।",
    "settings.tour": "गाइडेड टूर",
    "settings.tourSub": "छोटा वॉकथ्रू फिर से देखें — खोज, Gmail सिंक, अपलोड, वारंटी और रिमाइंडर, एक-एक चरण में।",
    "settings.replayTour": "टूर फिर से देखें",
    "settings.storage": "फ़ाइल स्टोरेज",
    "settings.storageSub": "अपलोड आपके बैकएंड पर जाते हैं; Cloudinary जानकारी सर्वर पर ही रहती है।",
    "settings.gmail": "Gmail इम्पोर्ट",
    "settings.gmailConnected": "कनेक्ट है ({email}) — इनवॉइस ईमेल आपके वॉल्ट में इम्पोर्ट करें।",
    "settings.gmailDisconnected": "इनवॉइस ईमेल अपने आप इम्पोर्ट करने के लिए Gmail कनेक्ट करें।",
    "settings.scanning": "स्कैन हो रहा है…",
    "settings.importBills": "बिल इम्पोर्ट करें",
    "settings.disconnect": "डिसकनेक्ट करें",
    "settings.yourAccount": "आपका अकाउंट",
    "settings.age": "उम्र {age}",
    "notice.reminderDismissed": "रिमाइंडर हटाया गया।",
    "notice.billUploaded": "बिल अपलोड होकर सेव हो गया।",
    "notice.billDeleted": "बिल हटाया गया।",
    "notice.billUpdated": "बिल की जानकारी अपडेट हो गई।",
    "confirm.deleteBill": "“{product}” और उसकी सेव फ़ाइल हटाएं?",
    "gmail.scanning": "आपका Gmail स्कैन हो रहा है… {checked} ईमेल देखे, अब तक {imported} नए बिल इम्पोर्ट हुए। नए बिल मिलते ही नीचे आपकी सूची में दिख जाएंगे — रीफ़्रेश करने की ज़रूरत नहीं।",
    "gmail.done": "{checked} ईमेल देखे — {imported} नए बिल इम्पोर्ट हुए",
    "gmail.skippedPart": ", {n} छोड़े गए (पहले से सेव या बिल नहीं)",
    "gmail.renew": "आपका Gmail कनेक्शन फिर से जोड़ना होगा — कृपया Gmail फिर से कनेक्ट करें।",
    "gmail.failed": "Gmail इम्पोर्ट नहीं हो पाया।",
    "gmail.starting": "आपका Gmail स्कैन शुरू हो रहा है…",
    "gmail.disconnected": "Gmail डिसकनेक्ट हो गया। पहले से इम्पोर्ट बिल आपके वॉल्ट में रहेंगे — और इम्पोर्ट करने के लिए कभी भी फिर कनेक्ट करें।",
    "gmail.disconnectFailed": "Gmail डिसकनेक्ट नहीं हो पाया।",
    "gmail.signinError": "Google साइन-इन पूरा नहीं हुआ: {err}",
    "err.loadBills": "बिल लोड नहीं हो पाए।",
    "err.loadBillsSuffix": "{msg}। जाँचें कि बैकएंड चल रहा है और उसका URL सही है।",
    "err.remindersLoad": "रिमाइंडर लोड नहीं हो पाए।",
    "err.dismissReminder": "रिमाइंडर नहीं हट पाया।",
    "err.deleteBill": "बिल नहीं हट पाया।",
    "err.updateBill": "बिल अपडेट नहीं हो पाया।",
    "err.agent": "एजेंट जवाब नहीं दे पाया।",
    "err.upload": "अपलोड नहीं हो पाया।",
    "err.profileSave": "आपकी जानकारी सेव नहीं हो पाई।",
    "err.age": "कृपया अपनी उम्र लिखें।",
    "profile.welcome": "Raseed में आपका स्वागत है",
    "profile.copy": "पहली बार आए हैं? तीन आसान सवाल और आपका वॉल्ट तैयार।",
    "profile.purpose": "आप Raseed का उपयोग किसके लिए करेंगे?",
    "profile.age": "आपकी उम्र",
    "profile.saving": "सेव हो रहा है…",
    "profile.switchAccount": "दूसरे अकाउंट से साइन इन करें",
    "tour.stepOf": "चरण {a} / {b}",
    "tour.skip": "टूर छोड़ें",
    "tour.back": "पीछे",
    "tour.next": "आगे",
    "tour.finish": "Raseed का उपयोग शुरू करें",
    "tour.aria": "गाइडेड टूर",
    "tour.s1.title": "अपना वॉल्ट खोजें",
    "tour.s1.text": "कुछ ही सेकंड में कोई भी बिल खोजें — बस प्रोडक्ट, ब्रांड या दुकान का नाम लिखें, लिखते ही मेल खाते बिल दिख जाएंगे।",
    "tour.s2.title": "Gmail सिंक करें",
    "tour.s2.text": "Gmail एक बार कनेक्ट करें, और इनवॉइस ईमेल अपने आप आपके वॉल्ट में आ जाएंगे। ताज़ा बिल लाने के लिए यह बटन कभी भी दबाएं।",
    "tour.s3.title": "बिल स्कैन / अपलोड करें",
    "tour.s3.text": "कुछ नया खरीदा? यहाँ दबाकर बिल की फोटो, PDF या स्क्रीनशॉट डालें — Raseed जानकारी खुद पढ़ लेगा।",
    "tour.s4.title": "आपका वॉल्ट एक नज़र में",
    "tour.s4.text": "कुल बिल, कुल खर्च और कितनी वारंटी अभी सक्रिय हैं — हमेशा अपडेट, आपको कुछ संभालना नहीं।",
    "tour.s5.title": "वारंटी रिमाइंडर",
    "tour.s5.text": "जल्द खत्म होने वाली वारंटी यहाँ बचे दिनों के साथ दिखती है, ताकि आप समय पर सर्विस या रिप्लेसमेंट की योजना बना सकें।",
    "tour.s6.text": "आपकी हर सेव की हुई रसीद यहाँ रहती है। कोई भी बिल खोलकर उसकी फ़ाइल, रकम और वारंटी जानकारी देखें।",
    "tour.s7.text": "आपके सभी कवरेज की एक ही सूची — देखें क्या अभी सुरक्षित है और क्या खत्म हो चुका है।",
    "tour.s8.text": "जल्द खत्म होने वाली और खत्म हो चुकी वारंटी यहाँ इकट्ठा होती हैं, ताकि कोई तारीख चुपचाप न निकल जाए।",
    "tour.s9.text": "थीम, रिमाइंडर सेटिंग और आपका Gmail कनेक्शन यहाँ है — Gmail कभी भी कनेक्ट या डिसकनेक्ट करें। टूर खत्म — आप तैयार हैं!",
    "upload.eyebrow": "अपने वॉल्ट में जोड़ें",
    "upload.title": "बिल स्कैन / अपलोड करें",
    "upload.copy": "रसीद की इमेज या PDF चुनें। बैकएंड जो जानकारी निकाल सकता है, निकालेगा।",
    "upload.choose": "अपलोड करने के लिए बिल चुनें",
    "upload.formats": "JPG, PNG, WEBP या PDF · अधिकतम 12 MB",
    "upload.ready": "अपलोड के लिए तैयार · {kb} KB",
    "upload.ocrRunning": "OCR से आपका बिल पढ़ा जा रहा है… {pct}%",
    "upload.ocrDone": "OCR ने बिल का टेक्स्ट पढ़ लिया — जानकारी अपने आप भर जाएगी। आप नीचे उसे सुधार भी सकते हैं।",
    "upload.ocrFailed": "इस इमेज से यहाँ टेक्स्ट नहीं पढ़ा जा सका — सर्वर कोशिश करेगा, और आप नीचे जानकारी भर सकते हैं।",
    "upload.pdfNote": "PDF चुना गया — अपलोड करने पर इसका टेक्स्ट सर्वर पर निकाला जाएगा।",
    "upload.ocrNote": "OCR आपका बिल पढ़ता है (फोटो के लिए आपके ब्राउज़र में, PDF के लिए सर्वर पर) और प्रोडक्ट, विक्रेता, तारीख और रकम भर देता है। सेव जानकारी को अपने असली बिल से मिलाकर देखें।",
    "upload.chooseFirst": "कृपया पहले रसीद की इमेज या PDF चुनें।",
    "upload.uploading": "अपलोड हो रहा है…",
    "upload.cta": "बिल अपलोड करें",
    "form.product": "प्रोडक्ट / सामान",
    "form.seller": "विक्रेता / ब्रांड",
    "form.purchaseDate": "खरीद की तारीख",
    "form.amount": "रकम (₹)",
    "form.warrantyDuration": "वारंटी अवधि",
    "form.category": "श्रेणी",
    "warr.none": "कोई वारंटी नहीं / पता नहीं",
    "warr.3m": "3 महीने",
    "warr.6m": "6 महीने",
    "warr.1y": "1 साल",
    "warr.2y": "2 साल",
    "warr.3y": "3 साल",
    "warr.5y": "5 साल",
    "warr.10y": "10 साल",
    "bill.eyebrow": "आपकी सेव रसीद",
    "bill.editTitle": "बिल की जानकारी बदलें",
    "bill.detailsTitle": "बिल की जानकारी",
    "bill.purchaseRecord": "खरीद रिकॉर्ड",
    "bill.added": "{date} को जोड़ा गया",
    "bill.reviewFallback": "एजेंट इस बिल की पूरी जाँच नहीं कर पाया — कृपया एक बार देख लें।",
    "bill.markCorrect": "सही है, ऐसे ही रखें",
    "bill.unknownCompany": "अज्ञात कंपनी",
    "bill.companyUnknown": "कंपनी की पहचान नहीं हुई — डिफ़ॉल्ट बिल लोगो दिखाया जा रहा है",
    "bill.fromGmail": "Gmail से",
    "bill.scanned": "स्कैन किया बिल",
    "badge.gmail": "Gmail से इम्पोर्ट",
    "badge.scan": "स्कैन / अपलोड किया बिल",
    "form.productShort": "प्रोडक्ट",
    "form.sellerShort": "विक्रेता",
    "form.warrantyMonths": "वारंटी (महीने)",
    "form.lifetime": "लाइफ़टाइम वारंटी",
    "form.invoiceNo": "इनवॉइस नंबर",
    "form.orderNo": "ऑर्डर नंबर",
    "d.product": "प्रोडक्ट",
    "d.seller": "विक्रेता",
    "d.purchaseDate": "खरीद की तारीख",
    "d.category": "श्रेणी",
    "d.receivedOn": "प्राप्ति तारीख",
    "d.warrantyDuration": "वारंटी अवधि",
    "d.invoiceNo": "इनवॉइस नंबर",
    "d.orderNo": "ऑर्डर नंबर",
    "bill.months": "{n} महीने",
    "bill.notSpecified": "बताई नहीं गई",
    "bill.opening": "खुल रहा है…",
    "bill.viewOriginal": "असली बिल देखें",
    "bill.hideText": "बिल टेक्स्ट छिपाएं",
    "bill.noFile": "इस बिल की असली फ़ाइल सेव नहीं है — यह ईमेल के टेक्स्ट से इम्पोर्ट हुआ था।",
    "bill.originalSheet": "असली बिल · ईमेल से पढ़ा गया",
    "bill.openError": "बिल फ़ाइल नहीं खुल पाई। कृपया फिर कोशिश करें।",
    "bill.openErrorDetail": "बिल फ़ाइल नहीं खुल पाई — {detail}",
    "bill.delete": "हटाएं",
    "bill.saveChanges": "बदलाव सेव करें",
    "bill.editDetails": "जानकारी बदलें",
    "warranty.expiredAria": "वारंटी खत्म हो गई",
    "warranty.daysLeftAria": "वारंटी के {n} दिन बचे",
    "hero.secureBadge": "वॉल्ट सुरक्षित · आपके बिल निजी रहते हैं",
    "hero.autoSynced": "Gmail से ऑटो-सिंक",
    "hero.vault": "वॉल्ट",
    "hero.coverage": "कवरेज",
    "stat.thisMonth": "+{n} इस महीने",
    "stat.coveredPct": "{pct}% कवर",
    "stat.actionRequired": "कार्रवाई ज़रूरी",
    "home.scanSub": "बिना मेहनत के संगठन के लिए कागज़ी बिल या PDF जोड़ें",
    "home.scanSupport": "इनवॉइस, दुकान की पर्ची, वारंटी कार्ड और डिजिटल रसीदें चलती हैं",
    "home.scanOcr": "सामान, कुल रकम और एक्सपायरी तारीख के लिए ऑटोमैटिक OCR",
    "home.scanPrivate": "आपके निजी वॉल्ट तक ही सीमित",
    "home.browseFiles": "फ़ाइलें चुनें",
    "home.upcomingExpiries": "आने वाली एक्सपायरी",
    "home.expiriesSub": "मेंटेनेंस और सर्विस क्लेम से पहले तैयार रहें",
    "home.expiriesFoot": "वारंटी की पूरी जानकारी वारंटी ट्रैकर में है।",
    "home.syncBannerTitle": "स्मार्ट सिंक कनेक्टेड",
    "home.syncBannerSub": "Gmail ऑटो-इम्पोर्ट चालू है — नए इनवॉइस ईमेल अपने आप आपके वॉल्ट में जुड़ते हैं।",
    "ledger.title": "इनवॉइस लेजर",
    "ledger.autoSynced": "ऑटो-सिंक",
    "ledger.sub": "आपके सभी इनवॉइस, बिल और डिजिटल रसीदें, एक निजी वॉल्ट में व्यवस्थित।",
    "ledger.searchPlaceholder": "दुकान, प्रोडक्ट या इनवॉइस खोजें…",
    "ledger.uploadNew": "नया बिल अपलोड करें",
    "ledger.totalProtected": "कुल {n} बिलों में सुरक्षित",
    "ledger.summarySub": "आपके वॉल्ट का हर बिल, एक बार गिना गया — कुछ छिपा नहीं।",
    "ledger.exportCsv": "CSV निर्यात",
    "ledger.all": "सभी",
    "ledger.sortBy": "क्रम:",
    "ledger.sort.dateNew": "खरीद तारीख (नवीनतम)",
    "ledger.sort.dateOld": "खरीद तारीख (सबसे पुरानी)",
    "ledger.sort.amountHigh": "रकम (अधिक से कम)",
    "ledger.sort.amountLow": "रकम (कम से अधिक)",
    "ledger.col.product": "प्रोडक्ट और दुकान",
    "ledger.col.category": "श्रेणी",
    "ledger.col.date": "खरीद तारीख",
    "ledger.col.amount": "रकम",
    "ledger.col.status": "वारंटी स्थिति",
    "ledger.col.actions": "एक्शन",
    "ledger.viewBill": "बिल देखें",
    "ledger.showing": "{n} बिलों में से {a}–{b} दिख रहे हैं",
    "ledger.vaultNote": "आपके निजी वॉल्ट में सुरक्षित",
    "rem.activeCount": "{n} सक्रिय रिमाइंडर",
    "rem.sub": "वारंटी खत्म होने से पहले ऑटोमैटिक अलर्ट — जब आप अभी कुछ कर सकें।",
    "rem.gmailActive": "Gmail ऑटो-सिंक सक्रिय",
    "rem.syncTitle": "ज़ीरो-फ्रिक्शन डॉक्यूमेंट सिंक",
    "rem.syncSubConnected": "बिना मैनुअल ट्रैकिंग के ऑटोमैटिक रिमाइंडर। {email} से कनेक्टेड।",
    "rem.syncSubDisconnected": "सेटिंग्स में Gmail कनेक्ट करें और इनवॉइस ईमेल अपने आप आपके वॉल्ट में आएंगे।",
    "rem.runCheck": "चेक चलाएं",
    "rem.alertsTitle": "शेड्यूल किए वॉल्ट अलर्ट",
    "rem.sortedBy": "ज़रूरत के क्रम में",
    "rem.expiresOn": "{date} को खत्म",
    "rem.timeline": "वारंटी टाइमलाइन",
    "rem.daysLapsed": "{b} दिनों में से {a} बीत गए",
    "rem.viewInvoice": "इनवॉइस देखें",
    "rem.channelsTitle": "डिलीवरी चैनल",
    "rem.channelsSub": "आपके वारंटी अलर्ट आप तक कैसे पहुँचते हैं।",
    "rem.inapp": "इन-ऐप रिमाइंडर",
    "rem.inappSub": "अलर्ट यहाँ और घंटी आइकन पर दिखते हैं, एक्सपायरी से 30, 7 और 1 दिन पहले।",
    "rem.emailAlerts": "ईमेल अलर्ट",
    "rem.emailSub": "वारंटी खत्म होने से पहले आपके इनबॉक्स में सारांश।",
    "rem.comingSoon": "जल्द आ रहा है",
    "rem.cadenceTitle": "मानक कैडेंस प्रोटोकॉल",
    "rem.cadence30": "प्रारंभिक सूचना",
    "rem.cadence7": "एक्शन अलर्ट",
    "rem.cadence1": "अंतिम कॉल",
    "rem.helpTitle": "वारंटी क्लेम करना है?",
    "rem.helpCopy": "मूल इनवॉइस और वारंटी कार्ड पास रखें — क्लेम करते समय ज़्यादातर ब्रांड इनवॉइस नंबर माँगते हैं। इनवॉइस देखने के लिए यहाँ कोई भी अलर्ट खोलें।",
    "report.period.all": "सभी समय",
    "report.period.thisYear": "इस साल",
    "report.period.lastYear": "पिछले साल",
    "report.download": "रिपोर्ट डाउनलोड करें",
    "report.avgBill": "औसत बिल मूल्य",
    "report.perBill": "प्रति बिल",
    "report.underWarranty": "सक्रिय वारंटी के तहत",
    "report.monthlyTitle": "मासिक खर्च",
    "report.monthlySub": "महीने-दर-महीने आपका खर्च",
    "report.byCategory": "श्रेणी अनुसार खर्च",
    "report.topStores": "शीर्ष दुकानें",
    "report.storeBills": "{n} बिल",
    "report.warrantyTitle": "वारंटी कवरेज",
    "report.warrantySub": "आपके खर्च का कितना हिस्सा अभी भी सुरक्षित है",
    "report.coveredValue": "कवर किया मूल्य",
    "report.noWarranty": "इस अवधि में अभी कोई वारंटी नहीं — वारंटी वाला बिल जोड़ें, वह यहाँ दिखेगा।",
    "report.emptyTitle": "इस अवधि में कोई बिल नहीं",
    "report.emptySub": "कोई और अवधि चुनें, या बिल अपलोड करें — आपकी रिपोर्ट अपने आप बनेगी।",
    "report.unknownStore": "अज्ञात दुकान",
    "report.generatedOn": "{date} को बनाया गया",
    "report.col.month": "महीना",
    "report.col.store": "दुकान",
    "report.col.bills": "बिल",
  },
};
let CURRENT_LANG = "en";
try { CURRENT_LANG = localStorage.getItem("raseed_lang") === "hi" ? "hi" : "en"; } catch { /* private mode */ }
function t(key, vars) {
  let s = (STRINGS[CURRENT_LANG] && STRINGS[CURRENT_LANG][key]) || STRINGS.en[key] || key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}
// On-screen labels for values that stay English as data (they are
// stored on bills / sent to the API as filter names).
function statusLabel(status) {
  const map = { "Active": "status.active", "Expiring Soon": "status.soon", "Expired": "status.expired", "No Warranty": "status.none" };
  return map[status] ? t(map[status]) : (status || t("status.none"));
}
function catLabel(cat) {
  if (!cat) return cat;
  const k = `cat.${cat}`;
  return (STRINGS[CURRENT_LANG] && STRINGS[CURRENT_LANG][k]) || STRINGS.en[k] || cat;
}
function filterLabel(f) {
  const map = { "All Documents": "filter.all", "Uploaded Bills": "filter.uploaded", "Mail Bills": "filter.mail", "Needs Review": "filter.review", "Active Warranties": "filter.activeWarranties", "No Warranty": "filter.noWarranty", "Expiring Soon": "filter.expiringSoon", "Expired": "filter.expired" };
  return map[f] ? t(map[f]) : f;
}
function navLabel(label) {
  const map = { "Home": "nav.home", "My Bills": "nav.bills", "Warranty Tracker": "nav.warranty", "Reminders": "nav.reminders", "Reports": "nav.reports", "Settings": "nav.settings" };
  return map[label] ? t(map[label]) : label;
}
function purposeLabel(p) {
  const map = { "Personal bills": "purpose.personal", "Family bills": "purpose.family", "Business / shop bills": "purpose.business", "Tracking warranties": "purpose.warranties", "A bit of everything": "purpose.everything" };
  return map[p] ? t(map[p]) : p;
}

// The EN | हिंदी switch — shown in the app top bar and on the
// landing / login screens.
function LanguageToggle({ lang, onChange }) {
  return (
    <div className="lang-toggle" role="group" aria-label={t("language")}>
      <button type="button" className={lang === "en" ? "on" : ""} onClick={() => onChange("en")}>EN</button>
      <button type="button" className={lang === "hi" ? "on" : ""} onClick={() => onChange("hi")}>हिंदी</button>
    </div>
  );
}

// Sign-in is remembered with a token kept in this browser, because the
// login cookie alone is unreliable on phones: the website and the API are
// different sites, and many mobile browsers block cross-site cookies,
// which made signed-in users flip back to "Guest" after a refresh.
const TOKEN_KEY = "raseed_token";
function storedToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
}
function captureLoginToken() {
  // After Google sign-in the API returns the browser to this site with
  // the token in the URL fragment; store it and clean the address bar.
  if (!window.location.hash.includes("raseed_token=")) return;
  const match = window.location.hash.match(/raseed_token=([^&]+)/);
  if (match) {
    try { localStorage.setItem(TOKEN_KEY, decodeURIComponent(match[1])); } catch { /* private mode */ }
  }
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
// The last confirmed sign-in answer is also remembered, so a returning
// visitor sees their own greeting instantly on reload instead of a
// "checking" state flipping into place a second later. The fresh check
// still runs on every load and overwrites this if anything changed.
const AUTH_CACHE_KEY = "raseed_auth_cache";
function readAuthCache() {
  try {
    const raw = localStorage.getItem(AUTH_CACHE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    return d && typeof d === "object" && "connected" in d ? d : null;
  } catch { return null; }
}
function writeAuthCache(d) {
  try {
    if (d) localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify({
      connected: !!d.connected, auth_configured: !!d.auth_configured,
      email: d.email || null, profile: d.profile || null,
      profile_complete: !!d.profile_complete,
    }));
  } catch { /* ignore */ }
}
async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = storedToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers, credentials: "include" });
  // A 401 outside the auth and Gmail endpoints means the sign-in
  // itself has expired mid-session (Gmail's own 401s are about the
  // Gmail connection, and /api/auth/me is the session check itself).
  // Tell the app, so it can return to the login page instead of
  // leaving a broken, empty dashboard on screen.
  if (res.status === 401 && !path.startsWith("/api/gmail") && path !== "/api/auth/me" && path !== "/api/auth/logout") {
    try { window.dispatchEvent(new Event("raseed-session-expired")); } catch { /* ignore */ }
  }
  return res;
}
function formatDate(value) {
  if (!value) return "—";
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function money(value) {
  if (value === null || value === undefined || value === "") return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}
function Status({ status }) {
  const cls = status === "Active" ? "active" : status === "Expiring Soon" ? "soon" : status === "Expired" ? "expired" : "none";
  return <span className={`status ${cls}`}>{cls === "active" && <span className="status-dot" />}{statusLabel(status)}</span>;
}

// Warranty countdown bar (Stitch design): fill colour follows the
// lifecycle status — emerald while safe, amber under 30 days, red once
// expired. The percentage is the share of the warranty period still
// left, computed from purchase date → warranty end when both are
// known; otherwise days left measured against a 30-day window.
function WarrantyBar({ bill }) {
  if (!bill || bill.warranty_lifetime || !bill.warranty_end) return null;
  const left = daysLeft(bill.warranty_end);
  if (left === null) return null;
  const end = new Date(`${bill.warranty_end}T00:00:00`);
  const start = bill.purchase_date ? new Date(`${bill.purchase_date}T00:00:00`) : null;
  let pct;
  if (start && !Number.isNaN(start.getTime()) && end > start) pct = (left / ((end - start) / 86400000)) * 100;
  else pct = (left / 30) * 100;
  pct = Math.max(0, Math.min(100, Math.round(pct)));
  const cls = left < 0 || bill.warranty_status === "Expired" ? "expired" : bill.warranty_status === "Expiring Soon" || left <= 30 ? "soon" : "active";
  return <span className={`warranty-bar ${cls}`} role="img" aria-label={left < 0 ? t("warranty.expiredAria") : t("warranty.daysLeftAria", { n: left })}><span style={{ width: `${pct}%` }} /></span>;
}

const GMAIL_LOGO = "/gmail-logo.png"; // bundled official Gmail icon — always loads, even on slow networks
// Frontend mirror of the backend company map — used only when a bill
// comes from an older backend without logo_url/company_about, so a
// logo still shows. The backend values always win when present.
const COMPANY_FALLBACK = {
  eatsure: ["eatsure.com", "Food delivery"], rapido: ["rapido.bike", "Bike taxi & rides"],
  croma: ["croma.com", "Electronics store"], samsung: ["samsung.com", "Electronics"],
  oneplus: ["oneplus.in", "Smartphones"], ajio: ["ajio.com", "Fashion shopping"],
  amazon: ["amazon.in", "Online shopping"], flipkart: ["flipkart.com", "Online shopping"],
  zomato: ["zomato.com", "Food delivery"], swiggy: ["swiggy.com", "Food delivery"],
  myntra: ["myntra.com", "Fashion shopping"], bigbasket: ["bigbasket.com", "Groceries"],
  blinkit: ["blinkit.com", "Quick groceries"], ola: ["olacabs.com", "Ride-hailing"],
  uber: ["uber.com", "Ride-hailing"], apple: ["apple.com", "Electronics"],
  xiaomi: ["mi.com", "Electronics"], mi: ["mi.com", "Electronics"],
  boat: ["boat-lifestyle.com", "Audio accessories"], reliance: ["reliancedigital.in", "Electronics store"],
  dmart: ["dmart.in", "Groceries & daily needs"], decathlon: ["decathlon.in", "Sports store"],
  makemytrip: ["makemytrip.com", "Travel booking"], irctc: ["irctc.co.in", "Train tickets"],
  nykaa: ["nykaa.com", "Beauty shopping"], zepto: ["zepto.com", "Quick groceries"],
  ikea: ["ikea.com", "Furniture"], "vijay sales": ["vijaysales.com", "Electronics store"],
};
// Company logos bundled with the site itself (frontend/public/logos),
// so the big companies' logos always load instantly; any other known
// company falls back to Google's favicon service, then to the default
// bill icon if that fails too.
const BUNDLED_LOGOS = new Set(["eatsure.com", "rapido.bike", "croma.com", "ajio.com", "amazon.in", "flipkart.com", "zomato.com", "swiggy.com", "samsung.com", "oneplus.in", "myntra.com", "bigbasket.com", "blinkit.com", "uber.com", "olacabs.com", "apple.com", "mi.com", "boat-lifestyle.com", "reliancedigital.in", "dmart.in", "decathlon.in", "makemytrip.com", "irctc.co.in", "nykaa.com", "zepto.com", "ikea.com", "vijaysales.com"]);
function companyInfo(bill) {
  const seller = String(bill?.seller || "").toLowerCase();
  let domain = bill?.company_domain || "", about = bill?.company_about || "";
  if (!domain || !about) {
    for (const key of Object.keys(COMPANY_FALLBACK).sort((a, b) => b.length - a.length)) {
      if (seller.includes(key)) {
        if (!domain) domain = COMPANY_FALLBACK[key][0];
        if (!about) about = COMPANY_FALLBACK[key][1];
        break;
      }
    }
  }
  const favicon = domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128` : "";
  const logo = (domain && BUNDLED_LOGOS.has(domain)) ? `/logos/${domain}.png`
    : bill?.logo_url || favicon;
  const logoFallback = logo !== favicon ? favicon : "";
  const source = bill?.source || (String(bill?.source_key || "").startsWith("gmail:") ? "gmail" : "scan");
  return { domain, about, logo, logoFallback, source };
}
// A bill's company logo: the real company logo when the AI/reader
// identified the company, a basic bill (receipt) icon when it could
// not — never a blank space. A small corner badge shows how the bill
// arrived: Gmail logo for Gmail imports, a camera for scanned bills.
function BillLogo({ bill, hideBadge = false }) {
  const { logo, logoFallback, source } = companyInfo(bill);
  // Stage 0: best logo (bundled with the site). Stage 1: Google's
  // favicon service for that company. Stage 2: the default bill icon —
  // so a missing logo file never leaves a broken image.
  const [stage, setStage] = useState(0);
  useEffect(() => { setStage(0); }, [logo]);
  const src = stage === 0 ? logo : stage === 1 ? logoFallback : "";
  return (
    <span className="bill-logo-wrap">
      {src
        ? <img className="bill-logo" src={src} alt="" loading="lazy" onError={() => setStage(s => (s === 0 && logoFallback && logoFallback !== logo) ? 1 : 2)} />
        : <span className="bill-logo bill-logo-default"><Receipt size={22} /></span>}
      {!hideBadge && (source === "gmail"
        ? <span className="source-badge source-gmail" title={t("badge.gmail")}><img src={GMAIL_LOGO} alt="Gmail" /></span>
        : <span className="source-badge source-scan" title={t("badge.scan")}><Camera size={9} /></span>)}
    </span>
  );
}
function daysLeft(end) {
  if (!end) return null;
  const d = new Date(`${end}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
}
const CATEGORIES = ["Other", "Food", "Travel", "Electronics", "Fashion", "Home & Kitchen", "Appliances", "Furniture", "Personal care", "Education", "Health", "Entertainment", "Bills & Utilities"];
const CAT_COLORS = {
  "Food": ["#ffeef0", "#e11d48"], "Travel": ["#e0f2fe", "#0284c7"], "Electronics": ["#efeaff", "#6d4aff"],
  "Fashion": ["#e0f2fe", "#2563eb"], "Home & Kitchen": ["#fef3c7", "#b45309"], "Appliances": ["#dcfce7", "#15803d"],
  "Furniture": ["#ffedd5", "#c2410c"], "Personal care": ["#fce7f3", "#be185d"], "Education": ["#e0e7ff", "#4338ca"], "Health": ["#ede9fe", "#6d28d9"], "Entertainment": ["#fae8ff", "#a21caf"], "Bills & Utilities": ["#fef9c3", "#a16207"], "Other": ["#f1eefc", "#6d4aff"],
};

// Google "G" mark for the sign-in button — Google is Raseed's one
// sign-in method, so the login page carries its brand button.
function GoogleIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

// Branded splash shown only while the sign-in check is in flight —
// never the dashboard shell, so a signed-out visitor never sees the
// app itself before the login page.
function SplashScreen({ dark }) {
  return (
    <div className={`splash ${dark ? "dark" : ""}`}>
      <span className="brand-mark splash-mark"><ClipboardList size={30} strokeWidth={2.1} /></span>
      <span className="splash-name">रसीद</span>
      <span className="splash-caption">{t("brandCaption")}</span>
      <span className="splash-spinner" aria-hidden="true" />
    </div>
  );
}

// The standalone login page, reached from the landing page.
// Two doors into the same vault: email + password (accounts are
// created right here) and Google. Both end at the exact same
// session — the password endpoints hand back the same login
// token a Google sign-in leaves in the URL, and the app stores
// it the same way — so after either door the rest of the app
// cannot tell them apart. The mode picks which form shows:
// "signup" asks for a name as well, then the quick profile
// questions run inside the app as before.
function LoginPage({ authError, dark, mode, onBack, onAuthed, lang, onLangChange }) {
  const signup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitPassword(e) {
    e.preventDefault();
    setFormError("");
    if (signup && !name.trim()) { setFormError(t("err.nameRequired")); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setFormError(t("err.emailInvalid")); return; }
    if (signup && password.length < 8) { setFormError(t("err.passwordShort")); return; }
    if (!signup && !password) { setFormError(t("err.passwordRequired")); return; }
    setBusy(true);
    try {
      // Plain fetch, not apiFetch: a stored token must not ride
      // along, and a 401 here is an answer to show, not a session
      // expiring. credentials: "include" lets the API set the
      // session cookie, exactly as after Google sign-in.
      const res = await fetch(`${API}${signup ? "/api/auth/signup" : "/api/auth/login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(signup
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || t("err.generic"));
      onAuthed(data);
    } catch (err) {
      setFormError(err.message === "Failed to fetch"
        ? t("err.serverWake")
        : err.message);
    } finally { setBusy(false); }
  }

  return (
    <div className={`login-page ${dark ? "dark" : ""}`}>
      <section className="login-brand-panel">
        <div className="brand">
          <span className="brand-mark"><ClipboardList size={25} strokeWidth={2.1} /></span>
          <span className="brand-name">रसीद</span>
        </div>
        <div className="brand-caption">{t("brandCaption")}</div>
        <h1>{t("login.heroTitle")}</h1>
        <p className="login-tagline">{t("login.tagline")}</p>
        <ul className="login-features">
          <li><span className="login-feature-icon"><FileText size={19} /></span><span><b>{t("login.featStorage")}</b><small>{t("login.featStorageSub")}</small></span></li>
          <li><span className="login-feature-icon"><ShieldCheck size={19} /></span><span><b>{t("login.featWarranty")}</b><small>{t("login.featWarrantySub")}</small></span></li>
          <li><span className="login-feature-icon"><Mail size={19} /></span><span><b>{t("login.featGmail")}</b><small>{t("login.featGmailSub")}</small></span></li>
        </ul>
        <div className="login-brand-foot"><ShieldCheck size={15} /> {t("sidebar.safe")}</div>
      </section>
      <section className="login-side">
        <div className="login-lang-row"><LanguageToggle lang={lang} onChange={onLangChange} /></div>
        <div className="login-card">
          {onBack && <button className="login-back" onClick={onBack}>{t("backHome")}</button>}
          <div className="eyebrow">{t("brandCaption")}</div>
          <h2>{signup ? t("signup.title") : t("login.title")}</h2>
          <p className="login-card-copy">{signup
            ? t("signup.copy")
            : t("login.copy")}</p>
          {authError && <div className="error-box">{authError}</div>}
          <form className="auth-form login-form" onSubmit={submitPassword} noValidate>
            {signup && (
              <label className="field"><span>{t("field.name")}</span>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Urvi Garg" autoComplete="name" autoFocus />
              </label>
            )}
            <label className="field"><span>{t("field.email")}</span>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" autoFocus={!signup} />
            </label>
            <label className="field"><span>{t("field.password")}</span>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={signup ? t("password.phNew") : t("password.ph")} autoComplete={signup ? "new-password" : "current-password"} />
            </label>
            {formError && <div className="error-box">{formError}</div>}
            <button className="primary-button auth-submit" type="submit" disabled={busy}>{busy ? (signup ? t("signup.busy") : t("login.busy")) : (signup ? t("signup.cta") : t("login.cta"))}</button>
          </form>
          <div className="login-divider"><span>{t("or")}</span></div>
          <a className="google-button" href={`${API}/api/auth/google`}><GoogleIcon /> {t("continueGoogle")}</a>
          <p className="login-note">{signup
            ? t("signup.note")
            : t("login.note")}</p>
          <div className="login-card-foot">रसीद <span>•</span> HAR BILL SAMBHAAL KE</div>
        </div>
      </section>
    </div>
  );
}

// The public landing page — the first screen a signed-out visitor
// sees, like any usual website. It only explains Raseed and routes
// onwards: Login opens the login page, Get Started opens it in
// sign-up mode. Signed-in users never see it; they go straight to
// the dashboard. The visual is pure CSS — the same phone mock the
// dashboard hero uses, with two floating status chips.
function LandingPage({ dark, onLogin, onSignup, lang, onLangChange }) {
  return (
    <div className={`landing-page ${dark ? "dark" : ""}`}>
      <header className="landing-nav">
        <div className="brand">
          <span className="brand-mark"><ClipboardList size={25} strokeWidth={2.1} /></span>
          <span className="brand-name">रसीद</span>
          <span className="landing-brand-word">Raseed</span>
        </div>
        <nav className="landing-links">
          <a href="#features">{t("landing.features")}</a>
          <a href="#how-it-works">{t("landing.how")}</a>
        </nav>
        <div className="landing-nav-actions">
          <LanguageToggle lang={lang} onChange={onLangChange} />
          <button className="landing-login-btn" onClick={onLogin}>{t("landing.login")}</button>
          <button className="primary-button landing-cta" onClick={onSignup}>{t("getStarted")}</button>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <div className="eyebrow">{t("brandCaption")}</div>
          <h1>{t("landing.heroTitle")}</h1>
          <p>{t("landing.heroCopy")}</p>
          <div className="landing-hero-actions">
            <button className="primary-button" onClick={onSignup}>{t("getStartedFree")}</button>
            <button className="secondary-button landing-alt" onClick={onLogin}>{t("landing.haveAccount")}</button>
          </div>
          <span className="landing-assure">{t("landing.assure")}</span>
        </div>
        <div className="landing-visual" aria-hidden="true">
          <div className="hero-phone">
            <span className="hero-phone-logo"><ClipboardList size={26} /></span>
            <b>रसीद</b>
            <span className="hero-check">✓</span>
          </div>
          <div className="landing-chip landing-chip-a"><ShieldCheck size={15} /><span><b>{t("chip.warrantyActive")}</b><small>{t("chip.daysLeft", { n: 214 })}</small></span></div>
          <div className="landing-chip landing-chip-b"><Check size={15} /><span><b>{t("chip.billSaved")}</b><small>Headphones · ₹2,499</small></span></div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-head"><div className="eyebrow">{t("landing.featuresEyebrow")}</div><h2>{t("landing.featuresTitle")}</h2></div>
        <div className="landing-feature-card">
          <span className="login-feature-icon"><Camera size={20} /></span>
          <b>{t("feat.storage.title")}</b>
          <p>{t("feat.storage.copy")}</p>
        </div>
        <div className="landing-feature-card">
          <span className="login-feature-icon"><ShieldCheck size={20} /></span>
          <b>{t("feat.warranty.title")}</b>
          <p>{t("feat.warranty.copy")}</p>
        </div>
        <div className="landing-feature-card">
          <span className="login-feature-icon"><Mail size={20} /></span>
          <b>{t("feat.gmail.title")}</b>
          <p>{t("feat.gmail.copy")}</p>
        </div>
      </section>

      <section className="landing-how" id="how-it-works">
        <div className="eyebrow">{t("landing.howEyebrow")}</div>
        <h2>{t("landing.howTitle")}</h2>
        <div className="landing-steps">
          <div className="landing-step"><span className="landing-step-num">1</span><b>{t("how.1.title")}</b><p>{t("how.1.copy")}</p></div>
          <div className="landing-step"><span className="landing-step-num">2</span><b>{t("how.2.title")}</b><p>{t("how.2.copy")}</p></div>
          <div className="landing-step"><span className="landing-step-num">3</span><b>{t("how.3.title")}</b><p>{t("how.3.copy")}</p></div>
        </div>
      </section>

      <footer className="landing-footer">
        <span className="brand-mark landing-foot-mark"><ClipboardList size={17} strokeWidth={2.1} /></span>
        <span>रसीद · {t("landing.footer")}</span>
      </footer>
    </div>
  );
}

// ------------------------------------------------------------------
// Guided tour — a game-style walkthrough for new users. A dimmed
// overlay spotlights one control at a time, with a little arrow and
// a short explanation; Next / Back walk through the steps, Skip and
// Esc leave early. No library: targets are found through data-tour
// attributes, measured with getBoundingClientRect, and the tooltip
// flips above / below (or docks to an edge) to stay on screen.
// ------------------------------------------------------------------
// Built fresh on every render so the steps follow the current
// language — replaying the tour after a language switch shows the
// new language, while the tour-done flag stays untouched.
function buildTourSteps() {
  return [
    { target: "search", title: t("tour.s1.title"), text: t("tour.s1.text") },
    { target: "sync", title: t("tour.s2.title"), text: t("tour.s2.text") },
    { target: "upload", title: t("tour.s3.title"), text: t("tour.s3.text") },
    { target: "stats", title: t("tour.s4.title"), text: t("tour.s4.text") },
    { target: "warranty-reminders", title: t("tour.s5.title"), text: t("tour.s5.text") },
    { target: "nav-bills", title: t("nav.bills"), text: t("tour.s6.text") },
    { target: "nav-warranty", title: t("nav.warranty"), text: t("tour.s7.text") },
    { target: "nav-reminders", title: t("nav.reminders"), text: t("tour.s8.text") },
    { target: "nav-settings", title: t("nav.settings"), text: t("tour.s9.text") },
  ];
}

function tourTargetEl(target) {
  return document.querySelector(`[data-tour="${target}"]`);
}
function tourElVisible(el) {
  if (!el) return false;
  const cs = window.getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden") return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

function GuidedTour({ steps, dark, onFinish, onSkip, onAbort }) {
  const [list, setList] = useState([]);
  const [currentKey, setCurrentKey] = useState(null);
  const [rect, setRect] = useState(null);
  const [cardSize, setCardSize] = useState({ w: 340, h: 210 });
  const cardRef = React.useRef(null);

  const resolveList = () => steps.filter(s => tourElVisible(tourTargetEl(s.target)));

  // First paint: the Home view may need a moment to mount (the tour
  // can be started from Settings), so retry a few times before
  // deciding there is nothing to show.
  useEffect(() => {
    let cancelled = false;
    let tries = 0;
    const attempt = () => {
      if (cancelled) return;
      const l = resolveList();
      if (l.length) { setList(l); setCurrentKey(l[0].target); return; }
      if (++tries <= 6) { setTimeout(attempt, 200); return; }
      onAbort();
    };
    const t = setTimeout(attempt, 80);
    return () => { cancelled = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentIndex = list.findIndex(s => s.target === currentKey);
  const step = currentIndex >= 0 ? list[currentIndex] : null;

  // If the current target dropped out of the resolved list (layout
  // changed under us), fall back to the first step that is showing.
  useEffect(() => {
    if (currentKey && list.length && currentIndex === -1) setCurrentKey(list[0].target);
  }, [currentKey, list, currentIndex]);

  function goNext() {
    const fresh = resolveList();
    const pool = fresh.length ? fresh : list;
    if (fresh.length) setList(fresh);
    const i = pool.findIndex(s => s.target === currentKey);
    if (i === -1) {
      // Current target vanished — jump to the next step in the
      // master order that is on screen now.
      const master = steps.findIndex(s => s.target === currentKey);
      const next = steps.slice(master + 1).find(s => pool.some(p => p.target === s.target));
      if (next) { setCurrentKey(next.target); return; }
      onFinish();
      return;
    }
    if (i >= pool.length - 1) { onFinish(); return; }
    setCurrentKey(pool[i + 1].target);
  }
  function goBack() {
    const fresh = resolveList();
    const pool = fresh.length ? fresh : list;
    if (fresh.length) setList(fresh);
    const i = pool.findIndex(s => s.target === currentKey);
    if (i > 0) setCurrentKey(pool[i - 1].target);
  }
  const goNextRef = React.useRef(goNext);
  goNextRef.current = goNext;
  const goBackRef = React.useRef(goBack);
  goBackRef.current = goBack;
  const onSkipRef = React.useRef(onSkip);
  onSkipRef.current = onSkip;

  // Keyboard: Esc leaves the tour, arrow keys walk it.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onSkipRef.current(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goNextRef.current(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goBackRef.current(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Keep the spotlight glued to the current target: scroll it into
  // view, then re-measure on an interval and on scroll / resize so
  // the highlight follows smooth scrolling and layout shifts.
  useEffect(() => {
    if (!currentKey) return;
    const el = tourTargetEl(currentKey);
    if (!el) {
      const t = setTimeout(() => goNextRef.current(), 80);
      return () => clearTimeout(t);
    }
    let alive = true;
    try { el.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" }); } catch { /* older browsers */ }
    const measure = () => {
      if (!alive) return;
      const r = el.getBoundingClientRect();
      const next = { left: r.left, top: r.top, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
      setRect(prev => (prev && Math.abs(prev.left - next.left) < 0.6 && Math.abs(prev.top - next.top) < 0.6 && Math.abs(prev.width - next.width) < 0.6 && Math.abs(prev.height - next.height) < 0.6) ? prev : next);
    };
    measure();
    const t1 = setTimeout(measure, 140);
    const t2 = setTimeout(measure, 450);
    const iv = setInterval(measure, 200);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const focusT = setTimeout(() => { try { cardRef.current?.querySelector(".tour-next")?.focus({ preventScroll: true }); } catch { /* ignore */ } }, 80);
    return () => { alive = false; clearTimeout(t1); clearTimeout(t2); clearTimeout(focusT); clearInterval(iv); window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); };
  }, [currentKey]);

  // Measure the tooltip card so placement maths uses its real size.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width && (Math.abs(r.width - cardSize.w) > 2 || Math.abs(r.height - cardSize.h) > 2)) {
      setCardSize({ w: r.width, h: r.height });
    }
  });

  if (!step) return null; // still resolving targets

  const vw = window.innerWidth, vh = window.innerHeight;
  const PAD = 8, GAP = 14, M = 12;
  const spot = rect ? { x: rect.left - PAD, y: rect.top - PAD, w: rect.width + PAD * 2, h: rect.height + PAD * 2 } : null;
  const cardW = Math.min(cardSize.w, vw - M * 2);
  const cardH = cardSize.h;
  let placement = "dock-bottom";
  let top = vh - cardH - M;
  let left = (vw - cardW) / 2;
  if (rect) {
    const centerX = rect.left + rect.width / 2;
    left = Math.max(M, Math.min(centerX - cardW / 2, vw - cardW - M));
    if (vh - (rect.bottom + PAD) >= cardH + GAP) { placement = "below"; top = rect.bottom + PAD + GAP; }
    else if (rect.top - PAD >= cardH + GAP) { placement = "above"; top = rect.top - PAD - GAP - cardH; }
    else if (rect.top < vh / 2) { placement = "dock-bottom"; top = vh - cardH - M; }
    else { placement = "dock-top"; top = M; }
  }
  const showArrow = !!rect && (placement === "below" || placement === "above");
  const arrowLeft = rect ? Math.max(18, Math.min(rect.left + rect.width / 2 - left - 9, cardW - 36)) : 0;
  const isLast = currentIndex >= list.length - 1;

  return (
    <div className={`tour-root ${dark ? "dark" : ""}`} role="dialog" aria-modal="true" aria-label={t("tour.aria")}>
      {spot && <div className="tour-spot" style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h }} />}
      <div className="tour-card" ref={cardRef} style={{ left, top }}>
        {showArrow && <span className={`tour-arrow ${placement}`} style={{ left: arrowLeft }} />}
        <div className="tour-step-count">{t("tour.stepOf", { a: currentIndex + 1, b: list.length })}</div>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <div className="tour-dots">{list.map(s => <i key={s.target} className={s.target === currentKey ? "on" : ""} />)}</div>
        <div className="tour-actions">
          <button className="tour-skip" onClick={onSkip}>{t("tour.skip")}</button>
          <span className="tour-spacer" />
          {currentIndex > 0 && <button className="tour-back" onClick={goBack}>{t("tour.back")}</button>}
          <button className="tour-next" onClick={goNext}>{isLast ? t("tour.finish") : t("tour.next")}</button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [bills, setBills] = useState([]);
  const [query, setQuery] = useState("");
  const [searchFocus, setSearchFocus] = useState(false);
  const [filter, setFilter] = useState("All Documents");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [spendingOpen, setSpendingOpen] = useState(false);
  const [ledgerTab, setLedgerTab] = useState("All");
  const [ledgerQuery, setLedgerQuery] = useState("");
  const [ledgerSort, setLedgerSort] = useState("date-new");
  const [reportPeriod, setReportPeriod] = useState("all");
  const [syncBannerOff, setSyncBannerOff] = useState(false);
  const [agentQ, setAgentQ] = useState("");
  const [agentAnswer, setAgentAnswer] = useState("");
  const [agentBills, setAgentBills] = useState([]);
  const [agentShowAll, setAgentShowAll] = useState(false);
  const [agentBusy, setAgentBusy] = useState(false);
  const [agentHistory, setAgentHistory] = useState([]);
  const [notice, setNotice] = useState("");
  const [activeNav, setActiveNav] = useState("Home");
  const [dark, setDark] = useState(() => { try { return localStorage.getItem("raseed_dark") === "1"; } catch { return false; } });
  // Language: App owns the choice; CURRENT_LANG is mirrored during
  // render so every component (including the standalone landing /
  // login pages and modals) reads the same language through t().
  const [lang, setLang] = useState(CURRENT_LANG);
  CURRENT_LANG = lang;
  function changeLang(next) {
    CURRENT_LANG = next;
    try { localStorage.setItem("raseed_lang", next); } catch { /* storage unavailable */ }
    setLang(next);
  }
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [reminders, setReminders] = useState(null); // null = reminders API unavailable; computed counts are the fallback
  const [gmailError, setGmailError] = useState("");
  const [gmailStatus, setGmailStatus] = useState(null); // null = not checked yet
  const [gmailImporting, setGmailImporting] = useState(false);
  const [gmailResult, setGmailResult] = useState("");
  const [summaryBills, setSummaryBills] = useState([]);
  const [auth, setAuth] = useState(() => readAuthCache()); // null = first visit, still checking sign-in
  const [authView, setAuthView] = useState("landing"); // signed-out screen: "landing" | "login" | "signup"
  const [profileForm, setProfileForm] = useState({ name: "", purpose: "Personal bills", age: "" });
  const [profileError, setProfileError] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const guest = !!auth && auth.auth_configured && !auth.connected;
  const guestRef = React.useRef(false);
  guestRef.current = guest;
  const gmailPollingRef = React.useRef(false);
  // Until the sign-in check answers, greet neutrally: showing a name
  // here made it look as if the user was signed in, then "flip" to
  // Guest once the real answer arrived.
  const firstName = auth?.profile?.name ? auth.profile.name.split(" ")[0] : guest ? t("guest") : t("friend");

  // While any popup is open, lock the page behind it: scrolling
  // over a bill popup must move the popup, never the list under it.
  const profilePopupOpen = Boolean(auth?.connected && !auth.profile_complete);
  useEffect(() => {
    if (!(selectedBill || uploadOpen || profilePopupOpen || spendingOpen)) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [selectedBill, uploadOpen, profilePopupOpen, spendingOpen]);

  async function loadBills({ quiet = false } = {}) {
    // quiet = a background refresh (the 5-minute auto-import poll
    // further down): no spinner flash, and if it fails the bills
    // already on screen stay instead of an error banner.
    if (!quiet) setLoading(true);
    try {
      const params = new URLSearchParams({ q: query, status: filter });
      const res = await apiFetch(`/api/bills?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || t("err.loadBills"));
      if (guestRef.current) { setBills([]); setSummaryBills([]); setError(""); return; }
      setBills(Array.isArray(data) ? data : []);
      setError("");
      // Unfiltered list for the dashboard summary — counts must not change
      // just because a search/filter is applied to the list below.
      try {
        const allRes = await apiFetch(`/api/bills`);
        const allData = await allRes.json();
        if (allRes.ok && Array.isArray(allData)) setSummaryBills(allData);
      } catch { /* summary is best-effort */ }
    } catch (e) {
      if (!quiet) setError(t("err.loadBillsSuffix", { msg: e.message }));
    } finally { if (!quiet) setLoading(false); }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("gmail_error")) {
      setGmailError(t("gmail.signinError", { err: params.get("gmail_error") }));
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    // Is Gmail connected for bill importing? Checked whenever the
    // signed-in user changes; drives the Connect / Import card below.
    if (!auth?.connected) { setGmailStatus(null); return; }
    let cancelled = false;
    (async () => {
      try {
        const r = await apiFetch("/api/gmail/status");
        const d = await r.json();
        if (!cancelled && r.ok) {
          setGmailStatus(d);
          // If a scan is still running on the server (e.g. the page
          // was refreshed mid-scan), reconnect to its progress.
          if (d.connected) {
            try {
              const sr = await apiFetch("/api/gmail/scan/status");
              const sd = await sr.json();
              if (!cancelled && sr.ok && sd.state === "running") pollGmailScan();
            } catch { /* progress resume is best-effort */ }
          }
        }
      } catch { /* leave as unknown; the card still offers Connect */ }
    })();
    return () => { cancelled = true; };
  }, [auth?.connected]);

  useEffect(() => {
    // Who is signed in? Drives the login gate and the first-time questions.
    captureLoginToken();
    let cancelled = false;
    async function checkAuth(attempt) {
      try {
        const r = await apiFetch("/api/auth/me");
        const d = await r.json();
        if (cancelled) return;
        // A saved token the server no longer accepts is cleared, so the
        // site settles into honest Guest mode instead of flip-flopping.
        if (!d?.connected && storedToken()) {
          try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(AUTH_CACHE_KEY); } catch { /* ignore */ }
        }
        writeAuthCache(d);
        setAuth(d);
        if (d?.profile?.name) setProfileForm(f => ({ ...f, name: d.profile.name }));
      } catch (err) {
        if (cancelled) return;
        // The free server may be waking up; one retry before giving up,
        // so a slow first answer never throws a signed-in user to Guest.
        if (attempt === 0) { setTimeout(() => checkAuth(1), 2500); return; }
        setAuth({ connected: false, auth_configured: false, profile: null, profile_complete: false });
      }
    }
    checkAuth(0);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    // If the sign-in expires while the app is open, apiFetch says so
    // (see above): drop the saved sign-in and fall back to the login
    // page rather than a dashboard that can no longer load anything.
    function onSessionExpired() {
      try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(AUTH_CACHE_KEY); } catch { /* ignore */ }
      setAuth(prev => (prev?.connected ? { connected: false, auth_configured: true, profile: null, profile_complete: false } : prev));
    }
    window.addEventListener("raseed-session-expired", onSessionExpired);
    return () => window.removeEventListener("raseed-session-expired", onSessionExpired);
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    setProfileError("");
    if (!profileForm.name.trim()) { setProfileError(t("err.nameRequired")); return; }
    const age = parseInt(profileForm.age, 10);
    if (!age || age < 5 || age > 120) { setProfileError(t("err.age")); return; }
    setProfileSaving(true);
    try {
      const res = await apiFetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileForm.name.trim(), purpose: profileForm.purpose, age }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || t("err.profileSave"));
      writeAuthCache(data);
      setAuth(data);
      loadBills();
    } catch (err) {
      setProfileError(err.message);
    } finally { setProfileSaving(false); }
  }

  // Email + password sign-in ends here, holding the same answer
  // Google sign-in produces: keep the token the way the URL
  // fragment would have left it, remember the same auth answer,
  // and the app opens exactly as it does after Google.
  function handlePasswordAuth(data) {
    if (data?.token) { try { localStorage.setItem(TOKEN_KEY, data.token); } catch { /* private mode */ } }
    writeAuthCache(data);
    setAuth(data);
    if (data?.profile?.name) setProfileForm(f => ({ ...f, name: data.profile.name }));
  }

  async function logout() {
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(AUTH_CACHE_KEY); } catch { /* ignore */ }
    try { await apiFetch("/api/auth/logout", { method: "POST" }); } catch { /* reload anyway */ }
    window.location.reload();
  }

  async function pollGmailScan() {
    // The scan runs on the server in the background; this loop only
    // follows its progress. It keeps running after a page refresh too
    // (the status check below restarts it), so a refresh no longer
    // loses the scan or its result.
    if (gmailPollingRef.current) return;
    gmailPollingRef.current = true;
    setGmailImporting(true);
    let lastImported = -1;
    try {
      for (let i = 0; i < 240; i++) {
        await new Promise(r => setTimeout(r, 3000));
        let s;
        try {
          const r = await apiFetch("/api/gmail/scan/status");
          if (!r.ok) break;
          s = await r.json();
        } catch { continue; }
        if (s.state === "running") {
          setGmailResult(t("gmail.scanning", { checked: s.checked, s: s.checked === 1 ? "" : "s", imported: s.imported, s2: s.imported === 1 ? "" : "s" }));
          if (s.imported !== lastImported) {
            lastImported = s.imported;
            if (s.imported > 0) { setFilter("All Documents"); setQuery(""); await loadBills(); }
          }
          continue;
        }
        if (s.state === "done") {
          setGmailResult(`${t("gmail.done", { checked: s.checked, imported: s.imported, s: s.imported === 1 ? "" : "s" })}${s.skipped ? t("gmail.skippedPart", { n: s.skipped }) : ""}. ${s.note || ""}`);
          if (s.imported > 0) { setFilter("All Documents"); setQuery(""); await loadBills(); }
        } else if (s.state === "error") {
          if (s.status_code === 401) {
            setGmailStatus({ connected: false, email: null });
            setGmailResult(t("gmail.renew"));
          } else {
            setGmailResult(s.detail || t("gmail.failed"));
          }
        }
        break;
      }
    } finally {
      gmailPollingRef.current = false;
      setGmailImporting(false);
    }
  }

  async function importFromGmail() {
    setGmailResult("");
    try {
      const res = await apiFetch("/api/gmail/scan", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setGmailStatus({ connected: false, email: null });
        setGmailResult(t("gmail.renew"));
        return;
      }
      if (!res.ok) throw new Error(data.detail || t("gmail.failed"));
      setGmailResult(t("gmail.starting"));
      await pollGmailScan();
    } catch (e) {
      setGmailResult(e.message);
    }
  }

  async function disconnectGmail() {
    try {
      const res = await apiFetch("/api/gmail/disconnect", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || t("gmail.disconnectFailed"));
      setGmailStatus({ connected: false, email: null });
      setGmailResult(t("gmail.disconnected"));
    } catch (e) {
      setGmailResult(e.message);
    }
  }

  async function loadReminders() {
    try {
      const res = await apiFetch("/api/reminders");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || t("err.remindersLoad"));
      setReminders(Array.isArray(data) ? data : Array.isArray(data.reminders) ? data.reminders : []);
    } catch { setReminders(null); /* API unavailable — the computed expiring-soon list below stays as the fallback */ }
  }

  async function dismissReminder(id) {
    try {
      const res = await apiFetch(`/api/reminders/${id}/dismiss`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || t("err.dismissReminder"));
      setReminders(prev => (prev || []).filter(r => r.id !== id));
      setNotice(t("notice.reminderDismissed"));
    } catch (e) { setNotice(e.message); }
  }

  // The top Sync Gmail button always takes the user to My Bills, so
  // they watch the scan happening there — progress at the top of the
  // list and new bills appearing in it as they are imported.
  function syncGmail() {
    setActiveNav("My Bills");
    setFilter("All Documents");
    setQuery("");
    importFromGmail();
  }

  useEffect(() => {
    const timer = setTimeout(loadBills, 200);
    return () => clearTimeout(timer);
  }, [query, filter]);

  useEffect(() => {
    // Persisted warranty reminders drive the bell badge and the
    // Reminders view; best-effort, with the computed counts as fallback.
    loadReminders();
  }, [auth?.connected]);

  // Automatic import, app side: the server cron imports new bill
  // emails every ~15 minutes; while the app is open and signed in,
  // quietly refetch bills + reminders every 5 minutes (visible tab
  // only) so those bills appear on their own — no manual refresh,
  // no spinner. The loader ref keeps the interval pointed at the
  // latest loadBills/loadReminders (they close over the current
  // search text and filter), and the busy ref stops two refreshes
  // from overlapping.
  const bgRefreshRef = React.useRef(false);
  const bgLoadersRef = React.useRef({});
  bgLoadersRef.current = { loadBills, loadReminders };
  useEffect(() => {
    if (!auth?.connected) return;
    async function refreshInBackground() {
      if (document.visibilityState !== "visible") return;
      if (bgRefreshRef.current) return;
      bgRefreshRef.current = true;
      try {
        await bgLoadersRef.current.loadBills({ quiet: true });
        await bgLoadersRef.current.loadReminders();
      } catch { /* background refresh is best-effort */ }
      finally { bgRefreshRef.current = false; }
    }
    const timer = setInterval(refreshInBackground, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, [auth?.connected]);

  useEffect(() => {
    // Signed-out visitors see an empty vault — bills belong to an account.
    if (guest) { setBills([]); setSummaryBills([]); setLoading(false); }
  }, [guest]);

  function navigate(label) {
    setActiveNav(label);
    if (label === "Home" || label === "My Bills") setFilter("All Documents");
    if (label === "Warranty Tracker") setFilter("Active Warranties");
    if (label === "Reminders") { setFilter("Expiring Soon"); loadReminders(); }
  }

  // Guided tour: offered once per signed-in owner (remembered in
  // this browser, keyed by their email), right after the first-time
  // profile questions are done; after that it only runs when they
  // ask for it from Settings ("Replay tour" — works even when the
  // flag below is already set).
  const tourStorageKey = auth?.email ? `raseed_tour_done:${auth.email}` : null;
  function tourAlreadyDone() {
    if (!tourStorageKey) return true; // no identity to key on — never auto-start
    try { return !!localStorage.getItem(tourStorageKey); } catch { return true; }
  }
  function markTourDone() {
    if (!tourStorageKey) return;
    try { localStorage.setItem(tourStorageKey, "1"); } catch { /* private mode */ }
  }
  function startTour() {
    setUploadOpen(false);
    setSelectedBill(null);
    setSpendingOpen(false);
    navigate("Home");
    setTourOpen(true);
  }
  function endTour() { markTourDone(); setTourOpen(false); }

  useEffect(() => {
    if (!auth?.connected || !auth.profile_complete) return;
    if (tourOpen || tourAlreadyDone()) return;
    const t = setTimeout(() => { navigate("Home"); setTourOpen(true); }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.connected, auth?.profile_complete, auth?.email]);

  async function uploadFile(file, form) {
    const body = new FormData();
    body.append("file", file);
    body.append("warranty_months", form.warrantyMonths || "0");
    body.append("category", form.category || "Other");
    body.append("product_override", form.product || "");
    body.append("seller_override", form.seller || "");
    body.append("purchase_date_override", form.purchaseDate || "");
    body.append("amount_override", form.amount || "");
    body.append("extracted_text_override", form.extractedText || "");
    const res = await apiFetch("/api/bills", { method: "POST", body });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || t("err.upload"));
    setNotice(t("notice.billUploaded"));
    setUploadOpen(false); setFilter("All Documents"); setQuery("");
    await loadBills();
  }

  async function removeBill(bill) {
    if (!window.confirm(t("confirm.deleteBill", { product: bill.product }))) return;
    try {
      const res = await apiFetch(`/api/bills/${bill.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || t("err.deleteBill"));
      setSelectedBill(null); setNotice(t("notice.billDeleted")); await loadBills();
    } catch (e) { setError(e.message); }
  }

  async function updateBill(bill, fields) {
    const res = await apiFetch(`/api/bills/${bill.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || t("err.updateBill"));
    setSelectedBill(data); setNotice(t("notice.billUpdated")); await loadBills();
  }

  async function askAgent(e) {
    if (e) e.preventDefault();
    const message = agentQ.trim();
    if (!message || agentBusy) return;
    setAgentBusy(true); setAgentAnswer(""); setAgentBills([]); setAgentShowAll(false);
    try {
      const res = await apiFetch("/api/agent/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, history: agentHistory }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || t("err.agent"));
      setAgentAnswer(data.answer || "");
      setAgentBills(Array.isArray(data.bills) ? data.bills : []);
      setAgentHistory(h => [...h.slice(-2), { question: message, answer: String(data.answer || "").slice(0, 300) }]);
      if (data.tool === "check_all") await loadBills();
    } catch (err) { setAgentAnswer(t("agent.sorry", { msg: err.message })); }
    finally { setAgentBusy(false); }
  }

  const counts = useMemo(() => ({
    all: summaryBills.length,
    active: summaryBills.filter(b => b.warranty_status === "Active").length,
    soon: summaryBills.filter(b => b.warranty_status === "Expiring Soon").length,
    expired: summaryBills.filter(b => b.warranty_status === "Expired").length,
    noWarranty: summaryBills.filter(b => b.warranty_status === "No Warranty").length,
    review: summaryBills.filter(b => b.needs_review).length,
    totalSpent: summaryBills.reduce((sum, b) => sum + (Number(b.amount) || 0), 0)
  }), [summaryBills]);
  // Undismissed reminders due, from the persisted reminders API when
  // it answered; the computed expiring-soon count is only a fallback.
  const reminderDue = reminders !== null ? reminders.length : counts.soon;

  // Instant client-side filtering on top of the server results, so typing in
  // search visibly filters straight away (the old build appeared not to
  // filter at all while it waited on a cold/slow backend response).
  const visibleBills = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return bills;
    return bills.filter(b => [b.product, b.seller, b.category, b.original_filename]
      .map(v => String(v || "").toLowerCase()).join(" ").includes(needle));
  }, [bills, query]);
  // Google-style live suggestions under the search box, searched across
  // the full vault (summaryBills), not just the currently listed page.
  const searchMatches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const pool = summaryBills.length ? summaryBills : bills;
    return pool.filter(b => [b.product, b.seller, b.category, b.original_filename, b.invoice_no, b.order_no]
      .map(v => String(v || "").toLowerCase()).join(" ").includes(needle)).slice(0, 6);
  }, [summaryBills, bills, query]);
  // Home (pastel template): warranty reminders and spending live in
  // the right rail; bills themselves live only in My Bills.
  const warrantyBills = useMemo(() => (summaryBills.length ? summaryBills : bills)
    .filter(b => b.warranty_lifetime || b.warranty_end)
    .sort((a, b) => {
      const ea = daysLeft(a.warranty_end), eb = daysLeft(b.warranty_end);
      const ax = a.warranty_lifetime ? 0 : ea !== null && ea < 0 ? 1 : 0, bx = b.warranty_lifetime ? 0 : eb !== null && eb < 0 ? 1 : 0;
      return ax - bx || String(a.warranty_end || "9999").localeCompare(String(b.warranty_end || "9999"));
    }).slice(0, 3), [summaryBills, bills]);
  const DONUT_COLORS = ["#6d4aff", "#fb7185", "#38bdf8", "#c4b5fd", "#fbbf24", "#34d399", "#f97316", "#f472b6", "#a3e635", "#94a3b8", "#8b5cf6", "#e879f9", "#facc15"];
  const spending = useMemo(() => {
    const byCat = {};
    (summaryBills.length ? summaryBills : bills).forEach(b => { const c = b.category || "Other"; byCat[c] = (byCat[c] || 0) + (Number(b.amount) || 0); });
    return Object.entries(byCat).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  }, [summaryBills, bills]);
  const donutGradient = useMemo(() => {
    const total = spending.reduce((s, [, v]) => s + v, 0);
    if (!total) return "#efeaff";
    let acc = 0; const parts = spending.map(([, v], i) => { const start = (acc / total) * 100; acc += v; return `${DONUT_COLORS[i % DONUT_COLORS.length]} ${start}% ${(acc / total) * 100}%`; });
    return `conic-gradient(${parts.join(", ")})`;
  }, [spending]);
  // Stitch rebuild helpers: the Invoice Ledger works off the full
  // vault (summaryBills) with its own search / status tabs / sort, so
  // it never fights the server-filtered `bills` list that the
  // Warranty Tracker and the Reminders fallback still use.
  const vaultBills = useMemo(() => (summaryBills.length ? summaryBills : bills), [summaryBills, bills]);
  const latestBill = useMemo(() => {
    if (!vaultBills.length) return null;
    return [...vaultBills].sort((a, b) => String(b.created_at || b.purchase_date || "").localeCompare(String(a.created_at || a.purchase_date || "")))[0];
  }, [vaultBills]);
  const billsThisMonth = useMemo(() => {
    const ym = new Date().toISOString().slice(0, 7);
    return vaultBills.filter(b => String(b.purchase_date || "").startsWith(ym)).length;
  }, [vaultBills]);
  const coveredPct = useMemo(() => {
    const withWarranty = vaultBills.filter(b => b.warranty_lifetime || b.warranty_end);
    if (!withWarranty.length) return null;
    const active = withWarranty.filter(b => b.warranty_status === "Active").length;
    return Math.round((active / withWarranty.length) * 100);
  }, [vaultBills]);
  const LEDGER_TABS = ["All", "Active", "Expiring Soon", "Expired"];
  const ledgerBills = useMemo(() => {
    const needle = ledgerQuery.trim().toLowerCase();
    let list = vaultBills.filter(b => {
      if (ledgerTab !== "All" && b.warranty_status !== ledgerTab) return false;
      if (!needle) return true;
      return [b.product, b.seller, b.category, b.invoice_no, b.order_no, b.original_filename].map(v => String(v || "").toLowerCase()).join(" ").includes(needle);
    });
    const byDate = (a, b) => String(a.purchase_date || "").localeCompare(String(b.purchase_date || ""));
    const byAmt = (a, b) => (Number(a.amount) || 0) - (Number(b.amount) || 0);
    if (ledgerSort === "date-old") list = [...list].sort(byDate);
    else if (ledgerSort === "amount-high") list = [...list].sort((a, b) => byAmt(b, a));
    else if (ledgerSort === "amount-low") list = [...list].sort(byAmt);
    else list = [...list].sort((a, b) => byDate(b, a));
    return list;
  }, [vaultBills, ledgerTab, ledgerQuery, ledgerSort]);
  function exportCsv() {
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const linesOut = [["Product", "Seller", "Category", "Purchase Date", "Amount (INR)", "Warranty Status", "Warranty Ends", "Invoice No", "Order No"].map(esc).join(",")];
    for (const b of vaultBills) linesOut.push([b.product || "", b.seller || "", b.category || "", b.purchase_date || "", b.amount ?? "", b.warranty_status || "", b.warranty_lifetime ? "Lifetime" : (b.warranty_end || ""), b.invoice_no || "", b.order_no || ""].map(esc).join(","));
    const url = URL.createObjectURL(new Blob([linesOut.join("\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "raseed-bills.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  // Reports page: every figure is computed from the full vault
  // (vaultBills — the same source as the Invoice Ledger), filtered
  // by the selected period. The period matches on purchase_date's
  // year, so bills without a purchase date only count in All Time.
  const reportBills = useMemo(() => {
    if (reportPeriod === "all") return vaultBills;
    const yr = String(new Date().getFullYear() - (reportPeriod === "last" ? 1 : 0));
    return vaultBills.filter(b => String(b.purchase_date || "").startsWith(yr));
  }, [vaultBills, reportPeriod]);
  const reportStats = useMemo(() => {
    const total = reportBills.reduce((s, b) => s + (Number(b.amount) || 0), 0);
    const activeBills = reportBills.filter(b => b.warranty_status === "Active");
    return {
      total,
      count: reportBills.length,
      avg: reportBills.length ? total / reportBills.length : 0,
      activeValue: activeBills.reduce((s, b) => s + (Number(b.amount) || 0), 0),
      wActive: activeBills.length,
      wSoon: reportBills.filter(b => b.warranty_status === "Expiring Soon").length,
      wExpired: reportBills.filter(b => b.warranty_status === "Expired").length,
      hasWarranty: reportBills.some(b => b.warranty_lifetime || b.warranty_end || (b.warranty_status && b.warranty_status !== "No Warranty")),
    };
  }, [reportBills]);
  // Twelve monthly buckets: the trailing 12 months for All Time,
  // the selected calendar year for This Year / Last Year — so the
  // chart always agrees with the period filter above.
  const reportMonthly = useMemo(() => {
    const now = new Date();
    const start = reportPeriod === "all"
      ? new Date(now.getFullYear(), now.getMonth() - 11, 1)
      : new Date(now.getFullYear() - (reportPeriod === "last" ? 1 : 0), 0, 1);
    const buckets = [];
    for (let i = 0; i < 12; i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
      buckets.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, year: d.getFullYear(), month: d.getMonth(), total: 0 });
    }
    const byKey = Object.fromEntries(buckets.map(b => [b.key, b]));
    reportBills.forEach(b => {
      const bucket = byKey[String(b.purchase_date || "").slice(0, 7)];
      if (bucket) bucket.total += Number(b.amount) || 0;
    });
    return buckets;
  }, [reportBills, reportPeriod]);
  const reportMonthlyMax = useMemo(() => Math.max(0, ...reportMonthly.map(m => m.total)), [reportMonthly]);
  const reportCategories = useMemo(() => {
    const byCat = {};
    reportBills.forEach(b => { const c = b.category || "Other"; byCat[c] = (byCat[c] || 0) + (Number(b.amount) || 0); });
    return Object.entries(byCat).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  }, [reportBills]);
  const reportStores = useMemo(() => {
    const byStore = {};
    reportBills.forEach(b => {
      const s = String(b.seller || "").trim();
      const entry = byStore[s] || (byStore[s] = { name: s, count: 0, total: 0 });
      entry.count += 1; entry.total += Number(b.amount) || 0;
    });
    return Object.values(byStore).sort((a, b) => b.total - a.total).slice(0, 8);
  }, [reportBills]);
  const reportPeriodLabel = reportPeriod === "all" ? t("report.period.all") : reportPeriod === "year" ? t("report.period.thisYear") : t("report.period.lastYear");
  const reportMonthName = (m, long) => new Date(m.year, m.month, 1).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", long ? { month: "short", year: "numeric" } : { month: "short" });

  // Reminders (Stitch): persisted alerts sorted by urgency (fewest
  // days left first), each matched back to its bill for the timeline
  // and the View Invoice action.
  const sortedReminders = useMemo(() => {
    if (!Array.isArray(reminders)) return [];
    return [...reminders].sort((a, b) => {
      const da = (a.days_left === null || a.days_left === undefined) ? Number.POSITIVE_INFINITY : a.days_left;
      const db = (b.days_left === null || b.days_left === undefined) ? Number.POSITIVE_INFINITY : b.days_left;
      return da - db;
    });
  }, [reminders]);
  function reminderBill(r) {
    if (!r) return null;
    if (r.bill_id) { const byId = vaultBills.find(b => b.id === r.bill_id); if (byId) return byId; }
    return vaultBills.find(b => b.warranty_end === r.warranty_end && (b.product === r.product || b.seller === r.seller)) || null;
  }

  const pageTitle = activeNav === "Home" ? (auth ? t("greetingName", { name: firstName }) : t("greeting")) : navLabel(activeNav);
  const pageSubtitle = activeNav === "Home" ? t("sub.home") :
    activeNav === "My Bills" ? t("sub.bills") :
    activeNav === "Warranty Tracker" ? t("sub.warranty") :
    activeNav === "Reminders" ? t("sub.reminders") :
    activeNav === "Reports" ? t("sub.reports") : t("sub.settings");

  // Login-first: until the sign-in check answers, show only the
  // branded splash; a signed-out visitor gets the public landing
  // page, and from there the login page — never the dashboard
  // shell. (When Google sign-in is not configured on the backend
  // at all, `guest` stays false and the app keeps its local
  // single-user behaviour, exactly as before.)
  if (auth === null) return <SplashScreen dark={dark} />;
  if (guest) {
    // A failed Google sign-in returns here carrying an error
    // message — go straight to the login page so it has context.
    if (authView === "landing" && !gmailError) {
      return <LandingPage dark={dark} lang={lang} onLangChange={changeLang} onLogin={() => setAuthView("login")} onSignup={() => setAuthView("signup")} />;
    }
    return <LoginPage mode={authView === "signup" ? "signup" : "login"} authError={gmailError} dark={dark} lang={lang} onLangChange={changeLang} onBack={() => setAuthView("landing")} onAuthed={handlePasswordAuth} />;
  }

  return (
    <div className={`app-shell ${dark ? "dark" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><ClipboardList size={25} strokeWidth={2.1} /></span>
          <span className="brand-name">रसीद</span>
        </div>
        <div className="brand-caption">{t("brandCaption")}</div>
        <nav className="side-nav">
          {NAV.map(([Icon, label]) => (
            <button key={label} data-tour={TOUR_NAV_TARGETS[label]} className={`nav-item ${activeNav === label ? "selected" : ""}`} onClick={() => navigate(label)}>
              <Icon size={19} /><span>{navLabel(label)}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <p><b>{t("sidebar.noteTitle")}</b><br />{t("sidebar.noteSub")}</p>
        </div>
        <div className="sidebar-bottom"><ShieldCheck size={15} /> {t("sidebar.safe")}</div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="search-wrap">
            <div className="searchbox" data-tour="search"><Search size={19} /><input value={query} onChange={e => setQuery(e.target.value)} onFocus={() => setSearchFocus(true)} onBlur={() => setTimeout(() => setSearchFocus(false), 150)} onKeyDown={e => { if (e.key === "Escape") setSearchFocus(false); }} placeholder={t("search.placeholder")} />
              {query && <button aria-label={t("search.clear")} onClick={() => setQuery("")}><X size={16} /></button>}
            </div>
            {searchFocus && query.trim() && (
              <div className="search-results">
                {searchMatches.length ? searchMatches.map(bill => (
                  <button key={bill.id} className="search-result" onMouseDown={e => { e.preventDefault(); setSelectedBill(bill); setQuery(""); setSearchFocus(false); }}>
                    <BillLogo bill={bill} hideBadge />
                    <span className="sr-main"><b>{bill.product || bill.original_filename || t("untitledBill")}</b><small>{bill.seller || (bill.category ? catLabel(bill.category) : t("purchase"))} · {formatDate(bill.purchase_date)}</small></span>
                    <span className="sr-amount">{money(bill.amount)}</span>
                  </button>
                )) : <div className="search-none">{t("search.none", { q: query.trim() })}</div>}
              </div>
            )}
          </div>
          <div className="top-actions">
            <LanguageToggle lang={lang} onChange={changeLang} />
            {auth && !guest && gmailStatus !== null && (gmailStatus.connected
              ? <button className="sync-gmail-btn" data-tour="sync" onClick={syncGmail} disabled={gmailImporting}><span className="gmail-logo-circle"><img src={GMAIL_LOGO} alt="Gmail" /></span>{gmailImporting ? t("syncing") : t("syncGmail")}</button>
              : <a className="sync-gmail-btn" data-tour="sync" href={`${API}/api/auth/gmail/connect`}><span className="gmail-logo-circle"><img src={GMAIL_LOGO} alt="Gmail" /></span>{t("connectGmail")}</a>)}
            <button className="icon-button" title={t("bell.reminders")} onClick={() => navigate("Reminders")}><Bell size={20} />{remindersEnabled && reminderDue > 0 && <i />}</button>
            {auth === null
              ? <span style={{ display: "inline-block", width: 118, height: 40 }} />
              : guest
              ? <a className="user-chip" href={`${API}/api/auth/google`}><span className="avatar"><LogIn size={15} /></span><span>{t("landing.login")}</span></a>
              : <button className="user-chip" onClick={() => navigate("Settings")}><span className="avatar">{firstName.charAt(0).toUpperCase()}</span><span>{t("hiUser", { name: firstName })}</span><ChevronDown size={15} /></button>}
            {auth?.connected && <button className="icon-button" title={t("logout")} aria-label={t("logout")} onClick={logout}><LogOut size={19} /></button>}
          </div>
        </header>

        {activeNav !== "Home" && activeNav !== "My Bills" && !(activeNav === "Reminders" && reminders !== null) && (
          <section className="welcome">
            <div><div className="eyebrow">NAMASTE{auth ? `, ${firstName.toUpperCase()}` : ""}</div><h1>{pageTitle} <Heart className="heart" size={26} /></h1><p>{pageSubtitle}</p></div>
          </section>
        )}

        {notice && <div className="notice"><Check size={17} /><span>{notice}</span><button onClick={() => setNotice("")}><X size={16} /></button></div>}
        {error && <div className="alert-error">{error}<button onClick={() => { setError(""); loadBills(); }}>{t("tryAgain")}</button></div>}
        {gmailError && <div className="alert-error">{gmailError}<button onClick={() => setGmailError("")}><X size={16} /></button></div>}
        {gmailResult && activeNav !== "My Bills" && <div className="notice"><Check size={17} /><span>{gmailResult}</span><button onClick={() => setGmailResult("")}><X size={16} /></button></div>}

        {activeNav === "Home" && (
          <div className="st-home">
            <section className="hero-card st-hero">
              <div className="hero-copy">
                <div className="st-hero-badges">
                  <span className="st-badge"><ShieldCheck size={11} /> {t("hero.secureBadge")}</span>
                  {gmailStatus?.connected && <span className="st-badge sync"><RefreshCw size={11} /> {t("hero.autoSynced")}</span>}
                </div>
                <h1>{auth ? t("greetingName", { name: firstName }) : t("greeting")} 👋</h1>
                <p>{t("hero.copy")}</p>
                {auth !== null && (guest
                  ? <a className="hero-pill hero-pill-link" href={`${API}/api/auth/google`}><LogIn size={17} /> {t("hero.loginPill")} <span className="hero-go">→</span></a>
                  : <button className="hero-pill accent" onClick={() => setUploadOpen(true)}><Upload size={16} /> {t("hero.uploadPill")} <span className="hero-go">→</span></button>)}
                <span className="hero-hand"><i className="st-hand-dot" />{t("hero.hand")}</span>
              </div>
              {latestBill ? (
                <button className="st-vault-card" onClick={() => setSelectedBill(latestBill)}>
                  <span className="st-vault-head"><span className="st-vault-brand"><span className="st-vault-mark"><Receipt size={13} /></span>रसीद • {t("hero.vault")}</span><Status status={latestBill.warranty_status} /></span>
                  <b className="st-vault-product">{latestBill.product || latestBill.original_filename || t("untitledBill")}</b>
                  <span className="st-vault-meta">{latestBill.seller || t("purchase")}{latestBill.invoice_no ? ` · ${latestBill.invoice_no}` : latestBill.order_no ? ` · ${latestBill.order_no}` : ""}</span>
                  <span className="st-vault-foot"><b>{money(latestBill.amount)}</b><span>{latestBill.warranty_lifetime ? t("pill.lifetime") : latestBill.warranty_months ? `${t("bill.months", { n: latestBill.warranty_months })} ${t("hero.coverage")}` : formatDate(latestBill.purchase_date)}</span></span>
                </button>
              ) : (
                <div className="hero-art"><div className="hero-phone"><span className="hero-phone-logo"><ClipboardList size={22} /></span><b>रसीद</b><span className="hero-check">✓</span></div></div>
              )}
            </section>

            <section className="summary-grid" data-tour="stats" aria-label={t("stat.summaryAria")}>
              <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("stat.totalBills")}</small><span className="stat-tile" style={{ background: "#ede9fe", color: "#7c3aed" }}><FileText size={17} /></span></div><div className="st-stat-bottom"><b>{counts.all}</b><span className="st-stat-cap">{billsThisMonth > 0 ? t("stat.thisMonth", { n: billsThisMonth }) : t("stat.savedInVault")}</span></div></div>
              <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("stat.totalSpent")}</small><span className="stat-tile" style={{ background: "#ffe4e6", color: "#e11d48" }}><Wallet size={17} /></span></div><div className="st-stat-bottom"><b>{money(counts.totalSpent || null)}</b><span className="st-stat-cap">{t("stat.acrossBills", { n: counts.all })}</span></div></div>
              <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("stat.activeWarranties")}</small><span className="stat-tile" style={{ background: "#ede9fe", color: "#7c3aed" }}><ShieldCheck size={17} /></span></div><div className="st-stat-bottom"><b>{counts.active}</b><span className="st-stat-cap">{coveredPct !== null ? t("stat.coveredPct", { pct: coveredPct }) : t("stat.currentlyCovered")}</span></div></div>
              <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("stat.expiringSoon")}</small><span className="stat-tile" style={{ background: "#ffedd5", color: "#d97706" }}><Clock3 size={17} /></span></div><div className="st-stat-bottom"><b>{counts.soon}</b><span className={`st-stat-cap ${counts.soon > 0 ? "alert" : ""}`}>{counts.soon > 0 ? t("stat.actionRequired") : t("stat.inNext30")}</span></div></div>
            </section>

            <div className="st-home-row">
              <section className="panel st-scan-panel" data-tour="upload">
                <div className="st-panel-head"><div><h3>{t("uploadCard.title")}</h3><p>{t("home.scanSub")}</p></div><Upload size={17} className="st-panel-head-ico" /></div>
                {guest ? <p className="rail-empty">{t("uploadCard.guestSub")}</p> : (<>
                  <div className="st-dropzone" role="button" tabIndex={0} onClick={() => setUploadOpen(true)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setUploadOpen(true); } }}>
                    <span className="st-drop-ico"><Upload size={24} /></span>
                    <b>{t("uploadCard.sub")}</b>
                    <span className="st-drop-sub">{t("home.scanSupport")}</span>
                    <span className="st-ocr"><Sparkles size={12} /> {t("home.scanOcr")}</span>
                    <span className="st-file-chips"><span>PDF</span><span>PNG</span><span>JPG</span><span>HEIC</span></span>
                  </div>
                  <div className="st-scan-foot"><span className="st-scan-private"><Lock size={12} /> {t("home.scanPrivate")}</span><button className="st-browse" onClick={() => setUploadOpen(true)}>{t("home.browseFiles")}</button></div>
                </>)}
              </section>

              <div className="st-home-side">
                <section className="panel st-expiries" data-tour="warranty-reminders">
                  <div className="st-panel-head"><div><h3>{t("home.upcomingExpiries")}</h3><p>{t("home.expiriesSub")}</p></div><button className="text-button view-all" onClick={() => navigate("Reminders")}>{t("viewAll")}</button></div>
                  {warrantyBills.length === 0 ? <p className="rail-empty">{t("rail.warrantyEmpty")}</p>
                    : warrantyBills.map(bill => { const left = daysLeft(bill.warranty_end); return (
                      <button className="wrow" key={bill.id} onClick={() => setSelectedBill(bill)}>
                        <BillLogo bill={bill} hideBadge />
                        <span className="bill-main"><b>{bill.product || bill.seller || t("untitledBill")}</b><small>{(bill.category ? catLabel(bill.category) : t("purchase"))}{bill.seller ? ` • ${bill.seller}` : ""}</small></span>
                        <span className={`days-pill ${bill.warranty_lifetime ? "green" : left !== null && left < 0 ? "pink" : left !== null && left <= 30 ? "amber" : "green"}`}>{bill.warranty_lifetime ? t("pill.lifetime") : left === null ? "—" : left < 0 ? t("status.expired") : t("chip.daysLeft", { n: left })}</span>
                      </button>); })}
                  <div className="st-expiries-foot"><span>{t("home.expiriesFoot")}</span><button className="text-button view-all" onClick={() => navigate("Warranty Tracker")}>{t("nav.warranty")} →</button></div>
                </section>

                <section className="panel rail-card st-spending">
                  <div className="panel-heading"><div><div className="eyebrow">{t("spending.eyebrow")}</div><h2>{t("spending.title")}</h2></div><span className="rail-select">{t("spending.allTime")}</span></div>
                  {spending.length === 0 ? <p className="rail-empty">{t("spending.empty")}</p>
                    : <div className="donut-wrap"><div className="donut" style={{ background: donutGradient }}><div className="donut-hole"><b>{money(counts.totalSpent || null)}</b><span>{t("spending.total")}</span></div></div>
                      <div className="donut-legend">{spending.slice(0, 4).map(([cat, amt], i) => <div className="lrow" key={cat}><i style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} /><span className="lrow-name">{catLabel(cat)}</span><span className="lrow-pct">{counts.totalSpent ? Math.round((amt / counts.totalSpent) * 100) : 0}%</span><b>{money(amt)}</b></div>)}</div></div>}
                  {spending.length > 4 && <button className="see-more-btn" onClick={() => setSpendingOpen(true)}>{t("spending.seeMore", { n: spending.length - 4, cats: spending.length - 4 === 1 ? t("spending.category") : t("spending.categories") })}</button>}
                </section>
              </div>
            </div>

            {gmailStatus?.connected && !guest && !syncBannerOff && (
              <div className="st-sync-banner">
                <span className="st-banner-ico"><RefreshCw size={18} /></span>
                <div className="st-banner-copy"><b>{t("home.syncBannerTitle")}</b><span>{t("home.syncBannerSub")}</span></div>
                <div className="st-banner-actions"><button className="st-banner-dismiss" onClick={() => setSyncBannerOff(true)}>{t("dismiss")}</button><button className="st-browse" onClick={() => navigate("My Bills")}>{t("nav.bills")}</button></div>
              </div>
            )}
          </div>
        )}

        {activeNav === "Settings" && (
          <section className="panel settings-panel">
            <div className="panel-heading"><div><div className="eyebrow">{t("panel.eyebrowSettings")}</div><h2>{t("settings.preferences")}</h2><p>{t("settings.preferencesSub")}</p></div></div>
            <div className="setting-row"><div className="setting-symbol"><Bell size={19} /></div><div className="setting-copy"><b>{t("bell.reminders")}</b><span>{t("settings.remindersSub")}</span></div><button className={`toggle ${remindersEnabled ? "on" : ""}`} onClick={() => { setRemindersEnabled(v => !v); setNotice(remindersEnabled ? t("settings.remindersPaused") : t("settings.remindersEnabled")); }} aria-label={t("settings.toggleReminders")}><span /></button></div>
            <div className="setting-row"><div className="setting-symbol"><Moon size={19} /></div><div className="setting-copy"><b>{t("settings.appearance")}</b><span>{t("settings.appearanceSub")}</span></div><button className="soft-button" onClick={() => { const next = !dark; setDark(next); try { localStorage.setItem("raseed_dark", next ? "1" : "0"); } catch { /* storage unavailable */ } }}>{dark ? <Sun size={16} /> : <Moon size={16} />}{dark ? t("settings.lightMode") : t("settings.darkMode")}</button></div>
            <div className="setting-row"><div className="setting-symbol"><Languages size={19} /></div><div className="setting-copy"><b>{t("language")}</b><span>{t("settings.languageSub")}</span></div><LanguageToggle lang={lang} onChange={changeLang} /></div>
            <div className="setting-row"><div className="setting-symbol"><Sparkles size={19} /></div><div className="setting-copy"><b>{t("settings.tour")}</b><span>{t("settings.tourSub")}</span></div><button className="soft-button" onClick={startTour}>{t("settings.replayTour")}</button></div>
            <div className="setting-row"><div className="setting-symbol"><ShieldCheck size={19} /></div><div className="setting-copy"><b>{t("settings.storage")}</b><span>{t("settings.storageSub")}</span></div></div>
            {auth?.connected && (
              <div className="setting-row"><div className="setting-symbol"><Mail size={19} /></div><div className="setting-copy"><b>{t("settings.gmail")}</b><span>{gmailStatus?.connected ? t("settings.gmailConnected", { email: gmailStatus.email }) : t("settings.gmailDisconnected")}</span></div>{gmailStatus?.connected ? <><button className="soft-button" onClick={syncGmail} disabled={gmailImporting}>{gmailImporting ? t("settings.scanning") : t("settings.importBills")}</button><button className="soft-button" onClick={disconnectGmail} disabled={gmailImporting}>{t("settings.disconnect")}</button></> : <a className="soft-button" href={`${API}/api/auth/gmail/connect`}>{t("connectGmail")}</a>}</div>
            )}
            {auth?.connected && (
              <div className="setting-row"><div className="setting-symbol"><UserRound size={19} /></div><div className="setting-copy"><b>{auth.profile?.name || t("settings.yourAccount")}</b><span>{auth.email}{auth.profile?.purpose ? ` · ${purposeLabel(auth.profile.purpose)}` : ""}{auth.profile?.age ? ` · ${t("settings.age", { age: auth.profile.age })}` : ""}</span></div><button className="soft-button" onClick={logout}><LogOut size={16} /> {t("logout")}</button></div>
            )}
          </section>
        )}

        {activeNav === "Reminders" && reminders !== null && (
          <div className="st-reminders">
            <div className="st-rem-head">
              <div>
                <div className="st-rem-title-row"><h1>{t("bell.reminders")}</h1><span className="st-count-pill">{t("rem.activeCount", { n: reminders.length })}</span></div>
                <p>{t("rem.sub")}</p>
              </div>
              {gmailStatus?.connected && <span className="st-sync-ind"><i />{t("rem.gmailActive")}</span>}
            </div>
            <section className="st-sync-card">
              <span className="st-sync-ico"><RefreshCw size={19} /></span>
              <div className="st-sync-copy"><b>{t("rem.syncTitle")}</b><span>{gmailStatus?.connected ? t("rem.syncSubConnected", { email: gmailStatus.email || auth?.email || "" }) : t("rem.syncSubDisconnected")}</span></div>
              {gmailStatus?.connected && <button className="st-ghost-btn" onClick={loadReminders}><RefreshCw size={14} /> {t("rem.runCheck")}</button>}
            </section>
            <div className="st-rem-grid">
              <section className="panel st-alerts">
                <div className="st-alerts-head"><h3><Bell size={16} /> {t("rem.alertsTitle")}</h3><span className="st-urgency">{t("rem.sortedBy")}</span></div>
                {sortedReminders.length === 0 ? <div className="empty-state"><div className="empty-icon"><Bell size={27} /></div><b>{t("reminders.emptyTitle")}</b><span>{t("reminders.emptySub")}</span></div>
                : sortedReminders.map(r => {
                  const bill = reminderBill(r);
                  const left = (r.days_left === null || r.days_left === undefined) ? null : r.days_left;
                  let timeline = null;
                  if (bill && bill.purchase_date && bill.warranty_end && !bill.warranty_lifetime && left !== null) {
                    const total = Math.round((new Date(`${bill.warranty_end}T00:00:00`) - new Date(`${bill.purchase_date}T00:00:00`)) / 86400000);
                    if (total > 0) {
                      const lapsed = Math.max(0, Math.min(total, total - left));
                      timeline = { total, lapsed, pct: Math.round((lapsed / total) * 100), cls: left < 0 ? "expired" : left <= 30 ? "soon" : "active" };
                    }
                  }
                  return (
                    <div className="st-rem-card" key={r.id}>
                      <div className="st-rem-top">
                        {bill ? <BillLogo bill={bill} hideBadge /> : <span className="st-rem-avatar">{(r.product || "R").charAt(0).toUpperCase()}</span>}
                        <span className="st-rem-main"><b>{r.product || t("untitledBill")}</b><small>{t("rem.expiresOn", { date: formatDate(r.warranty_end) })}{r.seller ? ` • ${r.seller}` : ""}</small></span>
                        <span className="st-rem-pills"><span className={`days-pill ${left === null ? "green" : left < 0 ? "pink" : left <= 30 ? "amber" : "green"}`}>{left === null ? "—" : left < 0 ? t("status.expired") : t("chip.daysLeft", { n: left })}</span><small className="st-rem-threshold">{r.threshold_days > 0 ? t("reminder.dayWarning", { n: r.threshold_days }) : t("reminder.expiryDay")}</small></span>
                      </div>
                      {timeline && <div className="st-rem-timeline"><div className="st-rem-timeline-head"><small>{t("rem.timeline")}</small><small>{t("rem.daysLapsed", { a: timeline.lapsed, b: timeline.total })}</small></div><span className={`warranty-bar ${timeline.cls}`}><span style={{ width: `${timeline.pct}%` }} /></span></div>}
                      <div className="st-rem-actions">
                        <button className="st-dismiss" onClick={() => dismissReminder(r.id)}>{t("dismiss")}</button>
                        {bill && <button className="st-view-btn" onClick={() => setSelectedBill(bill)}>{t("rem.viewInvoice")}</button>}
                      </div>
                    </div>);
                })}
              </section>
              <aside className="st-rem-rail">
                <section className="panel st-channels">
                  <h3>{t("rem.channelsTitle")}</h3>
                  <p className="st-channels-sub">{t("rem.channelsSub")}</p>
                  <div className="st-channel"><span className="st-channel-ico"><Bell size={16} /></span><div className="st-channel-copy"><b>{t("rem.inapp")}</b><small>{t("rem.inappSub")}</small></div><button className={`toggle ${remindersEnabled ? "on" : ""}`} onClick={() => { setRemindersEnabled(v => !v); setNotice(remindersEnabled ? t("settings.remindersPaused") : t("settings.remindersEnabled")); }} aria-label={t("settings.toggleReminders")}><span /></button></div>
                  <div className="st-channel"><span className="st-channel-ico"><Mail size={16} /></span><div className="st-channel-copy"><b>{t("rem.emailAlerts")}</b><small>{t("rem.emailSub")}</small></div><span className="st-soon-pill">{t("rem.comingSoon")}</span></div>
                  <div className="st-cadence"><b>{t("rem.cadenceTitle")}</b><div className="st-cadence-chips"><span><b>T-30</b><small>{t("rem.cadence30")}</small></span><span><b>T-7</b><small>{t("rem.cadence7")}</small></span><span><b>T-1</b><small>{t("rem.cadence1")}</small></span></div></div>
                </section>
                <section className="panel st-help-card">
                  <h3><ShieldCheck size={16} /> {t("rem.helpTitle")}</h3>
                  <p>{t("rem.helpCopy")}</p>
                </section>
              </aside>
            </div>
          </div>
        )}

        {activeNav === "Reminders" && reminders === null && (
          <section className="panel bills-panel">
            <div className="panel-heading">
              <div><div className="eyebrow">{t("panel.eyebrowManage")}</div><h2>{t("panel.upcomingReminders")}</h2><p>{t("panel.remindersSub")}</p></div>
            </div>
            <div className="list-toolbar">
              <div className="filter-tabs">{(NAV_FILTERS["Reminders"] || []).map(f => <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{filterLabel(f)}</button>)}</div>
              <button className="sort-button" onClick={loadReminders}><RefreshCw size={15} /> {t("refresh")}</button>
            </div>
            {reminders === null ? (
              // Reminders API unavailable — fall back to the bills
              // themselves, already filtered by the server for this
              // view (Expiring Soon / Expired tabs above).
              loading ? <div className="empty-state"><RefreshCw className="spin" size={24} /><b>{t("loading.bills")}</b></div> :
              visibleBills.length === 0 ? <div className="empty-state"><div className="empty-icon"><Bell size={27} /></div><b>{t("reminders.emptyTitle")}</b><span>{t("reminders.emptySub")}</span></div> :
              <div className="bill-list">
                {visibleBills.map(bill => { const info = companyInfo(bill); return <button className="bill-row" key={bill.id} onClick={() => setSelectedBill(bill)}>
                  <BillLogo bill={bill} />
                  <span className="bill-main"><b>{bill.product || bill.original_filename || t("untitledBill")}</b><small>{bill.seller || (bill.category ? catLabel(bill.category) : t("purchase"))}{info.about ? ` · ${info.about}` : ""} · {formatDate(bill.purchase_date)}</small></span>
                  <span className="bill-meta"><small>{t("bill.amount")}</small><b>{money(bill.amount)}</b></span>
                  <span className="bill-meta warranty-info"><small>{t("bill.warrantyEnds")}</small><b>{bill.warranty_lifetime ? t("bill.neverLifetime") : formatDate(bill.warranty_end)}</b><WarrantyBar bill={bill} /></span>
                  <Status status={bill.warranty_status} />
                  <span className="row-arrow"><ChevronDown size={17} /></span>
                </button>; })}
              </div>
            ) : (() => {
              // The persisted reminders are this screen's one job:
              // the tabs only split them into still-covered vs gone.
              const shown = reminders.filter(r => {
                const gone = r.days_left !== null && r.days_left !== undefined && r.days_left < 0;
                return filter === "Expired" ? gone : !gone;
              });
              return shown.length === 0 ? <div className="empty-state"><div className="empty-icon"><Bell size={27} /></div><b>{t("reminders.emptyTitle")}</b><span>{t("reminders.emptySub")}</span></div> : (
              <div className="bill-list">
                {shown.map(r => (
                  <div className="bill-row" key={r.id}>
                    <span className="bill-main"><b>{r.product || t("untitledBill")}</b><small>{r.seller || t("purchase")} · {t("reminder.warrantyEnds", { date: formatDate(r.warranty_end) })}</small></span>
                    <span className="bill-meta"><small>{t("reminder.label")}</small><b>{r.threshold_days > 0 ? t("reminder.dayWarning", { n: r.threshold_days }) : t("reminder.expiryDay")}</b></span>
                    <span className="bill-meta warranty-info"><small>{t("reminder.daysLeft")}</small><b>{r.days_left === null || r.days_left === undefined ? "—" : r.days_left < 0 ? t("status.expired") : `${r.days_left}`}</b></span>
                    <button className="soft-button" onClick={() => dismissReminder(r.id)}>{t("dismiss")}</button>
                  </div>
                ))}
              </div>);
            })()}
          </section>
        )}

        {activeNav === "My Bills" && (
          <div className="st-ledger">
            <div className="st-ledger-head">
              <div>
                <div className="st-ledger-title-row"><h1 className="st-ledger-title">{t("ledger.title")}</h1><span className="st-auto-pill"><i />{t("ledger.autoSynced")}</span></div>
                <p>{t("ledger.sub")}</p>
              </div>
              <div className="st-ledger-tools">
                <div className="st-ledger-search"><Search size={16} /><input value={ledgerQuery} onChange={e => setLedgerQuery(e.target.value)} placeholder={t("ledger.searchPlaceholder")} />{ledgerQuery && <button aria-label={t("search.clear")} onClick={() => setLedgerQuery("")}><X size={15} /></button>}</div>
                {!guest && <button className="primary-button st-upload-btn" onClick={() => setUploadOpen(true)}><Plus size={16} /> {t("ledger.uploadNew")}</button>}
              </div>
            </div>
            {(gmailImporting || gmailResult) && (
              <div className={`scan-banner ${gmailImporting ? "scanning" : "done"}`}>
                <span className="gmail-logo-circle"><img src={GMAIL_LOGO} alt="Gmail" /></span>
                {gmailImporting && <RefreshCw className="spin" size={17} />}
                <span>{gmailResult || t("gmail.starting")}</span>
              </div>
            )}
            {!guest && (
              <div className="agent-card">
                <div className="agent-head"><Sparkles size={17} /><b>{t("agent.title")}</b><span>{t("agent.sub")}</span></div>
                <form className="agent-form" onSubmit={askAgent}>
                  <input value={agentQ} onChange={e => { setAgentQ(e.target.value); if (agentAnswer || agentBills.length) { setAgentAnswer(""); setAgentBills([]); setAgentShowAll(false); } }} placeholder={t("agent.placeholder")} />
                  <button className="primary-button" type="submit" disabled={agentBusy}>{agentBusy ? t("agent.thinking") : t("agent.ask")}</button>
                </form>
                {agentAnswer && <div className="agent-answer">{agentAnswer}</div>}
                {agentBills.length > 0 && <div className="agent-bills">{(agentShowAll ? agentBills : agentBills.slice(0, 10)).map(b => <button key={b.id} className="agent-bill-chip" onClick={() => setSelectedBill(b)}>{b.product || b.seller || t("untitledBill")}{b.amount ? ` \u00b7 ${money(b.amount)}` : ""}{b.needs_review ? ` · ${t("review.chip")}` : ""}</button>)}</div>}
                {agentBills.length > 10 && <button type="button" className="agent-more-btn" onClick={() => setAgentShowAll(v => !v)}>{agentShowAll ? t("agent.showLess") : t("agent.showAll", { n: agentBills.length })}</button>}
              </div>
            )}
            <div className="st-summary-strip">
              <span className="st-summary-ico"><Lock size={18} /></span>
              <div className="st-summary-copy"><b>{money(counts.totalSpent || null)} <span className="st-summary-label">{t("ledger.totalProtected", { n: counts.all })}</span></b><small>{t("ledger.summarySub")}</small></div>
              <button className="st-ghost-btn" onClick={exportCsv}><Download size={15} /> {t("ledger.exportCsv")}</button>
            </div>
            <div className="st-ledger-toolbar">
              <div className="st-tabs">
                {LEDGER_TABS.map(tab => (
                  <button key={tab} className={ledgerTab === tab ? "active" : ""} onClick={() => setLedgerTab(tab)}>
                    {tab !== "All" && <i className={`st-tab-dot ${tab === "Active" ? "green" : tab === "Expiring Soon" ? "amber" : "red"}`} />}
                    {tab === "All" ? t("ledger.all") : statusLabel(tab)}
                    <span className="st-tab-count">{tab === "All" ? counts.all : tab === "Active" ? counts.active : tab === "Expiring Soon" ? counts.soon : counts.expired}</span>
                  </button>
                ))}
              </div>
              <label className="st-sort">{t("ledger.sortBy")} <select value={ledgerSort} onChange={e => setLedgerSort(e.target.value)}>
                <option value="date-new">{t("ledger.sort.dateNew")}</option>
                <option value="date-old">{t("ledger.sort.dateOld")}</option>
                <option value="amount-high">{t("ledger.sort.amountHigh")}</option>
                <option value="amount-low">{t("ledger.sort.amountLow")}</option>
              </select></label>
            </div>
            {loading && vaultBills.length === 0 ? <div className="empty-state"><RefreshCw className="spin" size={24} /><b>{t("loading.bills")}</b></div> :
              ledgerBills.length === 0 ? <div className="empty-state"><div className="empty-icon"><FileText size={27} /></div><b>{guest ? t("hero.loginPill") : ledgerQuery ? t("empty.noMatchTitle") : ledgerTab !== "All" ? t("empty.filterTitle") : t("empty.noBillsTitle")}</b><span>{guest ? t("empty.vaultPersonal") : ledgerQuery ? t("empty.noMatchSub") : ledgerTab !== "All" ? t("empty.filterSub", { n: counts.all, s: lang === "hi" ? "" : counts.all === 1 ? "" : "s", filter: statusLabel(ledgerTab) }) : t("empty.noBillsSub")}</span>{guest ? <a className="primary-button" href={`${API}/api/auth/google`}><LogIn size={17} /> {t("loginWithGoogle")}</a> : (ledgerQuery || ledgerTab !== "All") ? <button className="primary-button" onClick={() => { setLedgerQuery(""); setLedgerTab("All"); }}>{t("showAllDocs")}</button> : <button className="primary-button" onClick={() => setUploadOpen(true)}><Plus size={17} /> {t("addBill")}</button>}</div> :
              (<>
                <div className="st-table-card">
                  <table className="st-table">
                    <thead><tr><th>{t("ledger.col.product")}</th><th>{t("ledger.col.category")}</th><th>{t("ledger.col.date")}</th><th>{t("ledger.col.amount")}</th><th>{t("ledger.col.status")}</th><th>{t("ledger.col.actions")}</th></tr></thead>
                    <tbody>
                      {ledgerBills.map(bill => { const info = companyInfo(bill); return (
                        <tr key={bill.id} onClick={() => setSelectedBill(bill)}>
                          <td><span className="st-prod"><BillLogo bill={bill} hideBadge /><span className="st-prod-copy"><b>{bill.product || bill.original_filename || t("untitledBill")}{bill.needs_review ? <span className="review-chip">{t("review.chip")}</span> : null}</b><small>{bill.seller || t("purchase")}{info.about ? ` · ${info.about}` : ""}{bill.invoice_no ? ` · ${bill.invoice_no}` : ""}</small></span></span></td>
                          <td><span className="cat-chip" style={{ background: (CAT_COLORS[bill.category] || CAT_COLORS.Other)[0], color: (CAT_COLORS[bill.category] || CAT_COLORS.Other)[1] }}>{catLabel(bill.category || "Other")}</span></td>
                          <td className="st-date">{formatDate(bill.purchase_date)}</td>
                          <td className="st-amt">{money(bill.amount)}</td>
                          <td><Status status={bill.warranty_status} /></td>
                          <td><button className="st-view-btn" onClick={e => { e.stopPropagation(); setSelectedBill(bill); }}>{t("ledger.viewBill")}</button></td>
                        </tr>); })}
                    </tbody>
                  </table>
                </div>
                <div className="st-mobile-list">
                  <div className="bill-list">
                    {ledgerBills.map(bill => { const info = companyInfo(bill); return <button className="bill-row" key={bill.id} onClick={() => setSelectedBill(bill)}>
                      <BillLogo bill={bill} />
                      <span className="bill-main"><b>{bill.product || bill.original_filename || t("untitledBill")}{bill.needs_review ? <span className="review-chip">{t("review.chip")}</span> : null}</b><small>{bill.seller || (bill.category ? catLabel(bill.category) : t("purchase"))}{info.about ? ` · ${info.about}` : ""} · {formatDate(bill.purchase_date)}</small></span>
                      <span className="bill-meta"><small>{t("bill.amount")}</small><b>{money(bill.amount)}</b></span>
                      <span className="bill-meta warranty-info"><small>{t("bill.warrantyEnds")}</small><b>{bill.warranty_lifetime ? t("bill.neverLifetime") : formatDate(bill.warranty_end)}</b><WarrantyBar bill={bill} /></span>
                      <Status status={bill.warranty_status} />
                      <span className="row-arrow"><ChevronDown size={17} /></span>
                    </button>; })}
                  </div>
                </div>
                <div className="st-ledger-foot"><span className="st-ledger-note"><Lock size={12} /> {t("ledger.vaultNote")}</span><span>{t("ledger.showing", { a: 1, b: ledgerBills.length, n: counts.all })}</span></div>
              </>)}
          </div>
        )}

        {activeNav === "Reports" && (
          <div className="rp-wrap">
            <div className="rp-toolbar">
              <div className="rp-segments" role="tablist" aria-label={t("nav.reports")}>
                {[["all", "report.period.all"], ["year", "report.period.thisYear"], ["last", "report.period.lastYear"]].map(([value, key]) => (
                  <button key={value} role="tab" aria-selected={reportPeriod === value} className={reportPeriod === value ? "on" : ""} onClick={() => setReportPeriod(value)}>{t(key)}</button>
                ))}
              </div>
              <button className="rp-download" onClick={() => window.print()}><Download size={16} /> {t("report.download")}</button>
            </div>

            {reportBills.length === 0 ? (
              <section className="panel">
                <div className="empty-state"><div className="empty-icon"><BarChart3 size={27} /></div><b>{t("report.emptyTitle")}</b><span>{t("report.emptySub")}</span>{guest ? <a className="primary-button" href={`${API}/api/auth/google`}><LogIn size={17} /> {t("loginWithGoogle")}</a> : <button className="primary-button" onClick={() => setUploadOpen(true)}><Plus size={17} /> {t("addBill")}</button>}</div>
              </section>
            ) : (<>
              <section className="summary-grid rp-stats" aria-label={t("nav.reports")}>
                <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("stat.totalSpent")}</small><span className="stat-tile" style={{ background: "#ffe4e6", color: "#e11d48" }}><Wallet size={17} /></span></div><div className="st-stat-bottom"><b>{money(reportStats.total || null)}</b><span className="st-stat-cap">{t("stat.acrossBills", { n: reportStats.count })}</span></div></div>
                <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("stat.totalBills")}</small><span className="stat-tile" style={{ background: "#ede9fe", color: "#7c3aed" }}><FileText size={17} /></span></div><div className="st-stat-bottom"><b>{reportStats.count}</b><span className="st-stat-cap">{reportPeriodLabel}</span></div></div>
                <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("report.avgBill")}</small><span className="stat-tile" style={{ background: "#ffedd5", color: "#d97706" }}><Receipt size={17} /></span></div><div className="st-stat-bottom"><b>{money(reportStats.count ? Math.round(reportStats.avg) : null)}</b><span className="st-stat-cap">{t("report.perBill")}</span></div></div>
                <div className="summary-card st-stat"><div className="st-stat-top"><small>{t("report.underWarranty")}</small><span className="stat-tile" style={{ background: "#ede9fe", color: "#7c3aed" }}><ShieldCheck size={17} /></span></div><div className="st-stat-bottom"><b>{money(reportStats.activeValue || null)}</b><span className="st-stat-cap">{t("report.storeBills", { n: reportStats.wActive })}</span></div></div>
              </section>

              <section className="panel rp-panel">
                <div className="st-panel-head"><div><h3>{t("report.monthlyTitle")}</h3><p>{t("report.monthlySub")}</p></div><BarChart3 size={17} className="st-panel-head-ico" /></div>
                <div className="rp-bars">
                  {reportMonthly.map(m => (
                    <div className="rp-bar-col" key={m.key} title={`${reportMonthName(m, true)}: ${money(m.total)}`}>
                      <span className="rp-bar-val">{m.total > 0 ? money(m.total) : ""}</span>
                      <div className="rp-bar-track"><div className={`rp-bar ${reportMonthlyMax > 0 && m.total === reportMonthlyMax ? "max" : ""}`} style={{ height: `${reportMonthlyMax > 0 && m.total > 0 ? Math.max(4, Math.round((m.total / reportMonthlyMax) * 100)) : 0}%` }} /></div>
                      <span className="rp-bar-label">{reportMonthName(m)}</span>
                    </div>
                  ))}
                </div>
              </section>

              <div className="rp-two-col">
                <section className="panel rp-panel">
                  <div className="st-panel-head"><div><h3>{t("report.byCategory")}</h3><p>{reportPeriodLabel}</p></div></div>
                  <div className="rp-cat-list">
                    {reportCategories.map(([cat, amt]) => { const pct = reportStats.total ? Math.round((amt / reportStats.total) * 100) : 0; return (
                      <div className="rp-cat-row" key={cat}>
                        <span className="rp-cat-name">{catLabel(cat)}</span>
                        <div className="rp-cat-track"><div className="rp-cat-fill" style={{ width: `${pct}%`, background: (CAT_COLORS[cat] || CAT_COLORS.Other)[1] }} /></div>
                        <span className="rp-cat-pct">{pct}%</span>
                        <b>{money(amt)}</b>
                      </div>); })}
                  </div>
                </section>

                <section className="panel rp-panel">
                  <div className="st-panel-head"><div><h3>{t("report.topStores")}</h3><p>{reportPeriodLabel}</p></div></div>
                  <div className="rp-store-list">
                    {reportStores.map((s, i) => (
                      <div className="rp-store-row" key={s.name || "unknown"}>
                        <span className="rp-store-rank">{i + 1}</span>
                        <span className="rp-store-name">{s.name || t("report.unknownStore")}</span>
                        <span className="rp-store-count">{t("report.storeBills", { n: s.count })}</span>
                        <b>{money(s.total)}</b>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <section className="panel rp-panel">
                <div className="st-panel-head"><div><h3>{t("report.warrantyTitle")}</h3><p>{t("report.warrantySub")}</p></div><ShieldCheck size={17} className="st-panel-head-ico" /></div>
                <div className="rp-wstats">
                  <div className="rp-wstat"><Status status="Active" /><b>{reportStats.wActive}</b></div>
                  <div className="rp-wstat"><Status status="Expiring Soon" /><b>{reportStats.wSoon}</b></div>
                  <div className="rp-wstat"><Status status="Expired" /><b>{reportStats.wExpired}</b></div>
                  <div className="rp-wstat covered"><small>{t("report.coveredValue")}</small><b>{money(reportStats.activeValue || null)}</b></div>
                </div>
                {!reportStats.hasWarranty && <p className="rail-empty">{t("report.noWarranty")}</p>}
              </section>
            </>)}

            <div className="print-report" aria-hidden="true">
              <h1>रसीद · {t("nav.reports")}</h1>
              <p className="print-meta">{reportPeriodLabel} · {t("report.generatedOn", { date: formatDate(new Date().toISOString().slice(0, 10)) })}</p>
              <table>
                <tbody>
                  <tr><th>{t("stat.totalSpent")}</th><td className="num">{money(reportStats.total || null)}</td></tr>
                  <tr><th>{t("stat.totalBills")}</th><td className="num">{reportStats.count}</td></tr>
                  <tr><th>{t("report.avgBill")}</th><td className="num">{money(reportStats.count ? Math.round(reportStats.avg) : null)}</td></tr>
                  <tr><th>{t("report.underWarranty")}</th><td className="num">{money(reportStats.activeValue || null)}</td></tr>
                </tbody>
              </table>
              <h2>{t("report.monthlyTitle")}</h2>
              <table>
                <thead><tr><th>{t("report.col.month")}</th><th className="num">{t("ledger.col.amount")}</th></tr></thead>
                <tbody>{reportMonthly.map(m => <tr key={m.key}><td>{reportMonthName(m, true)}</td><td className="num">{money(m.total)}</td></tr>)}</tbody>
              </table>
              <h2>{t("report.byCategory")}</h2>
              <table>
                <thead><tr><th>{t("ledger.col.category")}</th><th className="num">{t("ledger.col.amount")}</th><th className="num">%</th></tr></thead>
                <tbody>{reportCategories.map(([cat, amt]) => <tr key={cat}><td>{catLabel(cat)}</td><td className="num">{money(amt)}</td><td className="num">{reportStats.total ? Math.round((amt / reportStats.total) * 100) : 0}%</td></tr>)}</tbody>
              </table>
              <h2>{t("report.topStores")}</h2>
              <table>
                <thead><tr><th>{t("report.col.store")}</th><th className="num">{t("report.col.bills")}</th><th className="num">{t("ledger.col.amount")}</th></tr></thead>
                <tbody>{reportStores.map(s => <tr key={s.name || "unknown"}><td>{s.name || t("report.unknownStore")}</td><td className="num">{s.count}</td><td className="num">{money(s.total)}</td></tr>)}</tbody>
              </table>
              <h2>{t("report.warrantyTitle")}</h2>
              <table>
                <tbody>
                  <tr><th>{t("status.active")}</th><td className="num">{reportStats.wActive}</td></tr>
                  <tr><th>{t("status.soon")}</th><td className="num">{reportStats.wSoon}</td></tr>
                  <tr><th>{t("status.expired")}</th><td className="num">{reportStats.wExpired}</td></tr>
                  <tr><th>{t("report.coveredValue")}</th><td className="num">{money(reportStats.activeValue || null)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeNav === "Warranty Tracker" && (
          <section className="panel bills-panel">
            <div className="panel-heading">
              <div><div className="eyebrow">{t("panel.eyebrowManage")}</div><h2>{activeNav === "My Bills" ? t("nav.bills") : t("panel.warrantyOverview")}</h2><p>{activeNav === "Warranty Tracker" ? t("panel.warrantySub") : t("panel.openBillSub")}</p></div>
            </div>
            {activeNav === "My Bills" && (gmailImporting || gmailResult) && (
              <div className={`scan-banner ${gmailImporting ? "scanning" : "done"}`}>
                <span className="gmail-logo-circle"><img src={GMAIL_LOGO} alt="Gmail" /></span>
                {gmailImporting && <RefreshCw className="spin" size={17} />}
                <span>{gmailResult || t("gmail.starting")}</span>
              </div>
            )}
            {activeNav === "My Bills" && !guest && (
              <div className="agent-card">
                <div className="agent-head"><Sparkles size={17} /><b>{t("agent.title")}</b><span>{t("agent.sub")}</span></div>
                <form className="agent-form" onSubmit={askAgent}>
                  <input value={agentQ} onChange={e => { setAgentQ(e.target.value); if (agentAnswer || agentBills.length) { setAgentAnswer(""); setAgentBills([]); setAgentShowAll(false); } }} placeholder={t("agent.placeholder")} />
                  <button className="primary-button" type="submit" disabled={agentBusy}>{agentBusy ? t("agent.thinking") : t("agent.ask")}</button>
                </form>
                {agentAnswer && <div className="agent-answer">{agentAnswer}</div>}
                {agentBills.length > 0 && <div className="agent-bills">{(agentShowAll ? agentBills : agentBills.slice(0, 10)).map(b => <button key={b.id} className="agent-bill-chip" onClick={() => setSelectedBill(b)}>{b.product || b.seller || t("untitledBill")}{b.amount ? ` \u00b7 ${money(b.amount)}` : ""}{b.needs_review ? ` · ${t("review.chip")}` : ""}</button>)}</div>}
                {agentBills.length > 10 && <button type="button" className="agent-more-btn" onClick={() => setAgentShowAll(v => !v)}>{agentShowAll ? t("agent.showLess") : t("agent.showAll", { n: agentBills.length })}</button>}
              </div>
            )}
            <div className="list-toolbar">
              <div className="filter-tabs">{(NAV_FILTERS[activeNav] || []).map(f => <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{f === "Needs Review" && counts.review ? `${filterLabel(f)} (${counts.review})` : filterLabel(f)}</button>)}</div>
              <button className="sort-button" onClick={loadBills}><RefreshCw size={15} /> {t("refresh")}</button>
            </div>
            {loading ? <div className="empty-state"><RefreshCw className="spin" size={24} /><b>{t("loading.bills")}</b></div> :
              visibleBills.length === 0 ? <div className="empty-state"><div className="empty-icon"><FileText size={27} /></div><b>{guest ? t("hero.loginPill") : query ? t("empty.noMatchTitle") : filter !== "All Documents" ? t("empty.filterTitle") : t("empty.noBillsTitle")}</b><span>{guest ? t("empty.vaultPersonal") : query ? t("empty.noMatchSub") : filter !== "All Documents" ? t("empty.filterSub", { n: counts.all, s: lang === "hi" ? "" : counts.all === 1 ? "" : "s", filter: filterLabel(filter) }) : t("empty.noBillsSub")}</span>{guest ? <a className="primary-button" href={`${API}/api/auth/google`}><LogIn size={17} /> {t("loginWithGoogle")}</a> : filter !== "All Documents" || query ? <button className="primary-button" onClick={() => { setQuery(""); navigate("My Bills"); }}>{t("showAllDocs")}</button> : <button className="primary-button" onClick={() => setUploadOpen(true)}><Plus size={17} /> {t("addBill")}</button>}</div> :
              <div className="bill-list">
                {visibleBills.map(bill => { const info = companyInfo(bill); if (activeNav === "Warranty Tracker") { const left = daysLeft(bill.warranty_end); return (
                  <button className="bill-row warranty-row" key={bill.id} onClick={() => setSelectedBill(bill)}>
                    <span className="warranty-row-top">
                      <BillLogo bill={bill} />
                      <span className="bill-main"><b>{bill.product || bill.original_filename || t("untitledBill")}</b><small>{bill.seller || (bill.category ? catLabel(bill.category) : t("purchase"))}{info.about ? ` · ${info.about}` : ""} · {formatDate(bill.purchase_date)}</small></span>
                      <span className="warranty-row-amt">{money(bill.amount)}</span>
                      <Status status={bill.warranty_status} />
                    </span>
                    <span className="warranty-row-bar">
                      <span className="warranty-row-meta"><small>{t("bill.warrantyEnds")}</small><b>{bill.warranty_lifetime ? t("bill.neverLifetime") : formatDate(bill.warranty_end)}</b>{!bill.warranty_lifetime && left !== null ? <small className="warranty-row-days">{left < 0 ? t("status.expired") : t("chip.daysLeft", { n: left })}</small> : null}</span>
                      <WarrantyBar bill={bill} />
                    </span>
                    {(bill.invoice_no || bill.order_no) ? <span className="warranty-drawer">{bill.invoice_no ? <span className="warranty-drawer-item"><small>{t("d.invoiceNo")}</small><b>{bill.invoice_no}</b></span> : null}{bill.order_no ? <span className="warranty-drawer-item"><small>{t("d.orderNo")}</small><b>{bill.order_no}</b></span> : null}</span> : null}
                  </button>); }
                  return <button className="bill-row" key={bill.id} onClick={() => setSelectedBill(bill)}>
                  <BillLogo bill={bill} />
                  <span className="bill-main"><b>{bill.product || bill.original_filename || t("untitledBill")}{bill.needs_review ? <span className="review-chip">{t("review.chip")}</span> : null}</b><small>{bill.seller || (bill.category ? catLabel(bill.category) : t("purchase"))}{info.about ? ` · ${info.about}` : ""} · {formatDate(bill.purchase_date)}</small></span>
                  <span className="bill-meta"><small>{t("bill.amount")}</small><b>{money(bill.amount)}</b></span>
                  <span className="bill-meta warranty-info"><small>{t("bill.warrantyEnds")}</small><b>{bill.warranty_lifetime ? t("bill.neverLifetime") : formatDate(bill.warranty_end)}</b><WarrantyBar bill={bill} /></span>
                  <Status status={bill.warranty_status} />
                  <span className="row-arrow"><ChevronDown size={17} /></span>
                </button>; })}
              </div>
            }
          </section>
        )}
        <footer className="page-footer">रसीद <span>•</span> HAR BILL SAMBHAAL KE</footer>
      </main>

      {auth?.connected && !auth.profile_complete && (
        <div className="modal-backdrop">
          <div className="modal auth-modal">
            <div className="brand auth-brand"><span className="brand-mark"><ClipboardList size={25} strokeWidth={2.1} /></span><span className="brand-name">रसीद</span></div>
            <h2 className="auth-heading">{t("profile.welcome")}</h2>
            <p className="auth-copy">{t("profile.copy")}</p>
            <form onSubmit={saveProfile} className="auth-form">
              <label className="field"><span>{t("field.name")}</span>
                <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Urvi Garg" autoFocus />
              </label>
              <label className="field"><span>{t("profile.purpose")}</span>
                <select value={profileForm.purpose} onChange={e => setProfileForm(f => ({ ...f, purpose: e.target.value }))}>
                  {["Personal bills", "Family bills", "Business / shop bills", "Tracking warranties", "A bit of everything"].map(p => <option key={p} value={p}>{purposeLabel(p)}</option>)}
                </select>
              </label>
              <label className="field"><span>{t("profile.age")}</span>
                <input type="number" min="5" max="120" value={profileForm.age} onChange={e => setProfileForm(f => ({ ...f, age: e.target.value }))} placeholder="e.g. 21" />
              </label>
              {profileError && <div className="error-box">{profileError}</div>}
              <button className="primary-button auth-submit" type="submit" disabled={profileSaving}>{profileSaving ? t("profile.saving") : t("tour.finish")}</button>
            </form>
            <button className="auth-link" onClick={logout}>{t("profile.switchAccount")}</button>
          </div>
        </div>
      )}
      {tourOpen && <GuidedTour steps={buildTourSteps()} dark={dark} onFinish={endTour} onSkip={endTour} onAbort={() => setTourOpen(false)} />}
      {uploadOpen && <UploadModal onClose={() => setUploadOpen(false)} onUpload={uploadFile} />}
      {selectedBill && <BillModal bill={selectedBill} onClose={() => setSelectedBill(null)} onDelete={removeBill} onSave={updateBill} />}
      {spendingOpen && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setSpendingOpen(false)}><div className="modal spending-modal">
        <div className="modal-head"><div><div className="eyebrow">{t("spending.eyebrow")}</div><h2>{t("spending.allCategories")}</h2><p>{t("spending.modalCopy")}</p></div><button className="icon-button" onClick={() => setSpendingOpen(false)}><X size={20} /></button></div>
        <div className="spending-modal-body">
          <div className="donut" style={{ background: donutGradient }}><div className="donut-hole"><b>{money(counts.totalSpent || null)}</b><span>{t("spending.total")}</span></div></div>
          <div className="donut-legend full">{spending.map(([cat, amt], i) => <div className="lrow" key={cat}><i style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} /><span className="lrow-name">{catLabel(cat)}</span><span className="lrow-pct">{counts.totalSpent ? Math.round((amt / counts.totalSpent) * 100) : 0}%</span><b>{money(amt)}</b></div>)}</div>
        </div>
      </div></div>}
    </div>
  );
}

async function runClientOcr(file, onProgress) {
  // OCR in the browser (tesseract.js) so bill reading works even when the
  // backend host has no Tesseract installed. The extracted text is sent to
  // the backend, which parses product / seller / date / amount from it.
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    logger: m => { if (m.status === "recognizing text") onProgress(Math.round((m.progress || 0) * 100)); }
  });
  try {
    const { data } = await worker.recognize(file);
    return (data && data.text) || "";
  } finally {
    await worker.terminate();
  }
}

function UploadModal({ onClose, onUpload }) {
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ product: "", seller: "", purchaseDate: "", amount: "", warrantyMonths: "0", category: "Other", extractedText: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [ocrState, setOcrState] = useState(""); // "", "running", "done", "failed", "pdf"
  const [ocrProgress, setOcrProgress] = useState(0);

  async function handleFile(nextFile) {
    setFile(nextFile); setError("");
    setForm(old => ({ ...old, extractedText: "" }));
    if (!nextFile) { setOcrState(""); return; }
    if (nextFile.type === "application/pdf" || nextFile.name.toLowerCase().endsWith(".pdf")) {
      setOcrState("pdf"); // the backend extracts PDF text / runs OCR server-side
      return;
    }
    if (!nextFile.type.startsWith("image/")) { setOcrState(""); return; }
    setOcrState("running"); setOcrProgress(0);
    try {
      const text = await runClientOcr(nextFile, setOcrProgress);
      if (text && text.trim().length >= 20) {
        setForm(old => ({ ...old, extractedText: text }));
        setOcrState("done");
      } else {
        setOcrState("failed");
      }
    } catch {
      setOcrState("failed"); // upload still works; the backend will try its own OCR
    }
  }
  function change(key, value) { setForm(old => ({ ...old, [key]: value })); }
  async function submit(e) {
    e.preventDefault();
    if (!file) { setError(t("upload.chooseFirst")); return; }
    setSaving(true); setError("");
    try { await onUpload(file, form); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><form className="modal upload-modal" onSubmit={submit}>
    <div className="modal-head"><div><div className="eyebrow">{t("upload.eyebrow")}</div><h2>{t("upload.title")}</h2><p>{t("upload.copy")}</p></div><button type="button" className="icon-button" onClick={onClose}><X size={20} /></button></div>
    <label className="dropzone"><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf" onChange={e => { handleFile(e.target.files?.[0] || null); }} /><span className="upload-circle"><Upload size={22} /></span><b>{file ? file.name : t("upload.choose")}</b><small>{t("upload.formats")}</small></label>
    {file && <div className="file-selected"><Check size={15} /> {t("upload.ready", { kb: Math.max(1, Math.round(file.size / 1024)) })}</div>}
    {ocrState === "running" && <div className="file-selected">{t("upload.ocrRunning", { pct: ocrProgress })}</div>}
    {ocrState === "done" && <div className="file-selected"><Check size={15} /> {t("upload.ocrDone")}</div>}
    {ocrState === "failed" && <div className="file-selected">{t("upload.ocrFailed")}</div>}
    {ocrState === "pdf" && <div className="file-selected">{t("upload.pdfNote")}</div>}
    <div className="form-grid">
      <label>{t("form.product")}<input value={form.product} onChange={e => change("product", e.target.value)} placeholder="e.g. Wireless headphones" /></label>
      <label>{t("form.seller")}<input value={form.seller} onChange={e => change("seller", e.target.value)} placeholder="e.g. Croma" /></label>
      <label>{t("form.purchaseDate")}<input type="date" value={form.purchaseDate} onChange={e => change("purchaseDate", e.target.value)} /></label>
      <label>{t("form.amount")}<input type="number" min="0" step="0.01" value={form.amount} onChange={e => change("amount", e.target.value)} placeholder="e.g. 2499" /></label>
      <label>{t("form.warrantyDuration")}<select value={form.warrantyMonths} onChange={e => change("warrantyMonths", e.target.value)}><option value="0">{t("warr.none")}</option><option value="3">{t("warr.3m")}</option><option value="6">{t("warr.6m")}</option><option value="12">{t("warr.1y")}</option><option value="24">{t("warr.2y")}</option><option value="36">{t("warr.3y")}</option><option value="60">{t("warr.5y")}</option><option value="120">{t("warr.10y")}</option></select></label>
      <label>{t("form.category")}<select value={form.category} onChange={e => change("category", e.target.value)}>{CATEGORIES.map(c => <option key={c} value={c}>{catLabel(c)}</option>)}</select></label>
    </div>
    <p className="ocr-note"><ShieldCheck size={15} /> {t("upload.ocrNote")}</p>
    {error && <div className="inline-error">{error}</div>}
    <div className="modal-foot"><button type="button" className="secondary-button" onClick={onClose}>{t("cancel")}</button><button type="submit" className="primary-button" disabled={saving}>{saving ? t("upload.uploading") : <><Upload size={16} /> {t("upload.cta")}</>}</button></div>
  </form></div>;
}

function BillModal({ bill, onClose, onDelete, onSave }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showText, setShowText] = useState(false);
  const [fileBusy, setFileBusy] = useState(false);
  async function viewFile() {
    const win = window.open("", "_blank");
    setFileBusy(true); setError("");
    try {
      const res = await apiFetch(`/api/bills/${bill.id}/file`);
      if (!res.ok) { let msg = t("bill.openError"); try { const d = await res.json(); if (d && d.detail) msg = t("bill.openErrorDetail", { detail: d.detail }); } catch { /* keep generic */ } throw new Error(msg); }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (win) win.location = url; else window.location = url;
    } catch (e) { if (win) win.close(); setError(e.message); }
    finally { setFileBusy(false); }
  }
  const [form, setForm] = useState({ product: bill.product || "", seller: bill.seller || "", purchase_date: bill.purchase_date || "", amount: bill.amount ?? "", warranty_months: bill.warranty_months ?? 0, category: bill.category || "Other", invoice_no: bill.invoice_no || "", order_no: bill.order_no || "", warranty_lifetime: bill.warranty_lifetime ? 1 : 0 });
  function change(key, value) { setForm(old => ({ ...old, [key]: value })); }
  async function save() {
    setSaving(true); setError("");
    try {
      const payload = { ...form, amount: form.amount === "" ? null : Number(form.amount), warranty_months: Number(form.warranty_months) };
      await onSave(bill, payload); setEditing(false);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><div className="modal detail-modal">
    <div className="modal-head"><div><div className="eyebrow">{t("bill.eyebrow")}</div><h2>{editing ? t("bill.editTitle") : bill.product || t("bill.detailsTitle")}</h2><p>{bill.seller || bill.original_filename || t("bill.purchaseRecord")}</p></div><button className="icon-button" onClick={onClose}><X size={20} /></button></div>
    <div className="detail-status"><Status status={bill.warranty_status} /><span>{t("bill.added", { date: formatDate((bill.created_at || "").slice(0, 10)) })}</span></div>
    <WarrantyBar bill={bill} />
    {bill.needs_review ? <div className="review-banner"><div><b>{t("review.chip")}</b><span>{bill.review_reason || t("bill.reviewFallback")}</span></div><button className="secondary-button" disabled={saving} onClick={async () => { setSaving(true); setError(""); try { await onSave(bill, { needs_review: 0 }); } catch (e) { setError(e.message); } finally { setSaving(false); } }}>{t("bill.markCorrect")}</button></div> : null}
    {!editing && (() => { const info = companyInfo(bill); return <div className="company-strip"><BillLogo bill={bill} /><div><b>{bill.seller || t("bill.unknownCompany")}</b><span>{info.about || t("bill.companyUnknown")}</span></div><span className="source-chip">{info.source === "gmail" ? t("bill.fromGmail") : t("bill.scanned")}</span></div>; })()}
    {editing ? <div className="form-grid">
      <label>{t("form.productShort")}<input value={form.product} onChange={e => change("product", e.target.value)} /></label>
      <label>{t("form.sellerShort")}<input value={form.seller} onChange={e => change("seller", e.target.value)} /></label>
      <label>{t("form.purchaseDate")}<input type="date" value={form.purchase_date} onChange={e => change("purchase_date", e.target.value)} /></label>
      <label>{t("form.amount")}<input type="number" min="0" step="0.01" value={form.amount} onChange={e => change("amount", e.target.value)} /></label>
      <label>{t("form.warrantyMonths")}<input type="number" min="0" max="120" value={form.warranty_months} onChange={e => change("warranty_months", e.target.value)} /></label>
      <label>{t("form.category")}<input value={form.category} onChange={e => change("category", e.target.value)} /></label>
      <label>{t("form.lifetime")}<input type="checkbox" checked={!!form.warranty_lifetime} onChange={e => change("warranty_lifetime", e.target.checked ? 1 : 0)} /></label>
      <label>{t("form.invoiceNo")}<input value={form.invoice_no} onChange={e => change("invoice_no", e.target.value)} placeholder="e.g. AF26GJ317452231" /></label>
      <label>{t("form.orderNo")}<input value={form.order_no} onChange={e => change("order_no", e.target.value)} placeholder="e.g. FN5954801329" /></label>
    </div> : <div className="detail-grid">
      <div><small>{t("d.product")}</small><b>{bill.product || "—"}</b></div><div><small>{t("bill.amount")}</small><b>{money(bill.amount)}</b></div>
      <div><small>{t("d.seller")}</small><b>{bill.seller || "—"}</b></div><div><small>{t("d.purchaseDate")}</small><b>{formatDate(bill.purchase_date)}</b></div>
      <div><small>{t("d.category")}</small><b>{catLabel(bill.category || "Other")}</b></div><div><small>{t("d.receivedOn")}</small><b>{formatDate(bill.received_date || (bill.created_at || "").slice(0, 10))}</b></div>
      <div><small>{t("d.warrantyDuration")}</small><b>{bill.warranty_lifetime ? t("pill.lifetime") : bill.warranty_months ? t("bill.months", { n: bill.warranty_months }) : t("bill.notSpecified")}</b></div><div><small>{t("bill.warrantyEnds")}</small><b>{bill.warranty_lifetime ? t("bill.neverLifetime") : formatDate(bill.warranty_end)}</b></div>
      <div><small>{t("d.invoiceNo")}</small><b>{bill.invoice_no || "—"}</b></div><div><small>{t("d.orderNo")}</small><b>{bill.order_no || "—"}</b></div>
    </div>}
    {bill.has_file
      ? <button className="file-link as-button" onClick={viewFile} disabled={fileBusy}><ExternalLink size={16} /> {fileBusy ? t("bill.opening") : t("bill.viewOriginal")}</button>
      : bill.extracted_text
        ? <button className="file-link as-button" onClick={() => setShowText(v => !v)}><FileText size={16} /> {showText ? t("bill.hideText") : t("bill.viewOriginal")}</button>
        : <p className="no-file-note">{t("bill.noFile")}</p>}
    {showText && !bill.has_file && bill.extracted_text && <div className="bill-sheet"><div className="bill-sheet-head"><FileText size={14} /><span>{t("bill.originalSheet")}</span></div><pre>{bill.extracted_text}</pre></div>}
    {error && <div className="inline-error">{error}</div>}
    <div className="modal-foot"><button className="danger-button" onClick={() => onDelete(bill)}><Trash2 size={15} /> {t("bill.delete")}</button><span className="modal-spacer" />
      {editing && <button className="secondary-button" onClick={() => setEditing(false)}>{t("cancel")}</button>}
      {editing ? <button className="primary-button" disabled={saving} onClick={save}>{saving ? t("profile.saving") : t("bill.saveChanges")}</button> : <button className="primary-button" onClick={() => setEditing(true)}><Pencil size={15} /> {t("bill.editDetails")}</button>}
    </div>
  </div></div>;
}

createRoot(document.getElementById("root")).render(<App />);


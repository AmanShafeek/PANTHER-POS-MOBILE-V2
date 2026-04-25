import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    TextInput,
    Platform,
    LayoutAnimation,
    UIManager,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface TableRow {
    col1: string;
    col2: string;
}

interface FeatureSection {
    id: string;
    number: number;
    title: string;
    screen: string;
    icon: string;
    color: string;
    tagline: string;
    groups: FeatureGroup[];
}

interface FeatureGroup {
    title: string;
    items: FeatureItem[];
}

interface FeatureItem {
    title: string;
    description: string;
    table?: TableRow[];
    tableHeaders?: [string, string];
}
export default function FeaturesScreen() {
    const { colors: Colors } = useTheme();
    const styles = createStyles(Colors);
    const FEATURES: FeatureSection[] = [
        {
            id: "sales",
            number: 1,
            title: "Sales History",
            screen: "SalesHistoryScreen.tsx",
            icon: "receipt-outline",
            color: Colors.green,
            tagline: "View, search, and manage all completed transactions",
            groups: [
                {
                    title: "Browsing & Searching",
                    items: [
                        { title: "Full Transaction List", description: "Live-updated list of all past bills fetched from the desktop PC's database via the PC bridge client." },
                        { title: "Real-time Search", description: "Filter bills by bill number, customer name, or product name using an instant text search field." },
                        { title: "Status Filter", description: "Toggle between All, Paid, Pending, and Cancelled bill statuses using a filter pill bar." },
                        { title: "Date Range Filter", description: "Pick a custom date range to narrow down records." },
                        { title: "Barcode / QR Scan", description: "Scan a bill's barcode or QR code to instantly look up and highlight the matching transaction." },
                    ],
                },
                {
                    title: "Bill Detail View",
                    items: [
                        { title: "Expandable Detail Sheet", description: "Tap any bill row to open a bottom sheet showing bill number, date/time, customer info, items sold, sub-total, GST, discount, final amount, and payment mode." },
                        { title: "Status Badge", description: "Color-coded badge (green = paid, yellow = pending, red = cancelled) on each row." },
                    ],
                },
                {
                    title: "Actions on Bills",
                    items: [
                        { title: "Cancel Bill", description: "Initiate a bill cancellation with confirmation alert. Cancelled bill is marked and synced to the desktop." },
                        { title: "Copy / Reorder Bill", description: "Duplicate an existing bill's items into a new billing session, pre-filling the cart. Useful for repeat orders." },
                        { title: "Share / Print Receipt", description: "Generate and share a PDF receipt or trigger a thermal printer job for any selected bill." },
                    ],
                },
                {
                    title: "Performance",
                    items: [
                        { title: "Virtualized Rendering", description: "Uses FlashList for high-performance rendering of large transaction histories." },
                        { title: "Animated Transitions", description: "Smooth entry animations on the bill detail modal." },
                    ],
                },
            ],
        },
        {
            id: "ai",
            number: 2,
            title: "AI Assistant",
            screen: "AIAssistScreen.tsx",
            icon: "sparkles-outline",
            color: Colors.accent,
            tagline: "Conversational AI for business queries and actions",
            groups: [
                {
                    title: "Chat Interface",
                    items: [
                        { title: "Chat Bubble Layout", description: "Messages displayed in a chat-style UI, clearly distinguishing user messages from AI responses." },
                        { title: "Timestamped Messages", description: "Each message shows a relative or absolute timestamp." },
                        { title: "Auto-scroll", description: "The chat automatically scrolls to the latest message after each reply." },
                    ],
                },
                {
                    title: "Natural Language Queries",
                    items: [
                        {
                            title: "Query Categories",
                            description: "The AI understands a wide range of business queries across the following categories:",
                            table: [
                                { col1: "Reports", col2: "Show Profit, Sales Report, GST Summary, Expense Report, Daily Transactions" },
                                { col1: "Inventory", col2: "Low Stock Report, How many products?, Top Selling Items" },
                                { col1: "Customers", col2: "Customer Ageing, Dormant customers" },
                                { col1: "Suppliers", col2: "Suppliers, Pending purchase orders" },
                                { col1: "Intelligence", col2: "Check Health, Forecast, Staff Performance" },
                                { col1: "Quick Info", col2: "How many products?, Tell a Joke" },
                            ],
                            tableHeaders: ["Category", "Example Triggers"],
                        },
                    ],
                },
                {
                    title: "Intent Engine",
                    items: [
                        { title: "Regex-based Intent Engine", description: "Uses a regex-based IntentEngine and AIEngine (ported from the desktop) to classify intents from free-text input." },
                        { title: "Command Bus Architecture", description: "Routed through the CommandGateway / Command Bus to execute the correct query or action, returning structured JSON rendered as cards or plain text." },
                    ],
                },
                {
                    title: "Suggestions & Voice",
                    items: [
                        { title: "Suggestion Chips", description: "A horizontal scrollable bar above the keyboard shows common queries (e.g., 'Sales Report', 'GST Summary', 'Forecast') for one-tap access." },
                        { title: "Voice Input", description: "Microphone button allows staff to dictate a query. Transcribed text is automatically sent as a message using native device speech recognition." },
                    ],
                },
                {
                    title: "AI Response Cards",
                    items: [
                        { title: "KPI Cards", description: "Numeric results (e.g., total sales, profit, stock count) rendered as visual metric cards." },
                        { title: "Data Tables", description: "Tabular results (e.g., top-selling items, staff performance) rendered as formatted tables within the chat." },
                        { title: "Error Messages", description: "Graceful error state with a user-friendly message if data cannot be fetched." },
                    ],
                },
            ],
        },
        {
            id: "staff",
            number: 3,
            title: "Staff Management",
            screen: "StaffScreen.tsx",
            icon: "people-outline",
            color: Colors.blue,
            tagline: "Manage employees, attendance, and salary disbursements",
            groups: [
                {
                    title: "Employee Directory",
                    items: [
                        { title: "Staff List", description: "View all employees with their name, role badge, monthly salary, and pending salary amount at a glance." },
                        { title: "Role Filter", description: "Filter the list by role: CASHIER, MANAGER, ADMIN." },
                        { title: "Search", description: "Filter staff by name in real time." },
                        { title: "Swipeable Rows", description: "Swipe left on any staff card to reveal Edit and Delete action buttons." },
                    ],
                },
                {
                    title: "Employee Profiles",
                    items: [
                        { title: "Add New Employee", description: "Create a new staff member with name, role (CASHIER, MANAGER, ADMIN), monthly salary amount, and PIN for login/clock-in authentication." },
                        { title: "Edit Employee", description: "Update any profile field inline via a bottom sheet form." },
                        { title: "Delete Employee", description: "Remove an employee with confirmation. Checks for associated attendance records before deletion." },
                    ],
                },
                {
                    title: "Attendance Tracking",
                    items: [
                        { title: "Mark Attendance", description: "For any employee, open the attendance panel to mark PRESENT, ABSENT, HALF_DAY, or LEAVE." },
                        { title: "Monthly View", description: "View the full attendance calendar for any employee for any selected month." },
                        { title: "Biometric Gate", description: "Marking attendance can be protected by device biometrics (fingerprint / face ID) using expo-local-authentication." },
                        { title: "Offline Queue", description: "Attendance actions taken without internet are queued in the local SQLite database and synced to the desktop server when connectivity resumes." },
                    ],
                },
                {
                    title: "Salary Management",
                    items: [
                        { title: "Pending Salary View", description: "Each staff card shows current pending salary (auto-calculated from attendance days)." },
                        { title: "Pay Salary", description: "Disburse salary directly with payment amount confirmation. Records the transaction in both the local database and the desktop server, reducing the pending balance." },
                        { title: "Salary History", description: "View past disbursements per employee." },
                    ],
                },
            ],
        },
        {
            id: "suppliers",
            number: 4,
            title: "Suppliers",
            screen: "SuppliersScreen.tsx",
            icon: "business-outline",
            color: Colors.purple,
            tagline: "Manage supplier relationships and track balances",
            groups: [
                {
                    title: "Supplier Directory",
                    items: [
                        { title: "Supplier List", description: "Displays all suppliers with name, contact details, and outstanding balance due." },
                        { title: "Real-time Search", description: "Filter suppliers by name or phone number." },
                        { title: "Balance Badge", description: "Suppliers with outstanding dues show a PAYABLE danger badge." },
                        { title: "Swipe-to-Call", description: "Swipe right on a supplier card to reveal a direct-dial button that opens the device dialer with the supplier's number pre-filled." },
                        { title: "Swipeable Edit/Delete", description: "Swipe left for quick-access Edit and Delete actions." },
                    ],
                },
                {
                    title: "Supplier Profiles",
                    items: [
                        { title: "Add Supplier", description: "Create a new supplier with business name, contact person, phone, email, GSTIN, and address." },
                        { title: "Edit Supplier", description: "Update all fields via an inline bottom sheet form." },
                        { title: "Delete Supplier", description: "Remove a supplier after confirmation. Prevents deletion if outstanding POs or balances exist." },
                    ],
                },
                {
                    title: "Ledger & Payments",
                    items: [
                        { title: "Open Ledger", description: "View a complete transaction ledger for any supplier showing all past purchases and payments." },
                        { title: "Record Payment", description: "Log a payment made to a supplier with amount and date. Updates the outstanding balance in real time and saves to the desktop database." },
                        { title: "KPI Cards", description: "Summary cards showing total suppliers, total balance payable, and recent transactions count." },
                    ],
                },
                {
                    title: "Statement PDF",
                    items: [
                        { title: "Generate Statement", description: "Produce a PDF statement for a supplier covering all transactions within a selected date range. Shareable via the device's native share sheet." },
                    ],
                },
            ],
        },
        {
            id: "po",
            number: 5,
            title: "Purchase Orders",
            screen: "PurchaseOrdersScreen.tsx",
            icon: "cart-outline",
            color: Colors.accentDim,
            tagline: "Full PO lifecycle: create, approve, receive stock",
            groups: [
                {
                    title: "Purchase Order List",
                    items: [
                        { title: "PO List", description: "View all purchase orders with order number, supplier name, date, total amount, and status badge." },
                        { title: "Status Filters", description: "Filter by DRAFT, PENDING, APPROVED, RECEIVED, CANCELLED." },
                        { title: "Search", description: "Search by PO number or supplier name." },
                        { title: "Inline Item Preview", description: "Tap a PO row to expand and view its line items without opening the full form." },
                    ],
                },
                {
                    title: "Creating & Editing POs",
                    items: [
                        { title: "New PO Form", description: "Create a purchase order with supplier selection, product search and selection, per-line quantity and cost price entry, and running total calculation." },
                        { title: "Add / Edit / Remove Items", description: "Search and add multiple products to a PO. Edit quantity or remove lines directly in the form with auto-calculated totals." },
                    ],
                },
                {
                    title: "PO Workflow",
                    items: [
                        { title: "Save as Draft", description: "Save a work-in-progress PO without sending it." },
                        { title: "Approve PO", description: "Move a DRAFT PO to PENDING status (requires Manager/Admin role)." },
                        { title: "Receive Stock", description: "Mark the PO as RECEIVED to automatically increment stock quantities for all received products in the desktop database." },
                        { title: "Cancel / Delete PO", description: "Cancel any non-received PO with reason confirmation. Permanently remove DRAFT POs." },
                    ],
                },
                {
                    title: "PDF Generation",
                    items: [
                        { title: "Generate PO PDF", description: "Produce a formatted purchase order PDF with business header, logo, supplier details, itemized table, and grand total. Shareable via share sheet or AirPrint." },
                    ],
                },
            ],
        },
        {
            id: "stocktake",
            number: 6,
            title: "Stocktake",
            screen: "StocktakeScreen.tsx",
            icon: "cube-outline",
            color: Colors.green,
            tagline: "Conduct physical stock counts with QR/barcode scan support",
            groups: [
                {
                    title: "Session Management",
                    items: [
                        { title: "Session List", description: "View all past and current stocktake sessions with status (OPEN, COUNTING, COMPLETED) and summary metrics." },
                        { title: "Create New Session", description: "Start a new stocktake session with a name and optional notes." },
                        { title: "Edit / Delete Session", description: "Update session name/notes or remove incomplete sessions after confirmation via swipe actions." },
                    ],
                },
                {
                    title: "Counting Interface",
                    items: [
                        { title: "Product Search", description: "Search for products by name or barcode within the session." },
                        { title: "QR / Barcode Scanner", description: "Tap the scan button to use the device camera and scan product barcodes directly — no manual entry required." },
                        { title: "Count Entry", description: "Enter the physical count for each scanned or searched product." },
                        { title: "Variance Indicator", description: "For each product, shows system quantity (expected), counted quantity (physical), and variance (positive = surplus, negative = shortage)." },
                        { title: "Auto-save & Batch Counting", description: "Counts are automatically saved per item as entered. Count multiple items in a single session without losing previous entries." },
                    ],
                },
                {
                    title: "Reconciliation",
                    items: [
                        { title: "Complete Session", description: "Finalize the stocktake and commit the counted quantities to the inventory." },
                        { title: "Variance Summary", description: "On completion, a summary shows total items counted and total variance (positive/negative)." },
                        { title: "Stock Adjustment", description: "Completing a session updates actual stock quantities in the desktop database, replacing system quantities with physical counts." },
                    ],
                },
            ],
        },
        {
            id: "barcodes",
            number: 7,
            title: "Barcode & Label Printing",
            screen: "BarcodesScreen.tsx",
            icon: "barcode-outline",
            color: Colors.blue,
            tagline: "Print barcode labels individually or in batches",
            groups: [
                {
                    title: "Product Discovery",
                    items: [
                        { title: "Product Search", description: "Search the product catalogue by name or scan a barcode to find products instantly." },
                        { title: "Barcode Scanner", description: "Use the device camera as a barcode scanner. A scanned product is automatically added to the print queue." },
                    ],
                },
                {
                    title: "Print Queue",
                    items: [
                        { title: "Add to Queue", description: "Add any product to a print queue with a default of 1 copy." },
                        { title: "Adjust / Remove Copies", description: "Increase or decrease the number of copies per product using +/– controls. Delete individual items from the queue." },
                        { title: "Queue Summary", description: "View the full list of queued items with product name, price, and copy count." },
                    ],
                },
                {
                    title: "Label Configuration",
                    items: [
                        {
                            title: "Label Settings",
                            description: "Configure label output with the following options:",
                            table: [
                                { col1: "Label type", col2: "thermal (ESC/POS) or a4 (multi-column sheet)" },
                                { col1: "Label width / height", col2: "Custom mm value" },
                                { col1: "Columns / Rows (A4)", col2: "Number of columns/rows per page" },
                                { col1: "Gap", col2: "Inter-label spacing in mm" },
                                { col1: "Show Price", col2: "Toggle on/off" },
                                { col1: "Show Product Name", col2: "Toggle on/off" },
                                { col1: "Show Barcode", col2: "Toggle on/off" },
                            ],
                            tableHeaders: ["Setting", "Options"],
                        },
                    ],
                },
                {
                    title: "Print Modes",
                    items: [
                        { title: "Thermal Print", description: "Generates ESC/POS-compatible HTML for thermal label printers. Each label is rendered at exact physical dimensions." },
                        { title: "A4 PDF Sheet", description: "Generates a paginated A4 PDF with labels arranged in a configurable grid (columns × rows). PDF is printed or shared via the native share sheet." },
                        { title: "Preview", description: "Preview the label layout before printing." },
                    ],
                },
            ],
        },
        {
            id: "price",
            number: 8,
            title: "Price Management",
            screen: "PriceUpdateScreen.tsx",
            icon: "pricetag-outline",
            color: Colors.accent,
            tagline: "Update selling and cost prices individually or in bulk",
            groups: [
                {
                    title: "Product List",
                    items: [
                        { title: "Full Catalogue View", description: "Displays all products with current selling price and cost price." },
                        { title: "Search & Filter", description: "Filter products by name or barcode for quick lookup." },
                        { title: "Inline Price Editing", description: "Tap any product row to edit its sell price or cost price inline." },
                    ],
                },
                {
                    title: "Bulk Price Updates",
                    items: [
                        { title: "Multi-select", description: "Select multiple products using checkboxes; select all with a single tap." },
                        {
                            title: "Bulk Operation Modes",
                            description: "Apply changes to selected products using one of the three modes:",
                            table: [
                                { col1: "Percentage Increase", col2: "Increase selected products' price by X%" },
                                { col1: "Percentage Decrease", col2: "Decrease selected products' price by X%" },
                                { col1: "Flat Set", col2: "Set selected products to a fixed price" },
                            ],
                            tableHeaders: ["Mode", "Description"],
                        },
                        { title: "Field Selection", description: "Apply the bulk operation to either sell_price or cost_price." },
                        { title: "Preview & Confirm", description: "Calculated new prices are shown on each row before committing. Bulk update is applied to all selected products in a single database write, synced to the desktop." },
                    ],
                },
            ],
        },
        {
            id: "promotions",
            number: 9,
            title: "Promotions & Coupons",
            screen: "PromotionsScreen.tsx",
            icon: "gift-outline",
            color: Colors.red,
            tagline: "Create and manage promotional offers, coupons, and loyalty rewards",
            groups: [
                {
                    title: "Promotions List",
                    items: [
                        { title: "Promotions Catalogue", description: "View all promotions with name, type badge, discount value, validity dates, and active/inactive toggle." },
                        { title: "Search & Filters", description: "Filter promotions by name/code, by Active/Inactive status, or by type: COUPON, AUTOMATED, LOYALTY." },
                    ],
                },
                {
                    title: "Promotion Types",
                    items: [
                        {
                            title: "Type Overview",
                            description: "Three types of promotions are supported:",
                            table: [
                                { col1: "COUPON", col2: "Customer enters a code at checkout. Validated against this record." },
                                { col1: "AUTOMATED", col2: "Applied automatically based on cart value thresholds." },
                                { col1: "LOYALTY", col2: "Applied based on customer loyalty tier or repeat purchase count." },
                            ],
                            tableHeaders: ["Type", "Description"],
                        },
                    ],
                },
                {
                    title: "Creating & Editing",
                    items: [
                        { title: "New Promotion Form", description: "Create with name, type, coupon code (optional), discount type (PERCENT or FIXED), discount value, minimum cart value, maximum discount cap, start/end date, and description." },
                        { title: "Edit Promotion", description: "Update any field via the same form." },
                        { title: "Activate / Deactivate", description: "Toggle promotions on/off without deleting them." },
                        { title: "Delete Promotion", description: "Remove a promotion after confirmation. Active promotions warn before deletion." },
                    ],
                },
            ],
        },
        {
            id: "marketing",
            number: 10,
            title: "Marketing & Catalogue",
            screen: "MarketingScreen.tsx",
            icon: "megaphone-outline",
            color: Colors.purple,
            tagline: "Access marketing insights and build shareable product catalogues",
            groups: [
                {
                    title: "Marketing Insights Dashboard",
                    items: [
                        {
                            title: "Real-time KPI Cards",
                            description: "KPI cards loaded from sales data:",
                            table: [
                                { col1: "Dormant Customers", col2: "Count of customers who haven't purchased in 30+ days" },
                                { col1: "Top Category", col2: "Best-performing product category by revenue" },
                                { col1: "Avg. Order Value", col2: "Average bill amount across all recent transactions" },
                                { col1: "Repeat Rate", col2: "Percentage of customers who have made more than one purchase" },
                            ],
                            tableHeaders: ["KPI", "Description"],
                        },
                    ],
                },
                {
                    title: "Mobile Catalogue Builder",
                    items: [
                        { title: "Product Selection", description: "Select products to include in a catalogue and arrange them into sections/categories." },
                        { title: "Preview & Share", description: "Preview the catalogue layout and share as a PDF or image link via WhatsApp, email, or any native share target." },
                    ],
                },
            ],
        },
        {
            id: "expense",
            number: 11,
            title: "Expense Entry",
            screen: "ExpenseEntryScreen.tsx",
            icon: "wallet-outline",
            color: Colors.accentDim,
            tagline: "Record business expenses with offline support",
            groups: [
                {
                    title: "Expense Form",
                    items: [
                        { title: "Ledger / Account Selection", description: "Pick the appropriate expense account from the chart of accounts (e.g., Rent, Utilities, Salaries, Misc.)." },
                        { title: "Amount & Date", description: "Enter the expense amount and select the expense date (defaults to today)." },
                        { title: "Notes / Description", description: "Add a free-text description for the expense." },
                        { title: "Payment Mode", description: "Select how the expense was paid (Cash / Bank / UPI)." },
                    ],
                },
                {
                    title: "Saving & Syncing",
                    items: [
                        { title: "Online Save", description: "If connected to the desktop PC, the expense voucher is written directly to the desktop database." },
                        { title: "Offline Save", description: "If disconnected, the expense is stored in the local SQLite offline action queue and automatically synced to the desktop when connectivity is restored." },
                    ],
                },
                {
                    title: "Expense List",
                    items: [
                        { title: "Recent Expenses View", description: "View the latest expenses entered on mobile." },
                        { title: "Filter by Account", description: "Filter the list to show expenses for a specific ledger account." },
                        { title: "Offline Indicator", description: "Expenses pending sync are clearly marked with a sync-pending badge." },
                    ],
                },
            ],
        },
        {
            id: "audit",
            number: 12,
            title: "Audit Logs",
            screen: "AuditLogsScreen.tsx",
            icon: "shield-checkmark-outline",
            color: Colors.blue,
            tagline: "Real-time security and activity audit trail",
            groups: [
                {
                    title: "Log Feed",
                    items: [
                        { title: "Live Audit Log", description: "Fetches the latest 500 audit entries from the desktop database, ordered by most recent first." },
                        { title: "Log Details", description: "Each entry shows action name (e.g., BILL_CREATED, PRODUCT_UPDATED, USER_LOGIN), user responsible, timestamp, and severity badge." },
                    ],
                },
                {
                    title: "Filtering",
                    items: [
                        { title: "Text Search", description: "Search across action name, user name, and details text simultaneously." },
                        {
                            title: "Severity Filter",
                            description: "Pill-based filters for each severity level:",
                            table: [
                                { col1: "INFO", col2: "Muted grey" },
                                { col1: "WARN", col2: "Amber / yellow" },
                                { col1: "ERROR", col2: "Red" },
                                { col1: "CRITICAL", col2: "Bright red" },
                            ],
                            tableHeaders: ["Level", "Color"],
                        },
                    ],
                },
                {
                    title: "Expandable Details",
                    items: [
                        { title: "Tap to Expand", description: "Tap any log row to reveal the full details text for that entry (e.g., JSON diff, error stack trace, reason for action)." },
                        { title: "Collapsed by Default", description: "Details are hidden to keep the list scannable." },
                    ],
                },
            ],
        },
        {
            id: "labels",
            number: 13,
            title: "Label Templates",
            screen: "LabelsScreen.tsx",
            icon: "layers-outline",
            color: Colors.green,
            tagline: "Pre-built label print templates for common label sizes",
            groups: [
                {
                    title: "Available Templates",
                    items: [
                        {
                            title: "Template Library",
                            description: "Four standard label templates are available:",
                            table: [
                                { col1: "Standard Barcode", col2: "50mm × 25mm" },
                                { col1: "Jewelry Tag", col2: "40mm × 10mm" },
                                { col1: "Shelf Edge Label", col2: "100mm × 38mm" },
                                { col1: "Shipping Label", col2: "100mm × 150mm" },
                            ],
                            tableHeaders: ["Template", "Dimensions"],
                        },
                    ],
                },
                {
                    title: "Template Actions",
                    items: [
                        { title: "Preview", description: "Renders a visual scaled preview of the label at physical proportions directly inside the app." },
                        { title: "Print Label", description: "Generates a PDF at exact physical dimensions (converted from mm to PDF points at 2.835 pts/mm) and opens the native share / print dialog." },
                        { title: "Custom Template (Planned)", description: "A 'Create New Template' placeholder is visible for a future feature to define custom label sizes." },
                    ],
                },
            ],
        },
        {
            id: "offline",
            number: 14,
            title: "Offline Sync",
            screen: "LocalDatabase.ts, OfflineSyncManager.ts",
            icon: "cloud-offline-outline",
            color: Colors.purple,
            tagline: "Robust offline-first data layer — operations are never lost",
            groups: [
                {
                    title: "Local SQLite Database",
                    items: [
                        { title: "Local Cache", description: "All critical app data (products, customers, pending actions) is cached in a local SQLite database using expo-sqlite. Mirrors key desktop tables for full offline reads." },
                    ],
                },
                {
                    title: "Offline Action Queue",
                    items: [
                        { title: "offline_actions Table", description: "When offline, write operations are stored in a queue with entity_type (e.g., expense, attendance), action (CREATE, UPDATE, DELETE), JSON payload, timestamp, and synced flag." },
                        { title: "Per-feature Queuing", description: "The following screens write to the offline queue when offline: Expense Entry, Staff Attendance, Task Manager, Promotions, and Audit Log entries." },
                    ],
                },
                {
                    title: "Sync Manager",
                    items: [
                        { title: "OfflineSyncManager", description: "A singleton service that monitors network connectivity, replays unsynced actions against the desktop server on connection restore, and marks successfully synced actions." },
                        { title: "Retry Logic", description: "Failed actions are retried on subsequent sync cycles with exponential backoff." },
                        { title: "Firebase Firestore Fallback", description: "If the desktop PC is unreachable but Firebase is configured, pending actions are pushed to Firestore first, then pulled by the desktop's FirestoreSyncService when it comes online." },
                    ],
                },
            ],
        },
        {
            id: "firebase",
            number: 15,
            title: "Firebase Cloud Sync",
            screen: "FirestoreSyncService.ts",
            icon: "cloud-outline",
            color: Colors.accent,
            tagline: "Cloud synchronization via Firebase Firestore as an intermediary",
            groups: [
                {
                    title: "Mobile → Firestore",
                    items: [
                        { title: "Manual Sync Trigger", description: "Users can trigger a Firestore push from the Settings screen." },
                        { title: "Automatic Fallback", description: "When the local PC bridge is unreachable, the SyncService automatically routes pending changes to Firestore." },
                        { title: "Data Pushed", description: "Bills/invoices, expenses, attendance, task updates, and the offline action queue are all pushed to Firestore." },
                    ],
                },
                {
                    title: "Firestore → Desktop",
                    items: [
                        { title: "Desktop Listener", description: "The FirestoreDesktopService runs on the desktop PC and listens for new documents in Firestore." },
                        { title: "Pull & Write", description: "When new mobile-originated data appears in Firestore, the desktop service reads it, writes it to the local SQLite database, and marks the Firestore document as processed." },
                    ],
                },
                {
                    title: "Cloud Sync Status",
                    items: [
                        { title: "Sync Status Indicator", description: "Shows whether cloud sync is Connected, Syncing, or Error." },
                        { title: "Last Synced Timestamp", description: "Displays the time of the last successful cloud sync." },
                        { title: "Manual Sync Button", description: "Trigger an immediate Firestore push without waiting for the automatic cycle." },
                    ],
                },
            ],
        },
        {
            id: "connect",
            number: 16,
            title: "Connect / Mobile Bridge",
            screen: "ConnectScreen.tsx, pcClient.ts",
            icon: "wifi-outline",
            color: Colors.green,
            tagline: "Communication bridge linking mobile app to the desktop server",
            groups: [
                {
                    title: "Connection Setup",
                    items: [
                        { title: "IP Address Entry", description: "Enter the desktop PC's local IP address to establish a connection." },
                        { title: "Port Configuration", description: "Configurable server port (default: 5174)." },
                        { title: "Connection Test", description: "Test button that pings the desktop server and shows success / failure feedback." },
                        { title: "Persistent Config", description: "Connection settings are saved locally and auto-reconnected on app launch." },
                    ],
                },
                {
                    title: "PC Client (pcClient)",
                    items: [
                        { title: "pcDbQuery", description: "Execute arbitrary SQL queries against the desktop's SQLite database over HTTP. Used by all screens that display desktop data." },
                        { title: "pcDbRun", description: "Execute write operations (INSERT / UPDATE / DELETE) on the desktop database from mobile." },
                        { title: "Auto-retry", description: "Requests are retried on transient failures with exponential backoff." },
                        { title: "Error Surfacing", description: "Network errors are surfaced clearly in the UI with a retry prompt." },
                    ],
                },
            ],
        },
        {
            id: "login",
            number: 17,
            title: "Login & Authentication",
            screen: "LoginScreen.tsx",
            icon: "lock-closed-outline",
            color: Colors.red,
            tagline: "Secure staff login using PIN and biometrics",
            groups: [
                {
                    title: "PIN-Based Login",
                    items: [
                        { title: "Staff PIN Entry", description: "Staff members enter their 4–6 digit PIN to log in." },
                        { title: "Role-aware Session", description: "After login, the app activates the role of the logged-in staff (CASHIER, MANAGER, ADMIN), which controls access to sensitive screens." },
                        { title: "Credential Validation", description: "PIN is validated against the desktop database (hashed comparison) via the PC bridge client." },
                    ],
                },
                {
                    title: "Biometric Login",
                    items: [
                        { title: "Fingerprint / Face ID", description: "On supported devices, staff can authenticate using device biometrics instead of entering the PIN, using expo-local-authentication." },
                        { title: "Fallback to PIN", description: "If biometric authentication fails or is not available, the PIN input is always available as a fallback." },
                    ],
                },
                {
                    title: "Session Management",
                    items: [
                        { title: "Persistent Session", description: "The authenticated session persists across app restarts until explicitly signed out." },
                        { title: "Sign Out", description: "Available from the Settings screen. Clears the session token and returns to the Login screen." },
                        { title: "Auto-lock (Planned)", description: "Configurable inactivity timeout that locks the app and requires re-authentication." },
                    ],
                },
            ],
        },
    ];

    function FeatureTable({ rows, headers }: { rows: TableRow[]; headers: [string, string] }) {
        return (
            <View style={tableStyles.table}>
                <View style={[tableStyles.row, tableStyles.headerRow]}>
                    <Text style={[tableStyles.cell, tableStyles.headerCell, { flex: 1 }]}>{headers[0]}</Text>
                    <Text style={[tableStyles.cell, tableStyles.headerCell, { flex: 2 }]}>{headers[1]}</Text>
                </View>
                {rows.map((row, i) => (
                    <View key={i} style={[tableStyles.row, i % 2 === 1 && tableStyles.rowAlt]}>
                        <Text style={[tableStyles.cell, tableStyles.col1, { flex: 1 }]}>{row.col1}</Text>
                        <Text style={[tableStyles.cell, tableStyles.col2, { flex: 2 }]}>{row.col2}</Text>
                    </View>
                ))}
            </View>
        );
    }

    const tableStyles = StyleSheet.create({
        table: {
            marginTop: 8,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: Colors.border,
            overflow: "hidden",
        },
        row: {
            flexDirection: "row",
            borderBottomWidth: 1,
            borderBottomColor: Colors.border,
        },
        rowAlt: {
            backgroundColor: Colors.bgHighlight + "50",
        },
        headerRow: {
            backgroundColor: Colors.bgHighlight,
        },
        cell: {
            paddingHorizontal: 10,
            paddingVertical: 8,
        },
        headerCell: {
            fontFamily: "DMSans_600SemiBold",
            fontSize: 11,
            color: Colors.textSecondary,
            textTransform: "uppercase",
            letterSpacing: 0.5,
        },
        col1: {
            fontFamily: "DMSans_600SemiBold",
            fontSize: 12,
            color: Colors.textPrimary,
        },
        col2: {
            fontFamily: "DMSans_400Regular",
            fontSize: 12,
            color: Colors.textSecondary,
        },
    });

    function FeatureItemCard({ item }: { item: FeatureItem }) {
        return (
            <View style={styles.featureItem}>
                <View style={styles.featureItemDot} />
                <View style={styles.featureItemContent}>
                    <Text style={styles.featureItemTitle}>{item.title}</Text>
                    <Text style={styles.featureItemDesc}>{item.description}</Text>
                    {item.table && item.tableHeaders && (
                        <FeatureTable rows={item.table} headers={item.tableHeaders} />
                    )}
                </View>
            </View>
        );
    }

    function FeatureGroupCard({ group, color }: { group: FeatureGroup; color: string }) {
        return (
            <View style={styles.featureGroup}>
                <View style={[styles.groupHeader, { borderLeftColor: color }]}>
                    <Text style={styles.groupTitle}>{group.title}</Text>
                </View>
                <View style={styles.groupItems}>
                    {group.items.map((item, i) => (
                        <FeatureItemCard key={i} item={item} />
                    ))}
                </View>
            </View>
        );
    }

    function FeatureCard({ feature }: { feature: FeatureSection }) {
        const [expanded, setExpanded] = useState(false);

        const toggle = () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setExpanded(prev => !prev);
        };

        return (
            <View style={styles.card}>
                <Pressable onPress={toggle} style={({ pressed }) => [styles.cardHeader, { opacity: pressed ? 0.8 : 1 }]}>
                    <View style={[styles.cardIconWrap, { backgroundColor: feature.color + "20" }]}>
                        <Ionicons name={feature.icon as any} size={20} color={feature.color} />
                    </View>
                    <View style={styles.cardHeaderText}>
                        <View style={styles.cardTitleRow}>
                            <View style={[styles.numberBadge, { backgroundColor: feature.color + "20" }]}>
                                <Text style={[styles.numberBadgeText, { color: feature.color }]}>{feature.number}</Text>
                            </View>
                            <Text style={styles.cardTitle}>{feature.title}</Text>
                        </View>
                        <Text style={styles.cardTagline}>{feature.tagline}</Text>
                    </View>
                    <Ionicons
                        name={expanded ? "chevron-up" : "chevron-down"}
                        size={16}
                        color={Colors.textMuted}
                    />
                </Pressable>

                {expanded && (
                    <View style={styles.cardBody}>
                        <View style={styles.screenBadge}>
                            <Ionicons name="code-slash-outline" size={12} color={Colors.textMuted} />
                            <Text style={styles.screenText}>{feature.screen}</Text>
                        </View>
                        {feature.groups.map((group, i) => (
                            <FeatureGroupCard key={i} group={group} color={feature.color} />
                        ))}
                    </View>
                )}
            </View>
        );
    }


    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;

    const [search, setSearch] = useState("");

    const filtered = FEATURES.filter(f =>
        search === "" ||
        f.title.toLowerCase().includes(search.toLowerCase()) ||
        f.tagline.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Features</Text>
                    <View style={styles.headerBadge}>
                        <Text style={styles.headerBadgeText}>17</Text>
                    </View>
                </View>
                <View style={{ width: 40 }} />
            </View>

            {/* Subtitle */}
            <Text style={styles.subtitle}>PantherPOS Mobile — Detailed Feature Documentation</Text>

            {/* Search */}
            <View style={styles.searchRow}>
                <Ionicons name="search" size={16} color={Colors.textMuted} />
                <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search features..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.searchInput}
                />
                {search !== "" && (
                    <Pressable onPress={() => setSearch("")}>
                        <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
                    </Pressable>
                )}
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            >
                {/* Quick Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statChip}>
                        <Ionicons name="apps-outline" size={14} color={Colors.accent} />
                        <Text style={styles.statText}>17 Modules</Text>
                    </View>
                    <View style={styles.statChip}>
                        <Ionicons name="cloud-offline-outline" size={14} color={Colors.blue} />
                        <Text style={styles.statText}>Offline-first</Text>
                    </View>
                    <View style={styles.statChip}>
                        <Ionicons name="cloud-outline" size={14} color={Colors.green} />
                        <Text style={styles.statText}>Cloud Sync</Text>
                    </View>
                </View>

                {filtered.length === 0 ? (
                    <View style={styles.empty}>
                        <Ionicons name="search-outline" size={52} color={Colors.textMuted} />
                        <Text style={styles.emptyText}>No features found</Text>
                    </View>
                ) : (
                    filtered.map(feature => (
                        <FeatureCard key={feature.id} feature={feature} />
                    ))
                )}

                <Text style={styles.footer}>
                    Tap any feature to expand detailed documentation · PantherPOS Mobile v1.0.0
                </Text>
            </ScrollView>
        </View>
    );
}

const createStyles = (Colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },

    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingBottom: 6,
    },
    headerCenter: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    headerTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 20,
        color: Colors.textPrimary,
    },
    headerBadge: {
        backgroundColor: Colors.accentSoft,
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderWidth: 1,
        borderColor: Colors.accent + "40",
    },
    headerBadgeText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 12,
        color: Colors.accent,
    },

    subtitle: {
        fontFamily: "DMSans_400Regular",
        fontSize: 13,
        color: Colors.textMuted,
        paddingHorizontal: 20,
        marginBottom: 14,
    },

    searchRow: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 20,
        marginBottom: 14,
        backgroundColor: Colors.bgCard,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 8,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    searchInput: {
        flex: 1,
        fontFamily: "DMSans_400Regular",
        fontSize: 14,
        color: Colors.textPrimary,
    },

    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 60,
        gap: 10,
    },

    statsRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 4,
    },
    statChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: Colors.bgCard,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    statText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 12,
        color: Colors.textSecondary,
    },

    empty: {
        alignItems: "center",
        paddingTop: 80,
        gap: 12,
    },
    emptyText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 15,
        color: Colors.textMuted,
    },

    footer: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textMuted,
        textAlign: "center",
        marginTop: 20,
    },

    // Feature Card
    card: {
        backgroundColor: Colors.bgCard,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        overflow: "hidden",
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 12,
    },
    cardIconWrap: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    cardHeaderText: {
        flex: 1,
        gap: 3,
    },
    cardTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
    },
    numberBadge: {
        width: 20,
        height: 20,
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center",
    },
    numberBadgeText: {
        fontFamily: "DMSans_700Bold",
        fontSize: 11,
    },
    cardTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 15,
        color: Colors.textPrimary,
    },
    cardTagline: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textMuted,
    },
    cardBody: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 14,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingTop: 14,
    },
    screenBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: Colors.bgHighlight,
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    screenText: {
        fontFamily: "DMSans_400Regular",
        fontSize: 11,
        color: Colors.textMuted,
        fontVariant: ["tabular-nums"],
    },

    // Feature Group
    featureGroup: {
        gap: 8,
    },
    groupHeader: {
        borderLeftWidth: 3,
        paddingLeft: 10,
    },
    groupTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textSecondary,
    },
    groupItems: {
        gap: 10,
    },

    // Feature Item
    featureItem: {
        flexDirection: "row",
        gap: 10,
    },
    featureItemDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.borderLight,
        marginTop: 6,
        flexShrink: 0,
    },
    featureItemContent: {
        flex: 1,
        gap: 3,
    },
    featureItemTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textPrimary,
    },
    featureItemDesc: {
        fontFamily: "DMSans_400Regular",
        fontSize: 12,
        color: Colors.textSecondary,
        lineHeight: 17,
    },
});

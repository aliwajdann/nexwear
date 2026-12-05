// lib/storeInfo.ts
// Edit these once and every policy page updates.
// Anything marked REPLACE is a placeholder, so fill in your real details.

export const STORE = {
    name: "Zellm",
    website: "velanoshop.store", // REPLACE if the domain changed with the new name
    email: "support@zellm.pk", // REPLACE
    phone: "+92 300 0000000", // REPLACE
    whatsapp: "+92 300 0000000", // REPLACE
    address: "REPLACE: your business address, City, Pakistan",
    supportHours: "Monday to Saturday, 10am to 7pm (PKT)",
    jurisdictionCity: "REPLACE: your city", // courts that handle disputes
};

export const SHIPPING = {
    processingTime: "1 to 2 business days",
    flatFee: 250, // PKR, charged on orders under the free shipping amount
    freeShippingOver: 5000, // PKR
    deliveryTimes: [
        ["Karachi, Lahore, Islamabad, Rawalpindi", "2 to 4 business days"],
        ["Other major cities", "3 to 5 business days"],
        ["Smaller towns and remote areas", "5 to 8 business days"],
    ] as string[][],
};

export const RETURNS = {
    returnWindowDays: 7, // days after delivery to request a return or exchange
    reportWindowHours: 48, // time to report damaged, defective or wrong items
    replyTime: "1 to 2 business days",
    inspectionTime: "2 to 3 business days",
    refundTime: "5 to 7 business days",
};

export const PRIVACY = {
    requestReplyTime: "14 days", // how fast you commit to answering data requests
};

export const formatPKR = (amount: number): string =>
    `Rs. ${amount.toLocaleString("en-PK")}`;

export const LAST_UPDATED = "4 December 2026";
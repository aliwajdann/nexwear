import { COD_DELIVERY_PKR } from "./delivery";

export const STORE = {
    name: "Zellm",
    website: "www.zellm.shop",
    email: "zellm.shop.official@gmail.com",
    phone: "0301-5854413",
    whatsapp: "0301-5854413",
    address: "Rawalpindi, Punjab, Pakistan",
    supportHours: "9 AM to 10 PM PKT",
};

export const SHIPPING = {
    processingTime: "1 to 2 business days",
    flatFee: COD_DELIVERY_PKR,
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

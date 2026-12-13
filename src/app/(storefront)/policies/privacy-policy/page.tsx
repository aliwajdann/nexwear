// app/policies/privacy-policy/page.tsx
import type { Metadata } from "next";
import PolicyPage, { type PolicySection } from "@/components/PolicyPage";
import { STORE, PRIVACY, LAST_UPDATED } from "@/lib/storeInfo";

export const metadata: Metadata = {
    title: `Privacy Policy | ${STORE.name}`,
    description: `What personal information ${STORE.name} collects, how we use and protect it, and the choices you have.`,
};

const sections: PolicySection[] = [
    {
        id: "overview",
        heading: "Who we are",
        blocks: [
            `This policy explains what personal information ${STORE.name} collects when you visit ${STORE.website} or place an order, how we use it, and the choices you have. By using our website or placing an order, you agree to this policy.`,
            `${STORE.name} is the business responsible for your information. You can reach us at ${STORE.email}.`,
        ],
    },
    {
        id: "information-we-collect",
        heading: "Information we collect",
        blocks: [
            {
                list: [
                    "Details you give us: your name, phone number, email address, delivery address, the items you order, and any messages you send to our support team.",
                    "Refund details: if we refund you by bank transfer or mobile wallet, we ask for the account title and number.",
                    "Marketing sign-ups: your email address if you join our email list, for example to get a welcome discount.",
                    "Information collected automatically: your device and browser type, IP address, the pages you view and how you arrived at our site. We collect this using cookies and similar tools.",
                ],
            },
            "We do not store your full card details. If you pay by card or online wallet, the payment is handled by our payment provider. For cash on delivery orders, we do not collect any payment details.",
            {
                note: "Because of what we sell, we treat your order details as private. We only share them with the people who need them to deliver your order.",
            },
        ],
    },
    {
        id: "how-we-use",
        heading: "How we use your information",
        blocks: [
            {
                list: [
                    "To process, confirm and deliver your orders, including calling or messaging you about them.",
                    "To handle payments, returns, exchanges and refunds.",
                    "To answer your questions and give support.",
                    "To send you offers and news, only if you have signed up to receive them.",
                    "To understand how our website is used and make it better.",
                    "To prevent fraud, fake orders and misuse of our website.",
                    "To meet our legal and accounting obligations.",
                ],
            },
        ],
    },
    {
        id: "who-we-share-with",
        heading: "Who we share it with",
        blocks: [
            "We never sell your personal information. We share only what is needed with the following:",
            {
                table: {
                    head: ["Who", "What they receive", "Why"],
                    rows: [
                        [
                            "Courier companies",
                            "Name, phone, address and order value",
                            "To deliver your parcel and collect cash on delivery",
                        ],
                        [
                            "Payment providers and banks",
                            "Payment and refund account details",
                            "To take payments and send refunds",
                        ],
                        [
                            "Website and hosting providers",
                            "Order and device information",
                            "To run our online store",
                        ],
                        [
                            "Analytics and advertising tools",
                            "Browsing activity and cookie data",
                            "To understand traffic and show relevant ads",
                        ],
                        [
                            "Authorities",
                            "Information we are legally required to give",
                            "To follow the law or a valid legal request",
                        ],
                    ],
                },
            },
            "These companies may only use your information to provide their service to us.",
        ],
    },
    {
        id: "cookies",
        heading: "Cookies",
        blocks: [
            "Cookies are small files saved on your device. We use them to keep items in your cart, remember your preferences, measure visits and show relevant ads.",
            "You can block or delete cookies in your browser settings. Some parts of our website, such as the cart and checkout, may not work properly without them.",
        ],
    },
    {
        id: "marketing",
        heading: "Marketing messages",
        blocks: [
            "We send offers and news only to people who have signed up. You can unsubscribe at any time using the link in our emails, or by replying STOP to a message.",
            "Messages about your order, such as confirmation calls and delivery updates, are not marketing, so you will still receive them.",
        ],
    },
    {
        id: "keeping-your-data",
        heading: "How long we keep it",
        blocks: [
            "We keep order records for as long as we need them for returns, accounting, tax and legal reasons. We keep your marketing details until you unsubscribe or ask us to delete them. When we no longer need your information, we delete it or make it anonymous.",
        ],
    },
    {
        id: "security",
        heading: "How we protect it",
        blocks: [
            "Our website uses a secure connection (HTTPS), and we limit who can see customer information. Our payment providers use secure systems to handle payments.",
            "No website or system is completely secure. If a breach affects your information, we will tell you where appropriate and take steps to limit the harm.",
        ],
    },
    {
        id: "your-choices",
        heading: "Your choices",
        blocks: [
            "You can ask us at any time to:",
            {
                list: [
                    "Show you the personal information we hold about you.",
                    "Correct information that is wrong or out of date.",
                    "Delete your information, unless we must keep it for legal or accounting reasons.",
                    "Stop sending you marketing messages.",
                ],
            },
            `Email ${STORE.email} and we will reply within ${PRIVACY.requestReplyTime}. We may ask you to confirm who you are first, to keep your information safe.`,
        ],
    },
    {
        id: "other-countries",
        heading: "Storing information outside Pakistan",
        blocks: [
            "Some of our service providers, such as hosting and analytics companies, may store information on servers outside Pakistan. We choose providers that protect information carefully.",
        ],
    },
    {
        id: "children",
        heading: "Children",
        blocks: [
            "Our website is meant for adults. We do not knowingly collect information from anyone under 18. If you think a child has given us their information, contact us and we will delete it.",
        ],
    },
    {
        id: "other-websites",
        heading: "Links to other websites",
        blocks: [
            "Our website may link to other sites, such as our social media pages. We are not responsible for how they handle your information, so please read their privacy policies.",
        ],
    },
    {
        id: "changes",
        heading: "Changes to this policy",
        blocks: [
            "We may update this policy from time to time. The date at the top of the page shows when it last changed. If we make a major change, we will let you know by email or a notice on our website.",
        ],
    },
    {
        id: "contact",
        heading: "Contact us",
        blocks: [
            "Questions about your privacy? We are happy to help.",
            {
                list: [
                    `Email: ${STORE.email}`,
                    `WhatsApp: ${STORE.whatsapp}`,
                    `Address: ${STORE.address}`,
                ],
            },
        ],
    },
];

export default function PrivacyPolicyPage() {
    return (
        <PolicyPage
            title="Privacy Policy"
            intro={`How ${STORE.name} collects, uses and protects your personal information.`}
            updated={LAST_UPDATED}
            sections={sections}
        />
    );
}

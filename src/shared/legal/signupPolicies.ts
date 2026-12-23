export const signupPolicies = {
  privacy: {
    title: "Whazzonline Privacy Policy",
    label: "Privacy Policy",
    blocks: [
      {
        kind: "heading",
        level: 1,
        text: "Whazzonline Privacy Policy",
      },
      {
        kind: "paragraph",
        text: "Oct 23, 2026",
      },
      {
        kind: "heading",
        level: 2,
        text: "1. Who we are and what this policy covers",
      },
      {
        kind: "paragraph",
        text: '1.1 This Privacy Policy explains how Blawdigital LTD (RC No. 8770354), trading as Whazzonline ("we", "us"), collects, uses, shares and protects personal data when you use the Whazzonline website, apps, POS tools, logistics and related services (the "Platform").',
      },
      {
        kind: "paragraph",
        text: "1.2 We are the data controller for personal data processed to run the Platform. Where a Vendor uses Whazzonline POS or business tools to manage its own customers, the Vendor is the controller of that customer data and we act as its data processor.",
      },
      {
        kind: "paragraph",
        text: '1.3 We process personal data in line with the Nigeria Data Protection Act 2023 ("NDPA"), the NDPC General Application and Implementation Directive 2025 ("GAID") and other applicable law.',
      },
      {
        kind: "paragraph",
        text: "1.4 Data Protection Officer: Abdullah Tijani, legal@blawdigital.com.",
      },
      {
        kind: "heading",
        level: 2,
        text: "2. Personal data we collect",
      },
      {
        kind: "table",
        rows: [
          ["Category", "Examples", "Source"],
          [
            "Identity and contact",
            "Name, phone, email, delivery and billing address, profile photo",
            "You",
          ],
          [
            "Verification (KYC/KYB)",
            "NIN or BVN-linked match result, ID document image, selfie for liveness check, CAC details, director information",
            "You and licensed verification partners",
          ],
          [
            "Transaction",
            "Orders, items, amounts, receipts, refunds, payout bank account (Vendors)",
            "You, Vendors, Payment Partners",
          ],
          [
            "Payment",
            "Masked card details, payment reference, status. We do not store full card numbers or PINs.",
            "Payment Partners",
          ],
          [
            "Delivery and location",
            "Delivery address, GPS location (when you allow it) for nearby marketplaces, artisans and rider tracking; proof-of-delivery photo or signature",
            "You, your device, riders",
          ],
          [
            "Communications",
            "Chats with Vendors, support tickets, call recordings (with notice), reviews",
            "You",
          ],
          [
            "Device and usage",
            "IP address, device ID, browser, app version, pages viewed, clicks, crash logs",
            "Your device, cookies (see Cookie Policy)",
          ],
          [
            "Fraud and security",
            "Risk scores, device fingerprint, login history, flagged-activity records",
            "Our systems and fraud-prevention partners",
          ],
          ["Marketing preferences", "Opt-ins, opt-outs, interests", "You"],
        ],
      },
      {
        kind: "paragraph",
        text: "We do not intentionally collect sensitive personal data (such as health, religion or biometric templates) except a liveness selfie used only for identity verification with your explicit consent.",
      },
      {
        kind: "heading",
        level: 2,
        text: "3. Why we use your data and our lawful basis",
      },
      {
        kind: "paragraph",
        text: "We process personal data only where the NDPA gives us a lawful basis:",
      },
      {
        kind: "table",
        rows: [
          ["Purpose", "Lawful basis"],
          [
            "Create and manage your account; process Orders, payments, refunds and payouts; arrange delivery",
            "Performance of a contract",
          ],
          [
            "Verify identity, prevent fraud, scams and money laundering; keep the Platform secure",
            "Legal obligation and legitimate interests",
          ],
          [
            "Show nearby marketplaces, Vendors and artisans using your location",
            "Consent (you can switch location off at any time)",
          ],
          ["Liveness/biometric check during verification", "Explicit consent"],
          [
            "Customer support, dispute resolution, quality and safety records",
            "Performance of a contract and legitimate interests",
          ],
          [
            "Improve, test and analyse the Platform; price-control and visibility tools",
            "Legitimate interests (using aggregated or de-identified data where possible)",
          ],
          [
            "Marketing messages by email, SMS, WhatsApp or push",
            "Consent — you can withdraw at any time via the unsubscribe link or settings",
          ],
          [
            "Tax, accounting, regulatory reporting, responding to lawful requests",
            "Legal obligation",
          ],
        ],
      },
      {
        kind: "paragraph",
        text: "Where we rely on legitimate interests, we have balanced them against your rights and you may object (section 6).",
      },
      {
        kind: "heading",
        level: 2,
        text: "4. Who we share data with",
      },
      {
        kind: "paragraph",
        text: "We do not sell personal data. We share only what each recipient needs:",
      },
      {
        kind: "listItem",
        text: "Vendors and Artisans: your name, phone and delivery details to fulfil your Order. Vendors may use these only for that Order and its after-sales support, not for unrelated marketing.",
      },
      {
        kind: "listItem",
        text: "Logistics partners and riders: name, phone, address and Order details for delivery.",
      },
      {
        kind: "listItem",
        text: "Payment Partners: licensed payment processors, banks and switches, to process payments, refunds and payouts.",
      },
      {
        kind: "listItem",
        text: "Verification and fraud-prevention partners: to confirm identity and detect fraud.",
      },
      {
        kind: "listItem",
        text: "Service providers: cloud hosting, messaging (SMS, email, WhatsApp), analytics and customer support tools, and underwritten data processing agreements.",
      },
      {
        kind: "listItem",
        text: "Regulators, courts and law enforcement: where required by law or to protect the rights, property or safety of Users or the public.",
      },
      {
        kind: "listItem",
        text: "Corporate transactions: a buyer or successor of all or part of our business, under equivalent protections.",
      },
      {
        kind: "paragraph",
        text: "Cross-border transfers: Some providers store or process data outside Nigeria. We transfer data only where the NDPA permits, for example, where the destination has adequate protection, under contractual safeguards, or with your consent, and we keep a record of each transfer basis.",
      },
      {
        kind: "heading",
        level: 2,
        text: "5. Retention and security",
      },
      {
        kind: "paragraph",
        text: "5.1 We keep personal data only as long as the purpose requires:",
      },
      {
        kind: "table",
        rows: [
          ["Data", "Retention"],
          ["Account data", "Life of the account, then 2 years after closure"],
          [
            "Transaction, invoice and payout records",
            "6 years after the transaction, for tax and accounting",
          ],
          [
            "Verification (KYC/KYB) records",
            "5 years after the relationship ends, or as required by law",
          ],
          [
            "Liveness selfie",
            "Deleted within 30 days after verification; only the match result is kept",
          ],
          ["Support chats and call recordings", "2 years"],
          [
            "Marketing preferences",
            "Until you withdraw consent, plus a suppression record",
          ],
          ["Cookie and analytics data", "As set out in the Cookie Policy"],
        ],
      },
      {
        kind: "paragraph",
        text: "At the end of the period we delete or irreversibly anonymise the data, unless a legal hold applies.",
      },
      {
        kind: "paragraph",
        text: "5.2 Security: We use encryption in transit and at rest, role-based access, multi-factor authentication for staff, logging and regular security testing. No system is perfectly secure; please protect your password and one-time codes.",
      },
      {
        kind: "paragraph",
        text: "5.3 Breaches: If a personal data breach is likely to risk your rights and freedoms, we will notify the NDPC within 72 hours of becoming aware of it and inform affected Users without undue delay, with steps you can take to protect yourself.",
      },
      {
        kind: "heading",
        level: 2,
        text: "6. Your rights",
      },
      {
        kind: "paragraph",
        text: "6.1 Under the NDPA you have the right to:",
      },
      {
        kind: "listItem",
        text: "be informed about how your data is used;",
      },
      {
        kind: "listItem",
        text: "access a copy of your personal data;",
      },
      {
        kind: "listItem",
        text: "correct inaccurate or incomplete data;",
      },
      {
        kind: "listItem",
        text: "have data deleted where there is no longer a lawful reason to keep it;",
      },
      {
        kind: "listItem",
        text: "restrict or object to processing, including direct marketing (always honoured);",
      },
      {
        kind: "listItem",
        text: "receive your data in a portable, machine-readable format;",
      },
      {
        kind: "listItem",
        text: "withdraw consent at any time, without affecting earlier lawful processing;",
      },
      {
        kind: "listItem",
        text: "not be subject to a decision based solely on automated processing that significantly affects you.",
      },
      {
        kind: "paragraph",
        text: "6.2 Automated decisions: Our fraud checks may automatically hold an Order or restrict an account. You can ask for a human to review the decision, give your side and get an explanation by writing to legal@blawdigital.com.",
      },
      {
        kind: "paragraph",
        text: "6.3 How to exercise your rights: Email legal@blawdigital.com. We may need to verify your identity. We will respond within 30 days, free of charge, unless a request is manifestly unfounded or excessive.",
      },
      {
        kind: "paragraph",
        text: "6.4 Children: The Platform is not for anyone under 18. We do not knowingly collect children's data; if we learn we have, we will delete it.",
      },
      {
        kind: "paragraph",
        text: "6.5 Complaints: If you are unhappy with how we handle your data, contact our DPO first. You may also complain to the Nigeria Data Protection Commission (ndpc.gov.ng).",
      },
      {
        kind: "heading",
        level: 2,
        text: "7. Changes and contact",
      },
      {
        kind: "paragraph",
        text: "We will post updates here and notify you of material changes by email or in-app before they take effect.",
      },
      {
        kind: "paragraph",
        text: "Contact: Lekki Lagos state",
      },
      {
        kind: "paragraph",
        text: "legal@blawdigital.com;  +2349161031080",
      },
      {
        kind: "paragraph",
        text: "Last updated: 24th October 2026",
      },
    ],
  },
  terms: {
    title: "Whazzonline Terms of Service",
    label: "Terms of Use",
    blocks: [
      {
        kind: "heading",
        level: 1,
        text: "Whazzonline Terms of Service",
      },
      {
        kind: "paragraph",
        text: "Oct 23, 2026",
      },
      {
        kind: "heading",
        level: 2,
        text: "1. Introduction and acceptance",
      },
      {
        kind: "paragraph",
        text: '1.1 These Terms of Service ("Terms") govern your access to and use of Whazzonline, including the website at Whazzonline.com, the Whazzonline mobile applications, point-of-sale (POS) tools, logistics services and every related service (together, the "Platform").',
      },
      {
        kind: "paragraph",
        text: '1.2 Whazzonline is a brand division of Blawdigital LTD, a company incorporated in Nigeria with RC No. 8770354 and registered office at Lekki Lagos state, hereinafter referred to as "Blawdigital", "Whazzonline", "we", "us" or "our".',
      },
      {
        kind: "paragraph",
        text: '1.3 By creating an account, ticking the acceptance box, placing an order, listing a product or otherwise using the Platform, you agree to be bound by these Terms and by the policies incorporated into them: the Privacy Policy, Cookie Policy, Refunds, Returns and Cancellations Policy, Delivery, Shipping and Fulfilment Policy and, for sellers, the Vendor Terms and Conditions (together, the "Policies"). If you do not agree, do not use the Platform.',
      },
      {
        kind: "paragraph",
        text: '1.4 Eligibility: You must be at least 18 years old and legally able to enter into a binding contract under Nigerian law. If you use the Platform for a business, you confirm that you are authorised to bind that business, and "you" include it.',
      },
      {
        kind: "paragraph",
        text: "1.5 Changes: We may amend these Terms to reflect changes in law, our services or our operations. We will give notice of material changes by email, in-app notice or on the Platform, except where a change is required sooner by law or to address fraud or security. Continued use after the effective date is acceptance. Changes do not affect orders already placed.",
      },
      {
        kind: "heading",
        level: 2,
        text: "2. Definitions",
      },
      {
        kind: "table",
        rows: [
          ["Term", "Meaning"],
          [
            "Buyer",
            "Any person who browses, orders or pays for a Product or Service on the Platform.",
          ],
          [
            "Vendor",
            "A business or individual approved to list and sell Products or Services on the Platform, including Artisans.",
          ],
          [
            "Artisan",
            "A Vendor offering skilled or trade services (e.g. tailoring, plumbing, repairs) through location-based artisan access.",
          ],
          ["Product", "Physical or digital goods listed by a Vendor."],
          [
            "Service",
            "Any service listed by a Vendor, or provided by Whazzonline (logistics, POS, visibility, content and business tools).",
          ],
          [
            "Order",
            "A Buyer's confirmed request to buy a Product or Service, accepted under clause 5.",
          ],
          [
            "Whazzonline Logistics",
            "Delivery, warehousing and fulfilment services provided by us or our logistics partners.",
          ],
          [
            "Payment Partner",
            "A licensed payment service provider, bank or switch that processes payments on the Platform.",
          ],
          ["User", "Any Buyer, Vendor or visitor."],
          [
            "User Content",
            "Text, images, video, reviews, listings and other material a User uploads.",
          ],
        ],
      },
      {
        kind: "heading",
        level: 2,
        text: "3. What Whazzonline is — and is not",
      },
      {
        kind: "paragraph",
        text: "3.1 Whazzonline is an e-commerce ecosystem. It provides location-based marketplaces, artisan access, logistics and supply-chain management, POS systems, visibility and content tools, and fraud-reduction features that connect Buyers and Vendors.",
      },
      {
        kind: "paragraph",
        text: '3.2 Marketplace role: Unless a listing is expressly marked "Sold by Whazzonline", the contract of sale for a Product or Service is between the Buyer and the Vendor. Whazzonline is not the seller, does not own Vendor stock, and acts as an intermediary that hosts listings, facilitates payment, and, where selected, arranges delivery.',
      },
      {
        kind: "paragraph",
        text: "3.3 Our own services: Where we provide a service directly (for example, Whazzonline Logistics, POS, visibility packages or business tools), we are the provider of that service and these Terms, together with any service-specific terms shown at sign-up, apply between you and us.",
      },
      {
        kind: "paragraph",
        text: "3.4 No financial services: Whazzonline is not a bank, payment service provider or lender. Payments, POS settlement and any pay-later option are provided by licensed Payment Partners on their own terms, which you accept when you use them.",
      },
      {
        kind: "paragraph",
        text: "3.5 Availability: We aim to keep the Platform available but do not guarantee uninterrupted access. We may suspend features for maintenance, security or legal reasons, giving notice where reasonably possible.",
      },
      {
        kind: "heading",
        level: 2,
        text: "4. Accounts, verification and security",
      },
      {
        kind: "paragraph",
        text: "4.1 You must give accurate, current and complete information when you register and keep it updated.",
      },
      {
        kind: "paragraph",
        text: "4.2 Verification: To reduce fraud and scams, we may verify your identity, phone number, email, address, BVN/NIN-linked details (through licensed verification partners), CAC registration or bank account. Some features may stay locked until verification is complete. We do not store more identity data than the purpose needs (see the Privacy Policy).",
      },
      {
        kind: "paragraph",
        text: "4.3 You are responsible for keeping your login details and one-time passwords confidential and for all activity on your account. Tell us immediately at support@blawdigital.com if you suspect unauthorised access.",
      },
      {
        kind: "paragraph",
        text: "4.4 One person or business may not operate multiple accounts to evade limits, reviews or enforcement. Accounts are personal and may not be sold or transferred without our written consent.",
      },
      {
        kind: "paragraph",
        text: "4.5 You may close your account at any time from your settings or by contacting us, subject to completing open Orders and settling sums owed.",
      },
      {
        kind: "heading",
        level: 2,
        text: "5. Listings, prices, orders and payment",
      },
      {
        kind: "paragraph",
        text: "5.1 Listings: Vendors are responsible for the accuracy of their listings. We run checks under our fraud-reduction and price-control programme, but we do not guarantee every description, image or claim.",
      },
      {
        kind: "paragraph",
        text: "5.2 Prices: Prices are shown in Naira (₦) and include VAT where applicable. The total shown at checkout — item price, delivery fee and any service fee is the total you pay; no charge may be added after checkout that was not displayed before you confirmed. If a price is plainly wrong because of an error, the Vendor or we may cancel the Order and refund you in full.",
      },
      {
        kind: "paragraph",
        text: "5.3 Contract formation: Placing an Order is an offer to buy. A contract is formed when the Vendor (or we, for our own services) confirms the Order by email, SMS or in-app notice. Payment authorisation alone is not acceptance.",
      },
      {
        kind: "paragraph",
        text: "5.4 Payment: You may pay by card, bank transfer, USSD, wallet, POS or pay-on-delivery where offered. Payments are processed by Payment Partners; we do not store full card details.",
      },
      {
        kind: "paragraph",
        text: "5.5 Payment protection: For marketplace Orders paid online, funds are held by our Payment Partner and released to the Vendor only after delivery is confirmed, or after the inspection window in the Delivery Policy closes without a valid complaint. This is a purchase-protection mechanism, not a deposit or savings product.",
      },
      {
        kind: "paragraph",
        text: "5.6 Receipts: You will receive an electronic receipt for every completed payment. Keep it for returns and disputes.",
      },
      {
        kind: "paragraph",
        text: "5.7 Refunds and cancellations are governed by the Refunds, Returns and Cancellations Policy; delivery by the Delivery, Shipping and Fulfilment Policy.",
      },
      {
        kind: "heading",
        level: 2,
        text: "6. Acceptable use, fraud and content",
      },
      {
        kind: "paragraph",
        text: "6.1 You must not:",
      },
      {
        kind: "listItem",
        text: "list, buy or sell items or services that are illegal in Nigeria, counterfeit, stolen, unsafe or prohibited under the Vendor Terms;",
      },
      {
        kind: "listItem",
        text: "misrepresent your identity, a product's origin, condition or price, or post fake reviews;",
      },
      {
        kind: "listItem",
        text: "move a transaction off the Platform to avoid fees or payment protection, or ask a Buyer to pay into a personal account;",
      },
      {
        kind: "listItem",
        text: "engage in phishing, advance-fee fraud, account takeover, chargeback abuse or any offence under the Cybercrimes (Prohibition, Prevention, etc.) Act;",
      },
      {
        kind: "listItem",
        text: "scrape, reverse-engineer, overload or interfere with the Platform, or introduce malware;",
      },
      {
        kind: "listItem",
        text: "harass, threaten or discriminate against any User, rider or staff member.",
      },
      {
        kind: "paragraph",
        text: "6.2 Fraud and scam reduction: We may use automated and manual checks, including transaction monitoring, device signals and risk scoring, to detect fraud. Where a check flags an Order or account, we may delay, hold or cancel the Order, request further verification or restrict the account. You may ask for human review of any such decision by contacting support@blawdigital.com.",
      },
      {
        kind: "paragraph",
        text: '6.3 Reporting: Report suspicious listings, messages or Users through the in-app "Report" button. We may share information with law enforcement where required by law or to prevent fraud.',
      },
      {
        kind: "paragraph",
        text: "6.4 User Content: You keep ownership of your User Content. You grant us a non-exclusive, royalty-free, worldwide licence to host, display, adapt (e.g. resize or translate) and promote it on and in connection with the Platform for as long as it remains on the Platform and for a reasonable period after. You confirm you have the rights to everything you upload.",
      },
      {
        kind: "paragraph",
        text: "6.5 Reviews must reflect genuine experience. We may remove reviews that are fake, abusive, incentivised without disclosure or unrelated to the transaction, but we will not remove a review only because it is negative.",
      },
      {
        kind: "heading",
        level: 2,
        text: "7. Intellectual property",
      },
      {
        kind: "paragraph",
        text: "7.1 The Platform, the Whazzonline and Blawdigital names, logos, software, designs and content (other than User Content) belong to Blawdigital or its licensors. You receive a limited, revocable, non-transferable licence to use the Platform for its intended purpose only.",
      },
      {
        kind: "paragraph",
        text: "7.2 If you believe content on the Platform infringes your rights, send a notice to legal@blawdigital.com identifying the work, the infringing content and your contact details. We will review and act promptly, including removing listings and suspending repeat infringers.",
      },
      {
        kind: "heading",
        level: 2,
        text: "8. Liability",
      },
      {
        kind: "paragraph",
        text: "8.1 Your statutory rights are not affected. Nothing in these Terms excludes or limits any right you have under the Federal Competition and Consumer Protection Act 2018 or other law that cannot be excluded, or our liability for death or personal injury caused by negligence or for fraud.",
      },
      {
        kind: "paragraph",
        text: "8.2 Subject to clause 8.1, we are not liable for (a) the quality, safety, legality or description of Vendor Products or Services, which are the Vendor's responsibility; (b) indirect or consequential loss, loss of profit, data or goodwill; or (c) delay or failure caused by events beyond our reasonable control, including network outages, strikes, civil unrest, flooding, fuel scarcity or government action.",
      },
      {
        kind: "paragraph",
        text: "8.3 Subject to clause 8.1, our total liability to you arising from any Order is limited to the amount paid for that Order, and for any other claim to the fees you paid us in the 12 months before the claim.",
      },
      {
        kind: "paragraph",
        text: "8.4 Indemnity. You will indemnify us against losses, fines and reasonable legal costs arising from your breach of these Terms, your User Content or your violation of law or third-party rights.",
      },
      {
        kind: "heading",
        level: 2,
        text: "9. Suspension and termination",
      },
      {
        kind: "paragraph",
        text: "We may suspend or terminate your access, remove content or cancel Orders if you breach these Terms or the law, if we reasonably suspect fraud, or if required by a regulator or court. Except where urgent action is needed or notice would prejudice an investigation, we will tell you the reason and give you a chance to respond. Clauses 6.4, 7, 8, 10 and 11 survive termination.",
      },
      {
        kind: "heading",
        level: 2,
        text: "10. Complaints and disputes",
      },
      {
        kind: "paragraph",
        text: "10.1 Talk to us first: Raise any complaint at support@blawdigital.com, +2349161031080 or in-app. We will acknowledge within 2 business days and aim to resolve within 14 days.",
      },
      {
        kind: "paragraph",
        text: "10.2 Buyer–Vendor disputes: We offer a free in-platform resolution process. We may review evidence from both sides and decide how payment-protected funds are released; that decision is final as to those funds but does not stop either party from pursuing other legal remedies.",
      },
      {
        kind: "paragraph",
        text: "10.3 Escalation: If a dispute with us is not resolved within 30 days, either party may refer it to mediation at the Lagos Multi-Door Courthouse. Business Users agree that unresolved disputes will be finally settled by arbitration under the Arbitration and Mediation Act 2023, seated in Lagos, before a sole arbitrator, in English.",
      },
      {
        kind: "paragraph",
        text: "10.4 Consumers may at any time complain to the Federal Competition and Consumer Protection Commission (FCCPC), or about personal data to the Nigeria Data Protection Commission (NDPC), or bring a claim in a court of competent jurisdiction.",
      },
      {
        kind: "heading",
        level: 2,
        text: "11. General",
      },
      {
        kind: "paragraph",
        text: "11.1 Governing law: These Terms are governed by the laws of the Federal Republic of Nigeria.",
      },
      {
        kind: "paragraph",
        text: "11.2 Electronic communications: You agree to receive notices electronically. Electronic records and acceptance have the same effect as signed writing to the extent permitted by law.",
      },
      {
        kind: "paragraph",
        text: "11.3 If any provision is held invalid, the rest remains in force. Our failure to enforce a right is not a waiver. You may not assign these Terms without our consent; we may assign them to an affiliate or successor on notice.",
      },
      {
        kind: "paragraph",
        text: "11.4 These Terms and the Policies are the entire agreement between you and us about the Platform.",
      },
      {
        kind: "paragraph",
        text: "11.5 Contact: Hon Idowu Eletu, Lekki, Lagos State; support@blawdigital.com;",
      },
      {
        kind: "paragraph",
        text: "+2349161031080.",
      },
      {
        kind: "paragraph",
        text: "Last updated: 24th October 2026",
      },
    ],
  },
} as const;

export type SignupPolicyKey = keyof typeof signupPolicies;

import type { ActionType } from "../app/chatbot/types/chatbot";

// Centralized public contact configuration.
// Replace placeholder phone/WhatsApp values with verified Nexus Homes details before launch.
export const siteConfig = {
  companyName: "Nexus Homes",
  assistantName: "Nexus Assistant",
  phoneHref: "tel:+910000000000",
  whatsappNumber: "910000000000",
  whatsappDefaultMessage:
    "Hello Nexus Homes, I would like to know more about your properties.",
} as const;

export const getWhatsAppLink = (
  message: string = siteConfig.whatsappDefaultMessage,
): string =>
  `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const chatbotActionLinks: Partial<Record<ActionType, string>> = {
  "view-properties": "/properties",
  enquiry: "/contact#enquiry",
  "site-visit": "/contact#enquiry",
  whatsapp: getWhatsAppLink(),
  call: siteConfig.phoneHref,
};

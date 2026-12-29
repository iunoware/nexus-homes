// Replace placeholder contact details and links with verified Nexus Homes info before launch
export const contactSite = {
  name: "Nexus Homes",
  description:
    "Thoughtfully planned residential plots, villas and properties designed for lasting value.",
  address: "Office address, Tirunelveli, Tamil Nadu",
  phoneDisplay: "+91 00000 00000",
  phoneHref: "tel:+910000000000",
  email: "info@nexushomes.example",
  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
  },
} as const;

export const contactMapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  contactSite.address,
)}`;

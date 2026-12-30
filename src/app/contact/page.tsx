import type { Metadata } from "next";
import ContactHero from "./(components)/ContactHero";
import ContactInfo from "./(components)/ContactInfo";
import EnquiryForm from "./(components)/EnquiryForm";
// import ContactFooter from "./(components)/ContactFooter";
import { contactSite } from "./(components)/contact-config";

export const metadata: Metadata = {
  title: `Contact Us | ${contactSite.name}`,
  description: "Send a property enquiry or book a site visit with Nexus Homes.",
};

export default function ContactPage() {
  return (
    <>
      <main className="overflow-x-clip bg-background">
        <div className="-mt-22 max-md:-mt-18">
          <ContactHero />
        </div> 
        <ContactInfo />
        <EnquiryForm />
      </main>
      {/* <ContactFooter /> */}
    </>
  );
}

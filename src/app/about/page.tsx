import AboutHero from "./(components)/about-hero";
import WhoWeAre from "./(components)/who-we-are";
import FeaturedWork from "./(components)/FeaturedWork";
import OurProcess from "./(components)/ourprocess";

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <WhoWeAre />
      <FeaturedWork />
      <OurProcess />
    </main>
  );
}
// export default function ourProcess() {
//   return (
//     <section className="min-h-screen bg-background">
//       <h2>Our Process</h2>
//     </section>
//   );
// }

// export default function AboutPage() {
//   return (
//     <main>
//       <Section className="min-h-[50svh]">
//         <Container>
//           <h1 className="text-h1 font-medium tracking-[-0.035em] text-navy">
//             About Us
//           </h1>
//         </Container>
//       </Section>
//     </main>
//   );
// }

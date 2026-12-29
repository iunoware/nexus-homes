import AboutHero from "./(components)/about-hero";
import WhoWeAre from "./(components)/who-we-are";
import FeaturedWork from "./(components)/FeaturedWork";

export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <WhoWeAre />
      <FeaturedWork />
    </main>
  );
}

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

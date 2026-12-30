import { BrandIntroduction } from "./(components)/brand-introduction";
import { PropertyExploration } from "./(components)/property-exploration";
import { FeaturedDevelopment } from "./(components)/featured-development";
import { WhyNexusHomes } from "./(components)/why-nexus-homes";
import { CinematicHero } from "./(components)/cinematic-hero";

export default function Home() {
  return (
    <main>
      <div className="-mt-[88px] max-md:-mt-[72px]">
        <CinematicHero />
      </div>
      <BrandIntroduction />
      <PropertyExploration />
      <FeaturedDevelopment />
      <WhyNexusHomes />
    </main>
  );
}

import { BrandIntroduction } from "./(components)/brand-introduction";
import { PropertyExploration } from "./(components)/property-exploration";
import { FeaturedDevelopment } from "./(components)/featured-development";
import { WhyNexusHomes } from "./(components)/why-nexus-homes";
import { TemporaryHero } from "./(components)/temporary-hero";

export default function Home() {
  return (
    <main>
      <div className="-mt-[88px] max-md:-mt-[72px]"><TemporaryHero /></div>
      <BrandIntroduction />
      <PropertyExploration />
      <FeaturedDevelopment />
      <WhyNexusHomes />
    </main>
  );
}

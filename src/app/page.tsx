import { BrandIntroduction } from "./(components)/brand-introduction";
import { TemporaryHero } from "./(components)/temporary-hero";

export default function Home() {
  return (
    <main>
      <div className="-mt-[88px] max-md:-mt-[72px]"><TemporaryHero /></div>
      <BrandIntroduction />
    </main>
  );
}

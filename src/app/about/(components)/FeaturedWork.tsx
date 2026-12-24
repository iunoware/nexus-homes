import Image from "next/image";

const featuredWork = [
  {
    number: "01",
    title: "Land Plots",
    description:
      "Discover residential plots in promising locations, perfect for building your dream home or securing a future investment.",
    image: "/images/about-04.jpg",
    alt: "Open land plots in a developing Indian landscape",
    position: "center",
  },
  {
    number: "02",
    title: "Villas",
    description:
      "Explore elegant independent villas that combine spacious living, modern comforts and privacy.",
    image: "/images/about-01.jpg",
    alt: "Modern independent villa surrounded by greenery",
    position: "center",
  },
  {
    number: "03",
    title: "Apartments",
    description:
      "Find thoughtfully designed apartments offering comfortable living spaces for individuals and families.",
    image: "/images/about-03.jpg",
    alt: "Contemporary residential apartment building",
    position: "center",
  },
  {
    number: "04",
    title: "Farm Houses",
    description:
      "Experience peaceful countryside living with beautiful farm houses surrounded by nature and open spaces.",
    image: "/images/about-02.jpg",
    alt: "Contemporary home set among lush greenery",
    position: "center",
  },
  {
    number: "05",
    title: "Commercial Plots",
    description:
      "Explore strategically located commercial plots with opportunities for business development and expansion.",
    image: "/images/about-04.jpg",
    alt: "Expansive land suitable for future development",
    position: "center",
  },
  {
    number: "06",
    title: "Commercial Complexes",
    description:
      "Discover commercial spaces designed to accommodate retail, office and business requirements.",
    image: "/images/about-03.jpg",
    alt: "Modern multi-storey building with commercial potential",
    position: "center",
  },
  {
    number: "07",
    title: "Farm Lands",
    description:
      "Find agricultural land opportunities suitable for farming, cultivation and long-term land ownership.",
    image: "/images/about-06.jpg",
    alt: "Cultivated farm land with green fields",
    position: "center",
  },
];

export default function FeaturedWork() {
  return (
    <section
      aria-labelledby="featured-work-heading"
      className="overflow-clip bg-background px-[var(--spacing-gutter)] py-[var(--spacing-section)]"
    >
      <div className="mx-auto max-w-[var(--container-site)]">
        <h2
          id="featured-work-heading"
          className="text-center text-body font-body uppercase tracking-[0.16em] text-navy"
        >
          Featured Work
        </h2>

        <div className="mt-[clamp(3.5rem,8vw,7.5rem)]">
          {featuredWork.map((work, index) => (
            <div
              key={work.number}
              className="relative h-[78svh] min-h-[42rem] last:h-[100svh] last:min-h-[46rem] motion-reduce:h-auto motion-reduce:min-h-0"
              style={{ zIndex: index + 1 }}
            >
              <article className="sticky top-0 grid min-h-[78svh] grid-cols-[minmax(4.5rem,0.38fr)_minmax(0,1fr)] gap-x-[clamp(1.5rem,5vw,6rem)] bg-background py-8 shadow-[0_-1px_0_var(--color-border),0_-1.5rem_2.5rem_rgb(17_19_24_/_0.05)] motion-reduce:static motion-reduce:min-h-0 sm:py-10 lg:min-h-[84svh] lg:py-14">
                <p
                  aria-hidden="true"
                  className="font-heading text-[clamp(4.75rem,13vw,12rem)] font-normal leading-[0.72] tracking-[-0.09em] text-navy"
                >
                  {work.number}
                </p>

                <div className="min-w-0">
                  <h3 className="text-h3 font-normal tracking-[-0.05em] text-navy">
                    {work.title}
                  </h3>
                  <div className="relative mt-[clamp(1.5rem,3vw,2.75rem)] aspect-[16/10] overflow-hidden bg-border">
                    <Image
                      src={work.image}
                      alt={work.alt}
                      fill
                      sizes="(max-width: 640px) 72vw, (max-width: 1024px) 76vw, 68vw"
                      className="object-cover"
                      style={{ objectPosition: work.position }}
                    />
                  </div>
                  <p className="mt-5 max-w-[52ch] text-2xl leading-[1.8] text-muted sm:mt-6 ">
                    {work.description}
                  </p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

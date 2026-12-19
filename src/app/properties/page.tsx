import { Container } from "../../components/ui/container";
import { Section } from "../../components/ui/section";

export default function PropertiesPage() {
  return (
    <main>
      <Section className="min-h-[50svh]">
        <Container>
          <h1 className="text-h1 font-medium tracking-[-0.035em] text-navy">
            Properties
          </h1>
        </Container>
      </Section>
    </main>
  );
}

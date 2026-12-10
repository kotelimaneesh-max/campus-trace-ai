import { Navbar } from "@/components/Navbar";
import { LandingHero } from "@/components/LandingHero";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-50">
      <Navbar />
      <LandingHero />
    </div>
  );
}

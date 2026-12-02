import { Allocation } from "./components/Allocation";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Method } from "./components/Method";
import { Performance } from "./components/Performance";
import { Positions } from "./components/Positions";
import { PrefsProvider } from "./hooks/usePrefs";

export function App() {
  return (
    <PrefsProvider>
      <Header />
      <main id="top">
        <Hero />
        <Performance />
        <Allocation />
        <Positions />
        <Method />
      </main>
      <Footer />
    </PrefsProvider>
  );
}

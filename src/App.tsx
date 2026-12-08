import { Allocation } from "./components/Allocation";
import { Contents } from "./components/Contents";
import { Dock } from "./components/Dock";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { MenuBar } from "./components/MenuBar";
import { Method } from "./components/Method";
import { Performance } from "./components/Performance";
import { Receipt } from "./components/Receipt";
import { Trail } from "./components/Trail";
import { Village } from "./components/Village";
import { PrefsProvider } from "./hooks/usePrefs";

export function App() {
  return (
    <PrefsProvider>
      <MenuBar />
      <main id="top">
        <Hero />
        <Contents />
        <Performance />
        <Allocation />
        <Receipt />
        <Method />
        <Village />
        <Trail />
      </main>
      <Footer />
      <Dock />
    </PrefsProvider>
  );
}

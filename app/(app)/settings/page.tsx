import { theme } from "@/lib/lib";
import FeedbackSection from "./feedback-section";
import ThemeSetting from "./theme-setting";

const SettingsPage = () => (
  <section aria-labelledby="h" className="flex flex-col gap-3">
    <h1 id="h" className={theme.heading}>Settings</h1>
    <ThemeSetting />
    <FeedbackSection />
    <p className={`${theme.card} ${theme.muted}`}>
      Playback, volume defaults, and account connections will live here.
    </p>
  </section>
);

export default SettingsPage;

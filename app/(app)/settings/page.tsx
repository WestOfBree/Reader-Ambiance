import { theme } from "@/lib/lib";
import FeedbackSection from "@/Components/settings/feedback-section";
import ThemeSetting from "@/Components/settings/theme-setting";

const SettingsPage = () => (
  <section aria-labelledby="h" className="flex flex-col gap-3">
    <h1 id="h" className={theme.heading}>Settings</h1>
    <ThemeSetting />
    <FeedbackSection />
  </section>
);

export default SettingsPage;

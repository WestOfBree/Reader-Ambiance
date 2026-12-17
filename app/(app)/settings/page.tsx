import { theme } from "@/lib/lib";
import Image from "next/image";
import FeedbackSection from "@/Components/settings/feedback-section";
import ThemeSetting from "@/Components/settings/theme-setting";
const linkClass = "text-rose-600 hover:underline";

const SettingsPage = () => (
  <section aria-labelledby="h" className="flex flex-col gap-3">
    <h1 id="h" className={theme.heading}>Settings</h1>
    <ThemeSetting />
    <FeedbackSection />
     <div className="flex flex-row justify-end items-end gap-2">
        <p>
     Designed by{" "}
          <a
            href="https://www.bree-thomas.com"
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} inline-flex items-center`}
          >
            WestOfBree{" "}
            <Image
              src="/Jerry.PNG"
              alt={`WestOfBree logo`}
              width={30}
              height={30}
              className="ml-2 -scale-x-100"
            />
          </a>
        </p>
      </div>

  </section>
);

export default SettingsPage;

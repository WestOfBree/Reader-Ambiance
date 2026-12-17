"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { signOut } from "firebase/auth";
import { useState } from "react";
import { logout } from "@/lib/actions";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { clearGuestLibrary } from "@/lib/guest-library";
import { theme } from "@/lib/lib";

const LogoutButton = ({ guestId }: { guestId?: string }) => {
  const [error, setError] = useState("");
  const handleLogout = async () => {
    if (guestId) {
      try {
        clearGuestLibrary(window.sessionStorage, guestId);
      } catch (err) {
        console.error("Could not clear guest library:", err);
        setError("Couldn't clear guest data. Please close this tab to discard it.");
        return;
      }
      await logout();
      return;
    }
    if (isFirebaseConfigured) await signOut(getFirebaseAuth()).catch(() => undefined);
    await logout();
  };

  return (
    <div>
    <button
      type="button"
      onClick={handleLogout}
      className={`${theme.buttonGhost} inline-flex items-center gap-2`}
      aria-label="Log out"
    >
      <FontAwesomeIcon icon={faRightFromBracket} />
      Log out
    </button>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default LogoutButton;

"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { signOut } from "firebase/auth";
import { logout } from "@/lib/actions";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { theme } from "@/lib/lib";

const LogoutButton = () => {
  const handleLogout = async () => {
    if (isFirebaseConfigured) await signOut(getFirebaseAuth()).catch(() => undefined);
    await logout();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={`${theme.buttonGhost} inline-flex items-center gap-2`}
      aria-label="Log out"
    >
      <FontAwesomeIcon icon={faRightFromBracket} />
      Log out
    </button>
  );
};

export default LogoutButton;

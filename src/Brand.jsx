import { Link } from "react-router-dom";
import lightLogo from "./assets/myzonedeals-logo.svg";
import darkLogo from "./assets/myzonedeals-logo-dark.svg";

export default function Brand({ theme, onClick }) {
  return (
    <Link className="brand" to="/" onClick={onClick}>
      <picture>
        {theme === "system" && (
          <source media="(prefers-color-scheme: dark)" srcSet={darkLogo} />
        )}
        <img
          src={theme === "dark" ? darkLogo : lightLogo}
          alt="MyZoneDeals"
          width="2257"
          height="512"
        />
      </picture>
    </Link>
  );
}

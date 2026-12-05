import Link from "next/link";

// Subpages: the site header sits in the layout, so this is only a way back.
const Header = () => {
  return (
    <p className="pt-10 mb-10">
      <Link href="/" className="font-semibold text-navy hover:text-rust">
        ← Zur Startseite
      </Link>
    </p>
  );
};

export default Header;

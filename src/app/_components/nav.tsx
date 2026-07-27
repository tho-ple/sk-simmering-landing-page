"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const sectionIds = ["vereinsabend", "kontakt", "galerie", "ankündigungen"];

const sectionLabels: Record<string, string> = {
  vereinsabend: "Vereinsabend",
  kontakt: "Kontakt",
  galerie: "Galerie",
  ankündigungen: "Ankündigungen",
};

export function Nav() {
  const [visibleSections, setVisibleSections] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const existing = sectionIds.filter((id) => document.getElementById(id));
    setVisibleSections(existing);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const links = (
    <>
      {visibleSections.map((id) => (
        <li key={id}>
          <a
            href={`/#${id}`}
            onClick={closeMenu}
            className="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
          >
            {sectionLabels[id]}
          </a>
        </li>
      ))}
      <li>
        <Link
          href="/imprint"
          onClick={closeMenu}
          className="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
        >
          Impressum
        </Link>
      </li>
    </>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="container mx-auto px-5 pr-16 md:pr-20 flex items-center justify-between h-14">
        <Link href="/" className="text-lg font-bold text-gray-800 dark:text-gray-100 hover:text-gray-600 dark:hover:text-gray-300">
          1. Simmeringer Schachklub
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center space-x-6 text-sm font-medium text-gray-600 dark:text-gray-300">
          {links}
        </ul>

        {/* Hamburger button */}
        <button
          className="md:hidden flex flex-col justify-center items-center w-8 h-8 gap-1.5"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menü"
        >
          <span className={`block w-5 h-0.5 bg-gray-700 dark:bg-gray-300 transition-transform ${menuOpen ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`block w-5 h-0.5 bg-gray-700 dark:bg-gray-300 transition-opacity ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block w-5 h-0.5 bg-gray-700 dark:bg-gray-300 transition-transform ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <ul className="md:hidden absolute top-14 left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-md text-sm font-medium text-gray-600 dark:text-gray-300">
          {links}
        </ul>
      )}
    </nav>
  );
}

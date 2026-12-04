import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Gallery", path: "/gallery" },
  { name: "Events", path: "/events" },
  // { name: "Blog", path: "/blog" },
  { name: "Services", path: "/services" },
  { name: "Contact", path: "/contact" },
  { name: "FAQ", path: "/faq" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive ? "text-amber-600" : "text-gray-600 hover:text-amber-600"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold tracking-tight text-gray-900">
          Lens<span className="text-amber-600">Studio.</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} end={link.path === "/"} className={linkClass}>
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Booking Button */}
        <Link
          to="/booking"
          className="hidden rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 md:inline-block"
        >
          Book a Session
        </Link>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl text-gray-800 md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav className="flex flex-col gap-5 border-t border-gray-100 bg-white px-6 py-6 md:hidden">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
              onClick={() => setMenuOpen(false)}
            >
              {link.name}
            </NavLink>
          ))}

          <Link
            to="/booking"
            onClick={() => setMenuOpen(false)}
            className="rounded-full bg-amber-600 px-6 py-3 text-center font-semibold text-white"
          >
            Book a Session
          </Link>
        </nav>
      )}
    </header>
  );
}

export default Header;

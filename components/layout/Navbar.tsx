export default function Navbar() {
  return (
    <nav
      className="
    fixed top-6 left-1/2 -translate-x-1/2
    z-50
    w-[90%] max-w-7xl
    rounded-full
    bg-white/70
    backdrop-blur-xl
    border border-white/40
    shadow-2xl
  "
    >
      <div className="flex items-center justify-between px-8 py-4">
        {/* Logo */}
        <h1 className="text-2xl font-bold text-green-700">🌱 GreenRoots</h1>

        {/* Navigation */}
        <ul className="hidden md:flex items-center gap-8 text-gray-700 font-medium">
          <li className="cursor-pointer hover:text-green-600 transition">
            Home
          </li>
          <li className="cursor-pointer hover:text-green-600 transition">
            Features
          </li>
          <li className="cursor-pointer hover:text-green-600 transition">
            How It Works
          </li>
          <li className="cursor-pointer hover:text-green-600 transition">
            Contact
          </li>
        </ul>

        {/* Button */}
        <button className="rounded-full bg-green-600 px-5 py-2 text-white hover:bg-green-700 transition">
          Get Started
        </button>
      </div>
    </nav>
  );
}

import { Link } from 'react-router'
import logo from '../assets/logo.png'

const linkStyle =
  'inline-flex min-h-11 items-center font-medium transition-colors hover:text-sun'

export function Footer() {
  return (
    <footer className="border-t-4 border-sun bg-primary font-sans text-white">
      <div className="mx-auto max-w-6xl px-5 pt-14 pb-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          {/* Logo and short description */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <img src={logo} alt="NYSC logo" className="size-14 object-contain" />
              <p className="font-display leading-tight font-semibold">
                NYSC SAED
                <br />
                &amp; Safety Connect
              </p>
            </div>
            <p className="mt-5 leading-relaxed text-white/85">
              Skills, funding, camp check-in, housing and emergency help for corps members across
              Nigeria.
            </p>
          </div>

          {/* Links */}
          <nav aria-label="Footer">
            <ul className="flex flex-col md:items-end">
              <li>
                <a href="#home" className={linkStyle}>
                  Back to top
                </a>
              </li>
              <li>
                <a href="#about" className={linkStyle}>
                  About the platform
                </a>
              </li>
              <li>
                <Link to="/login" className={linkStyle}>
                  Log in
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-white/25 pt-6 text-sm text-white/85 md:flex-row">
          <p>© {new Date().getFullYear()} NYSC SAED &amp; Safety Connect</p>
          <p>Proposal prototype. Not yet an official NYSC service.</p>
        </div>
      </div>
    </footer>
  )
}
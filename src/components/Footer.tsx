import { Link } from 'react-router'
import logo from '../assets/logo.png'

const linkStyle =
  'inline-flex min-h-11 items-center font-medium underline-offset-4 hover:text-sun hover:underline'

export function Footer() {
  return (
    <footer className="border-t-4 border-sun bg-primary font-sans text-white">
      <div className="mx-auto max-w-6xl px-5 pt-12 pb-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <div className="flex items-center gap-4">
              <img src={logo} alt="NYSC logo" className="size-16 object-contain" />
              <p className="font-display text-lg leading-tight font-semibold">
                NYSC SAED
                <br />
                &amp; Safety Connect
              </p>
            </div>
            <p className="mt-5 leading-relaxed text-white/90">
              Skills training, camp check-in, safe housing and emergency help for corps members
              across Nigeria.
            </p>
          </div>

          <nav aria-label="Footer">
            <ul>
              <li>
                <a href="#about" className={linkStyle}>
                  About
                </a>
              </li>
              <li>
                <Link to="/login" className={linkStyle}>
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/register/trainer" className={linkStyle}>
                  Register as a trainer
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-9 flex flex-col justify-between gap-2 border-t border-white/30 pt-6 text-sm text-white/90 md:flex-row">
          <p>© {new Date().getFullYear()} NYSC SAED &amp; Safety Connect</p>
          <p>Proposal prototype. Not yet an official NYSC service.</p>
        </div>
      </div>
    </footer>
  )
}
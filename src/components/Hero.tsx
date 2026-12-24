import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LogIn } from 'lucide-react'
import { Link } from 'react-router'
import logo from '../assets/logo.png'
import photo1 from '../assets/one.jpg'
import photo2 from '../assets/two.webp'
import photo3 from '../assets/three.jpg'
import photo4 from '../assets/images.jpeg'

const PHOTOS = [photo1, photo2, photo3, photo4]
const SECONDS_PER_PHOTO = 6

const rise = {
  hidden: { opacity: 0, y: 28 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7 } },
}

export function Hero() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % PHOTOS.length),
      SECONDS_PER_PHOTO * 1000,
    )
    return () => clearTimeout(timer)
  }, [index])

  return (
   <section id="home" className="relative flex min-h-dvh flex-col overflow-hidden bg-primary font-sans text-white">
      {/* Background photos with a green overlay */}
      <div aria-hidden className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${PHOTOS[index]})` }}
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: 1, scale: 1.08 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.2 },
              scale: { duration: SECONDS_PER_PHOTO + 2, ease: 'linear' },
            }}
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-linear-to-r from-primary/90 via-primary/55 to-primary/30 md:to-transparent" />
      </div>

      {/* Logo */}
      <header className="relative mx-auto flex w-full max-w-6xl items-center gap-3 px-5 py-5">
        <img src={logo} alt="NYSC logo" className="size-14 object-contain" />
        <p className="font-display leading-tight font-semibold">
          NYSC SAED
          <br />
          &amp; Safety Connect
        </p>
      </header>

      {/* Headline and login */}
      <motion.div
        initial="hidden"
        animate="shown"
        transition={{ staggerChildren: 0.18 }}
        className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-start justify-center px-5 pb-16"
      >
        <h1 className="font-display text-6xl leading-[1.05] font-bold tracking-tight md:text-8xl">
          <motion.span variants={rise} className="block">
            Learn.
          </motion.span>
          <motion.span variants={rise} className="block">
            Earn.
          </motion.span>
          <motion.span variants={rise} className="block text-sun">
            Stay safe.
          </motion.span>
        </h1>

        <motion.p variants={rise} className="mt-5 max-w-lg text-lg leading-relaxed">
          One platform for corps members to build a skill, get funded, check in at camp, find
          housing and call for help, in all 36 states and the FCT.
        </motion.p>

        <motion.div variants={rise} className="mt-8">
          <Link
            to="/login"
            className="inline-flex min-h-13 items-center gap-2.5 rounded-lg bg-sun px-8 text-lg font-semibold text-ink shadow-lg transition-colors hover:bg-white hover:text-primary"
          >
            <LogIn size={20} aria-hidden /> Log in
          </Link>
        </motion.div>
      </motion.div>
    </section>
  )
}
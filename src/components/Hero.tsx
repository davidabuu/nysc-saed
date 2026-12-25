import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'
import { LogIn } from 'lucide-react'
import { Link } from 'react-router'
import logo from '../assets/logo.png'
import photo1 from '../assets/one.jpg'
import photo2 from '../assets/two.webp'
import photo3 from '../assets/three.jpg'
import photo4 from '../assets/images.jpeg'

const PHOTOS = [photo1, photo2, photo3, photo4]
const SECONDS_PER_PHOTO = 6

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
}

export function Hero() {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduceMotion) return
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % PHOTOS.length),
      SECONDS_PER_PHOTO * 1000,
    )
    return () => clearTimeout(timer)
  }, [index, reduceMotion])

  return (
    <section
      id="home"
      className="relative flex min-h-dvh flex-col overflow-hidden bg-primary font-sans text-white"
    >
      {/* Photos with one green overlay, so the text stays readable */}
      <div aria-hidden className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${PHOTOS[index]})` }}
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: 1, scale: 1.06 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.2 },
              scale: { duration: SECONDS_PER_PHOTO + 2, ease: 'linear' },
            }}
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-linear-to-r from-primary via-primary/75 to-primary/50 md:via-primary/60 md:to-transparent" />
      </div>

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <div className="flex items-center gap-4">
          <img src={logo} alt="NYSC logo" className="size-16 object-contain" />
          <p className="font-display text-lg leading-tight font-semibold">
            NYSC SAED
            <br />
            &amp; Safety Connect
          </p>
        </div>
        <a
          href="#about"
          className="inline-flex min-h-11 items-center font-semibold underline-offset-8 hover:text-sun hover:underline"
        >
          About
        </a>
      </header>

      <motion.div
        initial="hidden"
        animate="shown"
        transition={{ staggerChildren: 0.15 }}
        className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-start justify-center px-5 pb-12"
      >
        <h1 className="font-display text-[clamp(3.5rem,min(11vw,17vh),7.5rem)] leading-none font-bold tracking-tight">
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

        <motion.p variants={rise} className="mt-6 max-w-lg text-lg leading-relaxed md:text-xl">
          Learn a skill from an approved trainer, check in at camp, find a safe place to stay and
          call for help when you need it.
        </motion.p>

        <motion.div variants={rise} className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            to="/login"
            className="inline-flex min-h-14 items-center gap-3 rounded-lg bg-sun px-9 text-lg font-semibold text-ink transition-colors hover:bg-white focus-visible:ring-3 focus-visible:ring-white focus-visible:outline-none"
          >
            <LogIn size={20} aria-hidden /> Log in
          </Link>
          <Link
            to="/register/trainer"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-8 hover:text-sun"
          >
            Register as a trainer
          </Link>
        </motion.div>
      </motion.div>
    </section>
  )
}
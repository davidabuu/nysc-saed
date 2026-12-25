import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import image1 from '../assets/1.png'
import image2 from '../assets/2.png'
import image3 from '../assets/3.png'
import image4 from '../assets/4.png'
import image5 from '../assets/5.png'

const MODULES = [
  {
    title: 'SAED skills and empowerment',
    text: 'Choose a skill before camp, learn from accredited trainers and earn a certificate anyone can verify. Then grow with the wallet, grants, loans and marketplace.',
    image: image1,
  },
  {
    title: 'Camp entry and exit',
    text: 'Scan in at the gate and scan out when leaving. NYSC sees who is in every camp in real time, with a digital nominal roll.',
    image: image2,
  },
  {
    title: 'Emergency response',
    text: 'One SOS button sends a verified alert with GPS location to the security agencies.',
    image: image3,
  },
  {
    title: 'Partner dashboard',
    text: 'Sponsors fund verified corps members and follow where the money goes.',
    image: image4,
  },
  {
    title: 'Verified housing',
    text: 'Find a place to stay, listed only by verified agents and organisations.',
    image: image5,
  },
]

export function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-100 font-sans text-ink"
    >
      {/* Subtle decorative blobs */}
      <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-sun/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-5 py-20 lg:py-28">
        {/* What the platform is about */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="grid gap-6 lg:grid-cols-2 lg:gap-16"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/5 px-3 py-1 text-xs font-semibold tracking-widest text-primary/80 uppercase ring-1 ring-primary/10">
              What we do
            </span>
            <h2 className="mt-4 font-display text-3xl leading-tight font-semibold tracking-tight text-primary md:text-5xl md:leading-[1.15]">
              Skills and safety for the whole service year
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-ink/70 lg:pt-12">
            The platform brings SAED enrolment, training, certification and funding together with
            camp monitoring and emergency response. Corps members, trainers, NYSC staff and
            partners share one login, and each person sees the modules meant for them.
          </p>
        </motion.div>

        {/* Modules: two large on top, three below */}
        <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {MODULES.map((module, index) => (
            <motion.li
              key={module.title}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: index < 2 ? index * 0.12 : (index - 2) * 0.12 }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border border-ink/5 bg-white shadow-sm shadow-ink/5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/10 ${
                index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
              } ${index === 4 ? 'md:col-span-2' : ''}`}
            >
              {/* Image with hover zoom + gradient overlay */}
              <div className="relative aspect-8/5 overflow-hidden bg-primary/10">
                <img
                  src={module.image}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-linear-to-t from-primary/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                {/* Corner arrow indicator */}
                <div className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-primary opacity-0 shadow-lg backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight size={16} aria-hidden />
                </div>
              </div>

              {/* Text body with sun accent bar */}
              <div className="relative flex-1 p-6">
                <div className="absolute inset-x-6 top-0 h-1 -translate-y-px rounded-b-full bg-linear-to-r from-sun to-amber-300" />
                <h3 className="font-display text-xl font-semibold tracking-tight">{module.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{module.text}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
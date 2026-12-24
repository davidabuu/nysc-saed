import { motion } from 'motion/react'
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
    <section id="about" className="bg-canvas font-sans text-ink">
      <div className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
        {/* What the platform is about */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="grid gap-6 lg:grid-cols-2 lg:gap-16"
        >
          <h2 className="font-display text-3xl leading-tight font-semibold tracking-tight text-primary md:text-5xl md:leading-[1.15]">
            Skills and safety for the whole service year
          </h2>
          <p className="text-lg leading-relaxed text-ink/75 lg:pt-2">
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
              className={`group flex flex-col overflow-hidden rounded-2xl border border-primary/15 bg-white ${
                index < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
              } ${index === 4 ? 'md:col-span-2' : ''}`}
            >
              <div className="aspect-8/5 overflow-hidden bg-primary/10">
                <img
                  src={module.image}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="border-t-4 border-sun p-6">
                <h3 className="font-display text-xl font-semibold">{module.title}</h3>
                <p className="mt-2 leading-relaxed text-ink/75">{module.text}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
"use client";

import { motion } from "framer-motion";

const testimonials = [
  {
    name: "Arjun Kapoor",
    role: "CS Student, IIT Bombay",
    initials: "AK",
    color: "from-indigo-500 to-violet-500",
    rating: 5,
    quote:
      "I was failing my morning study habits every single week. BehaviorOS showed me it was my sleep debt on Sundays — not willpower. Fixed that, and my streak went from 3 to 41 days.",
    badge: "41-day streak",
    featured: true,
  },
  {
    name: "Sneha Rao",
    role: "Frontend Engineer, Bangalore",
    initials: "SR",
    color: "from-violet-500 to-purple-500",
    rating: 5,
    quote:
      "The correlation engine is scary accurate. It figured out that my energy level on Tuesday directly predicts my Friday code output. Nothing else could have shown me that.",
    badge: "82% accuracy",
    featured: false,
  },
  {
    name: "Mihir Joshi",
    role: "Startup Founder",
    initials: "MJ",
    color: "from-purple-500 to-pink-500",
    rating: 5,
    quote:
      "Every Sunday I get an AI report that feels like a personal coach wrote it. It knows what I need to fix before I even realize there's a problem.",
    badge: "Weekly AI reports",
    featured: false,
  },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} className="w-3.5 h-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="px-4 sm:px-6 py-16 sm:py-28 border-t border-white/5 relative overflow-hidden">
      {/* Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)" }}
      />

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-400 uppercase tracking-widest font-medium mb-3"
          >
            Loved by builders
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight mb-4"
          >
            Trusted by{" "}
            <span className="text-shimmer">2,400+ students</span>
            {" "}& engineers
          </motion.h2>
          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 mt-6"
          >
            {[
              { value: "2,400+", label: "Active users" },
              { value: "4.9★", label: "Average rating" },
              { value: "68%", label: "Habit improvement" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-white/30 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Testimonial cards */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className={`relative group rounded-2xl p-6 border transition-all duration-300 card-shine overflow-hidden ${
                t.featured
                  ? "border-indigo-500/30 bg-indigo-500/5 md:scale-[1.02]"
                  : "border-white/8 bg-white/[0.02] hover:border-white/15"
              }`}
            >
              {/* Hover glow */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: "radial-gradient(circle at 50% 0%, rgba(99,102,241,0.08) 0%, transparent 60%)" }}
              />

              {/* Featured badge */}
              {t.featured && (
                <div className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-400">
                  Featured
                </div>
              )}

              {/* Quote mark */}
              <div className="text-4xl text-white/10 font-serif leading-none mb-3 select-none">&ldquo;</div>

              {/* Quote */}
              <p className="text-sm text-white/60 leading-relaxed mb-5 relative z-10">
                {t.quote}
              </p>

              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/8 text-[10px] font-medium text-white/40 mb-5">
                <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                {t.badge}
              </div>

              {/* Author */}
              <div className="flex items-center gap-3 relative z-10">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-xs font-bold flex-shrink-0`}>
                  {t.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white/80">{t.name}</div>
                  <div className="text-xs text-white/30">{t.role}</div>
                </div>
                <div className="ml-auto">
                  <Stars count={t.rating} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

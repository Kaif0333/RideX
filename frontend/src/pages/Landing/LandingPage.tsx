import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import AOS from 'aos';
import Lenis from 'lenis';
import { Car, CreditCard, MapPin, Shield, Star, Zap } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';

const FEATURES = [
  { icon: Zap, title: 'Instant matching', desc: 'Connect with nearby approved drivers in real time.' },
  { icon: MapPin, title: 'Live tracking', desc: 'Driver location streams to the rider map during active trips.' },
  { icon: CreditCard, title: 'Cashless payments', desc: 'Stripe PaymentIntent checkout appears when a ride completes.' },
  { icon: Shield, title: 'Verified drivers', desc: 'Admin approval gates driver availability.' },
  { icon: Star, title: 'Two-way ratings', desc: 'Riders and drivers can both rate completed rides.' },
  { icon: Car, title: 'Four cab types', desc: 'Economy, Comfort, XL, and Premium pricing are supported.' },
];

export default function LandingPage() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1 });
    const raf = (time: number) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    AOS.init({ duration: 700, once: true });
    gsap.fromTo('.hero-title span', { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.65, ease: 'power3.out' });
    return () => lenis.destroy();
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Navbar />
      <main>
        <section className="mx-auto grid min-h-[calc(100vh-65px)] max-w-6xl content-center px-5 py-16">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm" style={{ background: 'var(--accent-orange-dim)', border: '1px solid var(--border-active)', color: 'var(--accent-orange)' }}>
              <span className="status-dot online" /> Real-time rides, payments, and maps
            </div>
            <h1 className="hero-title text-6xl font-black leading-none sm:text-8xl">
              <span className="block">RideX</span>
              <span className="block gradient-text">Go anywhere.</span>
            </h1>
            <p className="mt-6 max-w-xl text-xl" style={{ color: 'var(--text-secondary)' }}>Book, drive, track, pay, and manage a full ride sharing network from one production-minded platform.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="rounded-2xl px-6 py-4 text-center font-bold" style={{ background: 'var(--accent-orange)', color: 'white' }} to="/signup">Book a ride</Link>
              <Link className="rounded-2xl px-6 py-4 text-center font-bold" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }} to="/signup?role=DRIVER">Become a driver</Link>
            </div>
          </div>
        </section>
        <section className="px-5 py-20" style={{ background: 'var(--bg-secondary)' }}>
          <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.article key={feature.title} data-aos="fade-up" data-aos-delay={index * 70} whileHover={{ y: -4 }} className="rounded-2xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                  <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl" style={{ background: 'var(--accent-orange-dim)' }}><Icon size={22} style={{ color: 'var(--accent-orange)' }} /></div>
                  <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>{feature.desc}</p>
                </motion.article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

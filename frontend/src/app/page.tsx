"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import BookingForm from "@/components/BookingForm";
import TokenVisualizer from "@/components/TokenVisualizer";

export default function Home() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Three.js Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    mountRef.current.appendChild(renderer.domElement);

    // Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 800;
    
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);
    
    const colorSage = new THREE.Color("#2E7D5E");
    const colorGold = new THREE.Color("#C9A84C");

    for (let i = 0; i < particlesCount * 3; i+=3) {
      // positions
      posArray[i] = (Math.random() - 0.5) * 10;
      posArray[i+1] = (Math.random() - 0.5) * 10;
      posArray[i+2] = (Math.random() - 0.5) * 10;

      // colors (60% sage, 40% gold)
      const mixColor = Math.random() > 0.4 ? colorSage : colorGold;
      colorsArray[i] = mixColor.r;
      colorsArray[i+1] = mixColor.g;
      colorsArray[i+2] = mixColor.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.02,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    camera.position.z = 3;

    // Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth) - 0.5;
      mouseY = (event.clientY / window.innerHeight) - 0.5;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation Loop
    const animate = () => {
      requestAnimationFrame(animate);
      particlesMesh.rotation.y += 0.0003;
      particlesMesh.rotation.x += 0.0001;
      
      // parallax
      camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05;
      camera.position.y += (-mouseY * 0.5 - camera.position.y) * 0.05;
      
      renderer.render(scene, camera);
    };
    animate();

    // Resize handling
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      scene.clear();
    };
  }, []);

  return (
    <main className="min-h-screen bg-deep-navy">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-[72px] bg-deep-navy/85 backdrop-blur-md border-b border-white/5 z-50 px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-sage-green font-serif text-xl font-semibold">Sanjeevini</div>
        </div>
        <div className="hidden md:flex gap-8 text-sm tracking-wide">
          <a href="#" className="hover:text-sage-light transition-colors">Home</a>
          <a href="#" className="hover:text-sage-light transition-colors">About</a>
          <a href="#" className="hover:text-sage-light transition-colors">Services</a>
          <a href="#" className="hover:text-sage-light transition-colors">Appointments</a>
          <a href="#" className="hover:text-sage-light transition-colors">Contact</a>
        </div>
        <button className="btn-primary">Book Appointment</button>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden flex items-center">
        {/* Three.js Background */}
        <div ref={mountRef} className="absolute inset-0 z-0 pointer-events-none" />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 z-10 pointer-events-none" 
             style={{ background: 'radial-gradient(ellipse at 60% 50%, rgba(46,125,94,0.15) 0%, rgba(10,22,40,0.92) 60%, #0A1628 100%)' }} />

        {/* Content */}
        <div className="relative z-20 container mx-auto px-8 lg:px-24">
          <div className="max-w-[680px]">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="eyebrow mb-6">BAMS · Family Medicine · Ayurveda</div>
              <h1 className="font-serif font-bold text-[72px] leading-[1.05] text-cream mb-5">
                20 Years of Healing,<br/>One Family at a Time.
              </h1>
              <p className="text-[18px] text-text-muted font-light max-w-[480px] mb-10">
                Dr. Vijay Patil sees your family as a whole — not just symptoms. Book your slot in 30 seconds.
              </p>

              <div className="flex gap-4 mb-12">
                <button className="btn-primary flex items-center gap-2">Book Appointment &rarr;</button>
                <button className="btn-ghost">Call Clinic</button>
              </div>

              <div className="flex gap-8 text-[13px] text-cream/70">
                <div className="flex items-center gap-2">
                  <span className="text-sage-green">🕐</span> 10 AM – 9:30 PM
                </div>
                <div className="w-[1px] h-4 bg-white/10" />
                <div className="flex items-center gap-2">
                  <span className="text-sage-green">📍</span> Ramteerth Nagar, Belagavi
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-text-muted text-[11px] z-20">
          Scroll
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            &darr;
          </motion.div>
        </div>
      </section>

      {/* Stats Ribbon */}
      <section className="w-full bg-midnight border-y border-white/5 py-12">
        <div className="container mx-auto px-8 flex justify-around items-center text-center">
          {[
            { num: '20+', label: 'Years Served' },
            { num: '5000+', label: 'Families Treated' },
            { num: '2', label: 'Sessions/day' },
            { num: '~10 min', label: 'Avg. wait' }
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="font-mono text-[48px] text-gold font-semibold leading-none mb-2">{stat.num}</div>
              <div className="uppercase text-[13px] tracking-[0.08em] text-text-muted">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Smart Token System */}
      <section className="py-24 bg-midnight">
        <div className="container mx-auto px-8 lg:px-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Left: Booking Form */}
            <BookingForm onBookingSuccess={() => console.log('Booking successful!')} />

            {/* Right: Live Token Display */}
            <div className="glass-card p-8">
              <TokenVisualizer />
            </div>
          </div>
        </div>
      </section>
      {/* About the Doctor */}
      <section className="py-24 bg-deep-navy">
        <div className="container mx-auto px-8 lg:px-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Left: 3D Card / Photo */}
            <div className="relative mx-auto max-w-sm lg:max-w-none w-full">
              <div className="glass-card aspect-[4/5] relative overflow-hidden border-t-[3px] border-t-gold">
                {/* Placeholder for Photo */}
                <div className="absolute inset-0 bg-white/5 flex items-center justify-center text-text-muted">
                  [Doctor Professional Photo]
                </div>
                {/* Badge */}
                <div className="absolute top-4 right-4 bg-gold/10 text-gold text-[11px] font-medium px-3 py-1 rounded-full">
                  BAMS Certified
                </div>
                {/* Floating Chips */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 w-max">
                  <div className="bg-deep-navy/80 border border-sage-green/50 text-cream text-[12px] px-3 py-1.5 rounded-full backdrop-blur-md">20+ Years</div>
                  <div className="bg-deep-navy/80 border border-sage-green/50 text-cream text-[12px] px-3 py-1.5 rounded-full backdrop-blur-md">BAMS</div>
                  <div className="bg-deep-navy/80 border border-sage-green/50 text-cream text-[12px] px-3 py-1.5 rounded-full backdrop-blur-md">Ayurveda</div>
                </div>
              </div>
            </div>

            {/* Right: Info */}
            <div>
              <div className="eyebrow mb-4">ABOUT THE DOCTOR</div>
              <h2 className="font-serif font-semibold text-[42px] text-cream mb-6 leading-tight">
                Trusted by Belagavi families for two decades.
              </h2>
              <p className="text-text-muted text-[16px] font-light leading-[1.8] mb-8">
                Dr. Vijay Patil brings 20+ years of clinical practice across family medicine and Ayurvedic consultation. His approach is holistic — addressing root causes, not just symptoms — for patients of all ages.
              </p>
              
              <ul className="space-y-4 mb-10">
                {[
                  "BAMS — Bachelor of Ayurvedic Medicine & Surgery",
                  "Specialist in Family & Preventive Medicine",
                  "Ayurvedic Lifestyle & Chronic Disease Management",
                  "20+ Years Clinical Experience, Belagavi"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sage-green flex-shrink-0" />
                    <span className="text-[15px] text-cream">{item}</span>
                  </li>
                ))}
              </ul>
              <button className="text-sage-green font-medium text-[14px] hover:text-sage-light transition-colors flex items-center gap-2">
                Learn More About Dr. Patil &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-midnight border-t border-white/5">
        <div className="container mx-auto px-8 lg:px-24">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="eyebrow justify-center mb-4">WHAT WE TREAT</div>
            <h2 className="font-serif font-semibold text-[40px] text-cream">
              Comprehensive care for every stage of life.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "General Consultation", desc: "Same-day appointments for fever, infections, and acute care." },
              { title: "Family Medicine", desc: "Continuity of care for children, adults, and the elderly." },
              { title: "Ayurvedic Consultation", desc: "Traditional treatments tailored to your constitution and lifestyle." },
              { title: "Preventive Healthcare", desc: "Annual check-ups, screenings, and health risk assessments." },
              { title: "Lifestyle Guidance", desc: "Diet, sleep, and stress management rooted in clinical evidence." },
              { title: "Chronic Disease Care", desc: "Long-term management of diabetes, hypertension, and more." },
            ].map((service, i) => (
              <div key={i} className="glass-card p-6 group hover:border-sage-green/50 hover:shadow-[0_16px_40px_rgba(0,0,0,0.4),0_0_0_1px_rgba(46,125,94,0.3)] transition-all cursor-pointer">
                <div className="w-[44px] h-[44px] rounded-xl bg-sage-green/15 text-sage-green flex items-center justify-center mb-6">
                  {/* Icon placeholder */}
                  <span className="text-lg">✚</span>
                </div>
                <h3 className="font-semibold text-[16px] text-cream mb-2">{service.title}</h3>
                <p className="text-[13px] text-text-muted leading-[1.7] mb-6">{service.desc}</p>
                <div className="text-sage-green opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0 transform duration-300">
                  &rarr;
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location / Contact */}
      <section className="py-24 bg-deep-navy border-t border-white/5">
        <div className="container mx-auto px-8 lg:px-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            <div>
              <h2 className="font-serif font-semibold text-[40px] text-cream mb-8">
                Find us in Ramteerth Nagar
              </h2>
              <p className="text-cream/80 mb-8">Dr. Vijay Patil's Clinic, Ramteerth Nagar, Belagavi, Karnataka</p>
              
              <div className="glass-card p-6 mb-10 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                  <span className="text-text-muted text-sm uppercase tracking-wider">Morning</span>
                  <span className="text-cream font-mono">10:00 AM – 1:30 PM</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                  <span className="text-text-muted text-sm uppercase tracking-wider">Evening</span>
                  <span className="text-cream font-mono">6:00 PM – 9:30 PM</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-text-muted text-sm uppercase tracking-wider">Sundays</span>
                  <span className="text-sage-green font-semibold">Closed</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button className="btn-primary">Get Directions &rarr;</button>
                <button className="btn-ghost">Call +91 9964265885</button>
              </div>
            </div>

            <div className="h-[400px] lg:h-full min-h-[400px] glass-card overflow-hidden">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15350.252994462615!2d74.5218321!3d15.8778401!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bbf66fa64478145%3A0xc6fb0e0a53b516b0!2sRamteerth%20Nagar%2C%20Belagavi%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={false} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#060E1C] py-12 border-t border-white/5">
        <div className="container mx-auto px-8 lg:px-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            <div>
              <div className="text-sage-green font-serif text-xl font-semibold mb-4">Sanjeevini</div>
              <p className="text-text-muted text-sm max-w-xs">Healing rooted in tradition, delivered with modern care.</p>
            </div>
            <div>
              <h4 className="text-cream font-medium mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-text-muted">
                <li><a href="#" className="hover:text-sage-light transition-colors">Home</a></li>
                <li><a href="#" className="hover:text-sage-light transition-colors">About</a></li>
                <li><a href="#" className="hover:text-sage-light transition-colors">Services</a></li>
                <li><a href="#" className="hover:text-sage-light transition-colors">Book Appointment</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-cream font-medium mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-text-muted">
                <li>Ramteerth Nagar, Belagavi</li>
                <li>+91 9964265885</li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 text-[12px] text-text-muted">
            <div>© 2026 Sanjeevini Clinic · Dr. Vijay Patil, BAMS · Belagavi</div>
            <div className="mt-4 md:mt-0">Designed with ♥ for Belagavi</div>
          </div>
        </div>
      </footer>
    </main>
  );
}

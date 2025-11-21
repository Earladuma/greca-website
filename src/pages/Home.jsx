import React, { useEffect, useState, useRef } from "react";
//HOme page

export default function Home() {
  // Lightbox / Modal state
  const [lightbox, setLightbox] = useState({ open: false, src: "", type: "image", caption: "" });
  const [productModal, setProductModal] = useState({ open: false, title: "", content: "" });
  
  // Chatbot State
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  // Animated stats
  const [stats, setStats] = useState({ trained: 0, students: 0, recovered: 0 });
  const statsRef = useRef(false);

  // Particles (not in use yet)
  const particlesRef = useRef(null);
  const [particles, setParticles] = useState([]);

  // Mouse position for particle interaction
  const mouse = useRef({ x: 0, y: 0 });

  // === CORE EFFECTS ===

  // 1. Scroll-based effects (Stats animation trigger, Parallax, and Section Reveals)
  useEffect(() => {
    // Reveal animation logic
    const revealElements = document.querySelectorAll(".reveal");
    const checkReveals = () => {
      revealElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight - 100) {
          el.classList.add("visible");
        }
      });
    };

    const onScroll = () => {
      // Trigger stats animation when scrolled past 150px
      if (!statsRef.current && window.scrollY > 150) {
        statsRef.current = true;
        animateStats();
      }

      // Parallax hero video (Scale and Y-translation)
      const heroVideo = document.querySelector(".hero-media video");
      if (heroVideo) {
        const scrolled = window.scrollY;
        // Limits scale to max 1.06 and Y-translation to max 80px
        heroVideo.style.transform = `scale(${1 + Math.min(scrolled / 5000, 0.06)}) translateY(${Math.min(scrolled / 8, 80)}px)`;
      }

      checkReveals();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    
    // Initial checks
    checkReveals();
    setTimeout(() => {
      if (window.scrollY > 120 && !statsRef.current) {
        statsRef.current = true;
        animateStats();
      }
    }, 600);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // 2. FIX: Ensure Canvas dimensions match window size on resize
  useEffect(() => {
    const canvas = particlesRef.current;
    if (!canvas) return;

    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    setCanvasSize(); // Initial sizing on mount

    window.addEventListener("resize", setCanvasSize);
    return () => window.removeEventListener("resize", setCanvasSize);
  }, []);

  // 3. Stats Count-up Animation Logic
  function animateStats() {
    const targets = { trained: 75, students: 80, recovered: 100 };
    const duration = 1400;
    const start = performance.now();

    const step = (ts) => {
      const t = Math.min((ts - start) / duration, 1);
      const ease = (x) => 1 - Math.pow(1 - x, 3);
      setStats({
        trained: Math.floor(targets.trained * ease(t)),
        students: Math.floor(targets.students * ease(t)),
        recovered: Math.floor(targets.recovered * ease(t)),
      });
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 4. Gallery data loading (simulated static load)
  const [gallery, setGallery] = useState([]);
  useEffect(() => {
    const files = [
      { src: "/uploads/gallery/photo1.jpg", type: "image", caption: "GRECA Program 1" },
      { src: "/uploads/gallery/greca_program_2", type: "image", caption: "GRECA Program 2" },
      { src: "/uploads/gallery/video1.mp4", type: "video", caption: "Vocational Training" },
      { src: "/uploads/gallery/video2.mp4", type: "video", caption: "Community Event" },
    ];
    setGallery(files);
  }, []);

  // 5. Particles initialization
  useEffect(() => {
    const count = 45;
    const arr = [];
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        size: Math.random() * 4 + 1,
      });
    }
    setParticles(arr);
  }, []);

  // 6. Particle animation loop
  useEffect(() => {
    let animation;
    const animate = () => {
      const canvas = particlesRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const mx = mouse.current.x;
      const my = mouse.current.y;

      // Use a functional update to avoid stale state in requestAnimationFrame
      setParticles(prevParticles => prevParticles.map(p => {
        // Mouse repulsion
        let dx = mx - p.x;
        let dy = my - p.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          let angle = Math.atan2(dy, dx);
          p.vx -= Math.cos(angle) * 0.05;
          p.vy -= Math.sin(angle) * 0.05;
        }

        // Movement and boundary bounce
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        // draw
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(5,180,165,0.7)";
        ctx.fill();
        return p;
      }));
      
      animation = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animation);
  }, []); // Run once on mount to start the loop

  const handleMouseMove = (e) => {
    mouse.current.x = e.clientX;
    mouse.current.y = e.clientY;
  };

  // Lightbox / Modal helpers
  const openLightbox = (item) => setLightbox({ open: true, src: item.src, type: item.type, caption: item.caption });
  const closeLightbox = () => setLightbox({ open: false, src: "", type: "image", caption: "" });

  const openProductModal = (title, content) => setProductModal({ open: true, title, content });
  const closeProductModal = () => setProductModal({ open: false, title: "", content: "" });

  // Products / Initiatives Data
  const products = [
    { title: "Vocational Training", icon: "🛠️", content: "We empower youth and women with vocational skills like tailoring, carpentry, and computing to create sustainable livelihoods." },
    { title: "Education Support", icon: "📚", content: "Scholarships, mentorship, and life-skills programs to support vulnerable students." },
    { title: "Health & Rehabilitation", icon: "🩹", content: "Counselling, recovery programs, and psychosocial support for reintegration." },
    { title: "Environmental Action", icon: "🌳", content: "Tree planting, clean water, and waste management initiatives to promote sustainable communities." }
  ];

  return (
    <div className="greca-root" onMouseMove={handleMouseMove}>
      
      {/* ===== FIXED NAV/HEADER (Used instead of the old 'nav' element) ===== */}
      <nav className="fixed-nav">
        <div className="container fixed-nav-inner">
          <a href="#" className="brand">
            <img src="/uploads/logo.png" alt="GRECA logo" className="brand-logo" />
            <div className="brand-title">GRACE RESOURCES FOR
COMMUNITY ACTION (GRECA)</div>
          </a>
          <ul className="nav-links">
            <li><a href="#about-us">About Us</a></li> {/* Added new nav link */}
            <li><a href="#programs">Programs</a></li>
            <li><a href="#impact">Impact</a></li>
            <li><a href="#team">Team</a></li>
            <li><a href="#contact">Contact</a></li>
            <li><a className="pill-outline" href="/uploads/profile.pdf" target="_blank" rel="noreferrer">Profile</a></li>
            <li><a className="pill-primary" href="#donate">Donate</a></li>
          </ul>
        </div>
      </nav>

      {/* ===== HERO + Particles ===== */}
      <header className="hero">
        {/* Particles canvas is fixed to the viewport and placed behind content */}
        <canvas ref={particlesRef} className="particles-canvas" /> 
        <div className="hero-media" aria-hidden>
          <video src="/uploads/hero.mp4" className="hero-video" playsInline autoPlay muted loop preload="auto" />
          <div className="hero-gradient" />
        </div>

        {/* HERO CONTENT: Centered and interactive */}
        <div className="hero-inner container">
          <h1 className="headline reveal">Creating hope, opportunity & growth in every community</h1>
          <p className="lead reveal">GRECA empowers women, youth, and vulnerable households through tailored livelihoods, education, health, and environment programs that build resilience and lasting change.</p>
          <div className="hero-ctas reveal">
            <a className="cta primary" href="#get-involved">Get Involved</a>
            <a className="cta ghost" href="#donate">Donate Today</a>
          </div>
          <div className="hero-subtle reveal">
            <div className="metric">
              <div className="metric-number">{stats.trained}</div>
              <div className="metric-label">Teenage mothers trained</div>
            </div>
            <div className="metric">
              <div className="metric-number">{stats.students}</div>
              <div className="metric-label">Students supported</div>
            </div>
            <div className="metric">
              <div className="metric-number">{stats.recovered}+</div>
              <div className="metric-label">Recovered & reintegrated</div>
            </div>
          </div>
        </div>

        <a href="#programs" className="scroll-down" aria-label="Scroll to programs">
            <div className="scroll-arrow">↓</div>
        </a>
      </header>

      {/* ===== PROGRAMS ===== */}
      <section id="programs" className="section colorful-section">
        <div className="container section-grid">
          <div className="intro card reveal">
            <h2>Our Core Programs & Activities</h2>
            <p>GRECA empowers communities through transformational activities designed for sustainable impact and resilience.</p>
            <ul className="bullets">
              <li>Community empowerment: skills, micro-enterprise, financial literacy</li>
              <li>Education initiatives: scholarships, mentorship & life-skills</li>
              <li>Environmental conservation: tree planting, WaSH, waste management</li>
            </ul>
          </div>
          <div className="program-cards reveal">
            {products.map((p, idx) => (
              <article key={idx} className="prog card prog-animated" onClick={() => openProductModal(p.title, p.content)}>
                <div className="prog-emoji">{p.icon}</div>
                <h3>{p.title}</h3>
                <p>{p.content}</p>
                <div className="prog-cta">Discover Impact →</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== IMPACT ===== */}
      <section id="impact" className="section impact">
        <div className="container reveal">
          <h2>Impact & Achievements</h2>
          <p className="section-sub">Quantifying our progress toward building sustainable community resilience.</p>
          <div className="impact-grid">
            <div className="impact-card card"><h3>{stats.trained}</h3><p>Teenage mothers trained in vocations</p></div>
            <div className="impact-card card"><h3>{stats.students}</h3><p>Students supported with scholarships</p></div>
            <div className="impact-card card"><h3>{stats.recovered}+</h3><p>Vulnerable people reintegrated</p></div>
          </div>
        </div>
      </section>

      {/* ===== BROCHURE SECTIONS START HERE ===== */}

      {/* BROCHURE SECTION 1: About GRECA with Quote (from Image 1) */}
      <section id="about-us" className="section about-greca-quote">
        <div className="container about-grid reveal">
            <div className="about-image" style={{backgroundImage: 'url(/uploads/gallery/photo1.png)'}}> {/* Image1 */}
                <div className="about-quote-overlay">



                </div>
                
            </div>
                                 <cite>— Rumiya S. Musavuli</cite>

            <div className="about-content card">
                <h2>About GRECA</h2>
                <p><strong>GRACE RESOURCES FOR COMMUNITY ACTION (GRECA)</strong> is a Public Benefit Organization (PBO) established in 2017 and registered in 2018 in Kenya under the NGO’s Co-ordination Act. Our purpose is to advance sustainable community development initiatives.</p>
                <p>We are a community-based, non-governmental, and non-profit organization dedicated to empowering vulnerable populations. We implement various programs across Bungoma and other counties, focusing on:</p>
                <ul>
                    <li>Livelihoods and Economic Empowerment</li>
                    <li>Education and Youth Development</li>
                    <li>Health and Psychosocial Support</li>
                    <li>Environmental Conservation</li>
                </ul>
                <p>Our work is driven by a passionate team and governed by a dedicated board committed to transparency and accountability.</p>
            </div>
        </div>
      </section>
        
      {/* BROCHURE SECTION 2: Mission, Vision, Values (from Image 2) */}
      <section className="section mission-vision colorful-section">
        <div className="container reveal">
            <div className="mvv-grid">
                <div className="mvv-image-panel" style={{backgroundImage: 'url(/uploads/gallery/photo2.png'}}> {/* Photo 2 */}
                    <h3>Our Core Philosophy</h3>
                    <p>Building a future where every individual has the grace and resources to thrive.</p>
                </div>
                <div className="mvv-content-panel card">
                    <div className="mvv-item">
                        <div className="mvv-icon">👁️</div>
                        <h3>Our Vision</h3>
                        <p>A society where empowered individuals and resilient communities thrive sustainably.</p>
                    </div>
                    <div className="mvv-item">
                        <div className="mvv-icon">🎯</div>
                        <h3>Our Mission</h3>
                        <p>To empower vulnerable populations, especially women and youth, with resources and opportunities for sustainable livelihoods, education, health, and environmental well-being.</p>
                    </div>
                    <div className="mvv-item">
                        <div className="mvv-icon">💖</div>
                        <h3>Core Values</h3>
                        <ul className="core-values-list">
                            <li><strong>Integrity:</strong> Upholding honesty and ethical practices.</li>
                            <li><strong>Compassion:</strong> Showing empathy and care.</li>
                            <li><strong>Empowerment:</strong> Fostering self-reliance and growth.</li>
                            <li><strong>Sustainability:</strong> Promoting long-term well-being.</li>
                            <li><strong>Collaboration:</strong> Working together for greater impact.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* BROCHURE SECTION 3: Main Objectives & Specific Objectives (from Image 3) */}
      <section className="section objectives">
        <div className="container objectives-grid reveal">
            <div className="objectives-main card">
                <h2>Our Main Objectives</h2>
                <ul className="styled-list">
                    <li>To enhance sustainable livelihood opportunities for vulnerable households through skills development, entrepreneurship, and financial literacy.</li>
                    <li>To improve access to quality education and life skills for children and youth, particularly girls and marginalized groups.</li>
                    <li>To promote community health and well-being through health education, psychosocial support, and access to basic health services.</li>
                    <li>To foster environmental conservation and climate change resilience through sustainable resource management and awareness programs.</li>
                </ul>
                <div className="objectives-branding" style={{backgroundImage: 'url(/uploads/greca-logo-background.png)'}}> {/* Use a subtle logo background */}
                    <img src="/uploads/logo.png" alt="GRECA Logo" className="objectives-logo"/>
                    <h3>GRECA Kenya</h3>
                    <p>Grace Resources for Community Action</p>
                </div>
            </div>
            <div className="objectives-specific card">
                <h3>Specific Objectives</h3>
                <ol className="styled-list">
                    <li>To equip teenage mothers and vulnerable youth with vocational skills to enhance their economic independence.</li>
                    <li>To support orphans and vulnerable children with educational opportunities and mentorship.</li>
                    <li>To provide psychosocial support and rehabilitation services for victims of violence and trauma.</li>
                    <li>To implement water, sanitation, and hygiene (WaSH) programs in rural communities.</li>
                    <li>To promote afforestation and sustainable agricultural practices.</li>
                    <li>To advocate for policies that protect the rights of women and children.</li>
                    <li>To strengthen partnerships with local and international organizations.</li>
                    <li>To conduct research and innovation for evidence-based interventions.</li>
                </ol>
            </div>
        </div>
      </section>

      {/* BROCHURE SECTION 4: GRECA Perspective (from Image 4) */}
      <section className="section greca-perspective colorful-section">
        <div className="container perspective-grid reveal">
            <div className="perspective-intro">
                <h2>Our GRECA Perspective</h2>
                <p className="section-sub-light">Our approach is holistic, community-led, and driven by a deep understanding of local needs and challenges.</p>
            </div>
            <div className="perspective-item card">
                <h3>Empowerment (E)</h3>
                <p>We believe in empowering individuals and communities to identify and solve their own problems, fostering self-reliance rather than dependence.</p>
            </div>
            <div className="perspective-item card">
                <h3>Community-Led (C)</h3>
                <p>Our interventions are designed with active community participation, ensuring relevance and ownership of programs for lasting impact.</p>
            </div>
            <div className="perspective-item card">
                <h3>Resilience Building (R)</h3>
                <p>We focus on building the capacity of individuals and communities to withstand and recover from various shocks and stresses, promoting long-term stability.</p>
            </div>
            <div className="perspective-item card">
                <h3>Accountability (A)</h3>
                <p>We are committed to transparency, responsible resource management, and delivering measurable results to our beneficiaries and partners.</p>
            </div>
        </div>
      </section>

      {/* ===== GALLERY (Interactivity and Aesthetic Improved) ===== */}
      <section id="gallery-section" className="section gallery-section"> {/* Added ID for navigation */}
        <div className="container reveal">
            <h2>Gallery of Action</h2>
            <p className="section-sub">See the tangible difference GRECA is making in the lives of youth and communities.</p>
        </div>
        <div className="container case-grid reveal">
          <div className="gallery card">
            <div className="gallery-grid">
              {gallery.map((item, i) => (
                <button key={i} className="thumb" onClick={() => openLightbox(item)} aria-label={`Open media ${i+1}`}>
                  {item.type === "image" ? <img src={item.src} alt={item.caption} /> : <video src={item.src} />}
                  <div className="thumb-overlay">
                    <span className="thumb-caption">{item.caption}</span>
                    <span className="thumb-icon">▶</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== TEAM ===== */}
      <section id="team" className="section team">
        <div className="container reveal">
          <h2>Our Governance & Team</h2>
          <p className="section-sub">Meet the dedicated individuals guiding GRECA's mission.</p>
          <div className="team-grid">
            <div className="member card">
              <img src="/uploads/gallery/photo1.jpg" alt="Team Member Moses Wakala" />
              <div className="member-info"><strong>Moses Wakala</strong><small>Board Chairperson</small></div>
            </div>
            <div className="member card">
              <img src="/uploads/gallery/photo2.jpg" alt="Team Member Nawanga J. Wasilwa" />
              <div className="member-info"><strong>Nawanga J. Wasilwa</strong><small>Executive Director</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== GET INVOLVED (Centralized CTA) ===== */}
      <section id="get-involved" className="section getin">
        <div className="container cta-large card reveal">
          <h2>Get Involved with GRECA Today</h2>
          <p>Volunteer, partner, or donate — help us scale livelihoods, education, and psychosocial services across our communities.</p>
          <div className="cta-row">
            <a className="cta primary large" href="#volunteer">Volunteer Now</a>
            <a className="cta outline large" href="#donate">Make a Donation</a>
          </div>
        </div>
      </section>

      {/* ===== CONTACT (Enhanced Form) ===== */}
      <section id="contact" className="section contact">
        <div className="container contact-grid reveal">
          <div className="card contact-info">
            <h3>Connect with GRECA</h3>
            <p>Bungoma — Chwele Road, Sikusi Market</p>
            <p>P.O. Box 1308 - 50200, Kenya</p>
            <p>Email: <a href="mailto:info@grecakenya.org">info@grecakenya.org</a></p>
            <p>Tel: +254 748 847 867</p>
            <a className="cta pill-outline" style={{marginTop: '1rem'}} href="/uploads/profile.pdf" target="_blank" rel="noreferrer">Download Full Profile</a>
          </div>

          <form className="card contact-form" onSubmit={(e)=>{e.preventDefault(); alert("Demo message sent successfully!");}}>
            <h3>Send a Message</h3>
            <label><span>Full Name</span><input name="name" required/></label>
            <label><span>Email Address</span><input name="email" type="email" required/></label>
            <label><span>Your Message</span><textarea name="message" rows="5" required/></label>
            <div className="form-row">
              <button type="submit" className="cta primary">Send Message</button>
            </div>
          </form>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand-group">
            <img src="/uploads/logo.png" alt="GRECA" className="footer-logo" />
            <div>
              <div className="footer-title">GRECA</div>
              <div className="footer-sub">Grace Resources for Community Action</div>
            </div>
          </div>
          <div className="footer-copyright">© {new Date().getFullYear()} GRECA — All rights reserved</div>
        </div>
      </footer>

      {/* ===== Lightbox / Product Modal (Remains the same) ===== */}
      {lightbox.open && (
        <div className="lightbox" onClick={closeLightbox}>
          <div className="lightbox-inner" onClick={(e)=>e.stopPropagation()}>
            <button className="lightbox-close" onClick={closeLightbox}>✕</button>
            {lightbox.type === "image" ? <img src={lightbox.src} alt={lightbox.caption}/> : <video src={lightbox.src} controls />}
            <div className="lightbox-caption">{lightbox.caption}</div>
          </div>
        </div>
      )}

      {productModal.open && (
        <div className="product-modal" onClick={closeProductModal}>
          <div className="product-modal-inner" onClick={(e)=>e.stopPropagation()}>
            <button className="lightbox-close" onClick={closeProductModal}>✕</button>
            <h3>{productModal.title}</h3>
            <p>{productModal.content}</p>
            <button className="cta primary" onClick={closeProductModal} style={{marginTop: '1rem'}}>Close & Continue</button>
          </div>
        </div>
      )}

      {/* ===== CHATBOT ASSISTANT (Floating Button/Modal) ===== */}
      <div className="chatbot-container">
        <button className="chatbot-button" onClick={() => setIsChatbotOpen(!isChatbotOpen)} aria-label="Open Chat Assistant">
          {isChatbotOpen ? '✕' : '💬'}
        </button>
        {isChatbotOpen && (
          <div className="chatbot-window card">
            <div className="chatbot-header">GRECA Assistant</div>
            <div className="chatbot-body">
              <p>Hello! I'm your GRECA Assistant. I can help you find information about our programs, how to donate, or how to volunteer.</p>
              <div className="chatbot-message user-msg">Tell me about vocational training.</div>
              <div className="chatbot-message assistant-msg">Our Vocational Training program empowers youth and women with skills like tailoring, carpentry, and computing to create sustainable livelihoods. Would you like details on a specific course?</div>
              <p style={{textAlign: 'center', margin: '10px 0'}}>*(This is a demo assistant)*</p>
            </div>
            <div className="chatbot-input">
              <input type="text" placeholder="Type your question..." />
              <button>Send</button>
            </div>
          </div>
        )}
      </div>

      {/* ===== INLINE STYLES (UPDATED FOR BROCHURE SECTIONS & AESTHETICS) ===== */}
      <style>{`
        /* BASE & LAYOUT */
        .greca-root{font-family:'Inter',sans-serif;color:#07102a;background:linear-gradient(180deg,#e6f5f1,#d8f0ea);min-height:100vh;overflow-x:hidden;}
        .container{max-width:1200px;margin:0 auto;width:100%;padding:0 20px;box-sizing:border-box;}
        .section{padding:5rem 2rem;position:relative;z-index:10;}
        .section h2{font-size:2.5rem;font-weight:800;text-align:center;margin-bottom:0.5rem;}
        .section h2 strong{color:#06b6a4;}
        .section-sub{text-align:center;font-size:1.1rem;margin-bottom:3rem;color:#475569;}
        .section-sub-light{text-align:center;font-size:1.1rem;margin-bottom:3rem;color:#e0f7f4;}
        .card{background:rgba(255,255,255,0.9);padding:1.8rem;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,0.08);transition:all .3s ease;}
        
        /* SCROLL REVEAL ANIMATION */
        .reveal{opacity:0;transform:translateY(30px);transition:opacity 0.6s ease-out, transform 0.6s ease-out;}
        .reveal.visible{opacity:1;transform:translateY(0);}
        
        /* NAVIGATION */
        .fixed-nav{position:fixed;top:0;left:0;width:100%;background:rgba(7,16,42,0.95);backdrop-filter:blur(5px);z-index:50;}
        .fixed-nav-inner{display:flex;justify-content:space-between;align-items:center;padding:12px 0;}
        .brand{display:flex;align-items:center;gap:12px;text-decoration:none;}
        .brand-logo{height:40px;width:auto;border-radius:6px;}
        .brand-title{font-weight:800;color:#fff;font-size:1.4rem;}
        .nav-links{display:flex;gap:12px;list-style:none;margin:0;padding:0;}
        .nav-links a{color:#fff;text-decoration:none;padding:6px 10px;border-radius:8px;font-weight:500;transition:color 0.3s;}
        .nav-links a:hover{color:#06b6d4;}
        .pill-primary{background:#06b6a4;padding:8px 16px;color:#fff;border-radius:999px;font-weight:600;}
        .pill-outline{background:none;border:2px solid #06b6d4;padding:6px 14px;color:#06b6d4;border-radius:999px;font-weight:600;}
        .pill-outline:hover{background:#06b6d4;color:#fff;}

        /* HERO SECTION */
        .hero{min-height:95vh;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;padding-top:60px;}
        .hero-media{position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;z-index:1;}
        .hero-video{width:100%;height:100%;object-fit:cover;transition:all .3s ease;}
        .hero-gradient{position:absolute;top:0;left:0;width:100%;height:100%;background:linear-gradient(to bottom,rgba(5,180,165,.6),#07102a 85%);z-index:2;}
        .particles-canvas{position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;} /* Position fixed for full viewport background */
        .hero-inner{position:relative;z-index:3;text-align:center;padding:2rem;}
        .headline{font-size:3.5rem;font-weight:900;color:#fff;margin-bottom:1rem;line-height:1.2;}
        .headline strong{color:#ffeb3b;} /* Highlight keywords */
        .lead{font-size:1.3rem;color:#e0f7f4;margin-bottom:2.5rem;line-height:1.6;}
        .cta{display:inline-block;font-weight:600;border:none;padding:1rem 2.2rem;margin:0.5rem;border-radius:10px;text-decoration:none;cursor:pointer;transition:all .3s;}
        .cta.primary{background:#06b6a4;color:#fff;box-shadow:0 6px 15px rgba(6,182,164,0.4);}
        .cta.primary:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(6,182,164,0.6);}
        .cta.ghost{background:none;border:2px solid #06b6d4;color:#fff;}
        .cta.ghost:hover{background:#06b6d4;border-color:#06b6d4;}
        .hero-subtle{display:flex;justify-content:center;gap:3rem;margin-top:4rem;padding:1.5rem 0;}
        .metric{color:#fff;text-align:center;}
        .metric-number{font-size:2.5rem;font-weight:800;}
        .metric-label{font-size:1rem;color:#cbd5e1;font-weight:300;}
        
        .scroll-down{position:absolute;bottom:40px;left:50%;transform:translateX(-50%);z-index:4;text-align:center;text-decoration:none;color:#fff;animation:bounce 2s infinite;}
        .scroll-text{font-size:0.9rem;margin-bottom:5px;opacity:0.8;}
        .scroll-arrow{font-size:2rem;line-height:1;}

        /* PROGRAMS SECTION */
        .colorful-section{background:linear-gradient(90deg,#06b6d4,#06b6a4);color:#fff;}
        .colorful-section h2 strong{color:#07102a;}
        .colorful-section .card{color:#07102a;}
        .colorful-section .bullets{list-style-type:'→ ';padding-left:1.5rem;margin-top:1.5rem;}
        .section-grid{display:grid;grid-template-columns:1fr 2fr;gap:2rem;align-items:stretch;}
        .intro{position:sticky;top:80px;height:fit-content;}
        .program-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.5rem;}
        .prog{cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;}
        .prog:hover{transform:translateY(-6px);box-shadow:0 15px 35px rgba(0,0,0,0.18);}
        .prog h3{font-size:1.4rem;margin-bottom:0.4rem;}
        .prog p{flex-grow:1;font-size:0.95rem;opacity:0.8;}
        .prog-emoji{font-size:2.5rem;margin-bottom:0.5rem;}
        .prog-cta{margin-top:1rem;font-weight:600;color:#06b6d4;}

        /* IMPACT SECTION */
        .impact-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2rem;margin-top:2rem;}
        .impact-card{text-align:center;padding:2rem;}
        .impact-card h3{font-size:3rem;font-weight:900;color:#06b6a4;}
        .impact-card p{font-size:1rem;}
        .impact-card p strong{color:#06b6d4;}

        /* BROCHURE SECTIONS STYLES */

        /* Section 1: About GRECA */
        .about-greca-quote{background-color:#fff;}
        .about-grid{display:grid;grid-template-columns:1fr 1.5fr;gap:3rem;align-items:center;}
        .about-image{height:500px;background-size:cover;background-position:center;border-radius:16px;position:relative;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.2);}
        .about-quote-overlay{position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(7,16,42,0.7);display:flex;flex-direction:column;justify-content:center;align-items:center;padding:2rem;text-align:center;}
        .quote-text{font-size:1.4rem;color:#fff;font-style:italic;margin-bottom:1rem;line-height:1.5;}
        .about-quote-overlay cite{color:#06b6a4;font-size:1.1rem;font-weight:600;display:block;}
        .about-content ul{list-style:disc;padding-left:1.5rem;margin-top:1rem;}
        .about-content strong{color:#06b6a4;}

        /* Section 2: Mission, Vision, Values */
        .mission-vision h2 strong{color:#fff;}
        .mvv-grid{display:grid;grid-template-columns:1fr 1.8fr;gap:2rem;}
        .mvv-image-panel{height:450px;background-size:cover;background-position:center;border-radius:16px;padding:2rem;display:flex;flex-direction:column;justify-content:flex-end;color:#fff;position:relative;box-shadow:0 10px 30px rgba(0,0,0,0.2);}
        .mvv-image-panel::before{content:'';position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(7,16,42,0.5);border-radius:16px;}
        .mvv-image-panel h3, .mvv-image-panel p {position:relative;z-index:2;}
        .mvv-image-panel h3{font-size:1.8rem;margin-bottom:0.5rem;}

        .mvv-content-panel{display:grid;grid-template-rows:repeat(3, 1fr);gap:1.5rem;background:#fff;}
        .mvv-item{padding:1rem 0;border-bottom:1px solid #eee;display:flex;flex-direction:column;}
        .mvv-item:last-child{border-bottom:none;}
        .mvv-icon{font-size:2rem;color:#06b6d4;margin-bottom:0.5rem;}
        .mvv-item h3{margin-top:0;font-size:1.4rem;margin-bottom:0.3rem;}
        .core-values-list{list-style:none;padding:0;margin-top:0.5rem;}
        .core-values-list strong{color:#06b6a4;}

        /* Section 3: Objectives */
        .objectives-grid{display:grid;grid-template-columns:1fr 1fr;gap:2rem;}
        .objectives-main h2{text-align:left;}
        .objectives-main .styled-list, .objectives-specific .styled-list{list-style:none;padding:0;}
        .objectives-main .styled-list li, .objectives-specific .styled-list li{padding:10px 0;border-bottom:1px solid #f1f5f9;display:flex;gap:10px;}
        .objectives-main .styled-list li::before{content:'✓';color:#06b6a4;font-weight:bold;}
        .objectives-specific .styled-list li::before{content:'';}
        .objectives-main .styled-list li:last-child, .objectives-specific .styled-list li:last-child{border-bottom:none;}
        
        .objectives-branding{text-align:center;margin-top:2rem;padding:2rem;background-size:cover;background-position:center;border-radius:10px;color:#07102a;border-top:4px solid #06b6a4;}
        .objectives-logo{height:60px;}
        .objectives-branding h3{font-size:1.5rem;margin:0.5rem 0 0.2rem;}
        .objectives-branding p{font-size:0.9rem;opacity:0.8;}

        /* Section 4: Perspective */
        .greca-perspective h2 strong{color:#fff;}
        .perspective-grid{display:grid;grid-template-columns:1fr repeat(4, 1fr);gap:2rem;align-items:stretch;}
        .perspective-intro{grid-column:1/span 5;text-align:center;}
        .perspective-item{padding:1.5rem;text-align:center;}
        .perspective-item h3{color:#06b6a4;font-size:1.2rem;}

        /* GALLERY SECTION */
        .gallery-section{background:#f1f5f9;}
        .gallery-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:15px;}
        .thumb{border:none;padding:0;background:none;cursor:pointer;position:relative;overflow:hidden;border-radius:12px;}
        .thumb img,.thumb video{width:100%;object-fit:cover;height:250px;display:block;transition:transform 0.4s ease;}
        .thumb:hover img, .thumb:hover video{transform:scale(1.05);}
        .thumb-overlay{position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(7,16,42,0.4);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;padding:15px;opacity:0;transition:opacity 0.4s ease;}
        .thumb:hover .thumb-overlay{opacity:1;}
        .thumb-caption{color:#fff;font-weight:600;font-size:1rem;}
        .thumb-icon{color:#fff;font-size:2rem;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);}

        /* TEAM SECTION */
        .team-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2rem;margin-top:2rem;}
        .member{overflow:hidden;padding:0;}
        .member img{width:100%;height:300px;object-fit:cover;display:block;}
        .member-info{padding:1rem;text-align:center;}
        .member-info strong{font-size:1.1rem;}
        .member-info small{display:block;opacity:0.7;color:#06b6a4;}

        /* GET INVOLVED (CTA) */
        .getin{background:linear-gradient(135deg,#06b6a4,#06b6d4);}
        .cta-large{text-align:center;background:#fff;padding:3rem;max-width:800px;margin:0 auto;}
        .cta-large h2{font-size:2.2rem;margin-bottom:1rem;}
        .cta-large .cta.large{padding:1.2rem 3rem;font-size:1.1rem;border-radius:12px;}
        .cta-large .cta.outline{border-color:#06b6d4;color:#06b6d4;}
        .cta-large .cta.outline:hover{background:#06b6d4;color:#fff;}

        /* CONTACT SECTION */
        .contact-grid{display:grid;grid-template-columns:1fr 2fr;gap:3rem;align-items:stretch;}
        .contact-info{background:#fff;padding:2rem;}
        .contact-info h3{color:#06b6a4;font-size:1.8rem;}
        .contact-info p{margin:0.8rem 0;}
        .contact-info a{color:#06b6d4;text-decoration:none;font-weight:500;}
        .contact-form{padding:2rem;}
        .contact-form h3{font-size:1.8rem;margin-bottom:1.5rem;}
        .contact-form label{display:block;margin-bottom:1.2rem;}
        .contact-form span{display:block;margin-bottom:0.4rem;font-weight:600;color:#07102a;}
        .contact-form input, .contact-form textarea{width:100%;padding:12px;border:1px solid #ddd;border-radius:8px;box-sizing:border-box;font-size:1rem;}
        .contact-form input:focus, .contact-form textarea:focus{border-color:#06b6d4;outline:none;}
        .contact-form .form-row{display:flex;justify-content:flex-end;margin-top:1.5rem;}
        .contact-form .cta.primary{padding:0.8rem 2rem;}

        /* FOOTER */
        .footer{background:#07102a;color:#cbd5e1;padding:3rem 0;}
        .footer-inner{display:flex;justify-content:space-between;align-items:center;}
        .footer-brand-group{display:flex;gap:12px;align-items:center;}
        .footer-logo{height:50px;border-radius:8px;}
        .footer-title{font-weight:800;font-size:1.2rem;}
        .footer-sub{font-size:0.9rem;opacity:0.8;}
        .footer-copyright{font-size:0.9rem;}

        /* MODALS (Enhanced) */
        .lightbox-inner,.product-modal-inner{padding:2rem;border-radius:20px;max-width:min(90%, 700px);}
        .product-modal-inner p{margin-bottom:1rem;}

        /* CHATBOT ASSISTANT */
        .chatbot-container{position:fixed;bottom:20px;right:20px;z-index:100;}
        .chatbot-button{width:60px;height:60px;border-radius:50%;background:#06b6a4;color:#fff;font-size:24px;border:none;box-shadow:0 5px 15px rgba(0,0,0,0.3);cursor:pointer;transition:transform 0.2s;}
        .chatbot-button:hover{transform:scale(1.05);}
        
        .chatbot-window{position:absolute;bottom:80px;right:0;width:300px;height:400px;background:#fff;box-shadow:0 5px 25px rgba(0,0,0,0.4);display:flex;flex-direction:column;padding:0;overflow:hidden;border-radius:16px;}
        .chatbot-header{background:#06b6d4;color:#fff;padding:12px;font-weight:600;text-align:center;}
        .chatbot-body{flex-grow:1;padding:15px;overflow-y:auto;background:#f8fafc;}
        .chatbot-message{padding:8px 12px;border-radius:12px;margin-bottom:10px;font-size:0.9rem;}
        .assistant-msg{background:#e0f2f1;color:#07102a;align-self:flex-start;}
        .user-msg{background:#06b6a4;color:#fff;align-self:flex-end;text-align:right;}
        .chatbot-input{display:flex;padding:10px;border-top:1px solid #eee;}
        .chatbot-input input{flex-grow:1;border:1px solid #ddd;border-radius:20px;padding:8px 12px;margin-right:8px;}
        .chatbot-input button{background:#06b6a4;color:#fff;border:none;border-radius:20px;padding:8px 15px;cursor:pointer;}

        /* MEDIA QUERIES (Responsiveness) */
        @media (max-width: 1024px) {
            .fixed-nav-inner{padding:8px 20px;}
            .nav-links{gap:8px;}
            .headline{font-size:2.8rem;}
            .section-grid{grid-template-columns:1fr;}
            .intro{position:relative;top:auto;}
            .mvv-grid{grid-template-columns:1fr;}
            .mvv-image-panel{height:250px;}
            .objectives-grid{grid-template-columns:1fr;}
            .perspective-grid{grid-template-columns:1fr 1fr 1fr 1fr 1fr;} /* Keep 5 columns for layout, but content will wrap */
            .perspective-intro{grid-column:1/span 5;}
        }
        @media (max-width: 768px) {
            .section{padding:3rem 1rem;}
            .fixed-nav{background:rgba(7,16,42,0.98);}
            .nav-links{display:none;} /* Hides links on smaller screens, keeping only Donate button */
            .fixed-nav-inner{justify-content:space-between;}
            .pill-primary{display:block;}
            .pill-outline{display:none;}
            .hero-subtle{flex-direction:column;gap:1.5rem;padding:1rem 0;}
            .impact-grid{grid-template-columns:1fr;}
            .contact-grid{grid-template-columns:1fr;gap:2rem;}
            .footer-inner{flex-direction:column;gap:1rem;text-align:center;}
            .about-grid{grid-template-columns:1fr;}
            .about-image{height:300px;}
            .quote-text{font-size:1.2rem;}
            .perspective-grid{grid-template-columns:1fr 1fr;}
            .perspective-intro{grid-column:1/span 2;}
        }
        @media (max-width: 480px) {
            .headline{font-size:2rem;}
            .lead{font-size:1rem;}
            .cta.large{padding:1rem 2rem;}
            .program-cards{grid-template-columns:1fr;}
            .gallery-grid{grid-template-columns:1fr;}
            .perspective-grid{grid-template-columns:1fr;}
            .perspective-intro{grid-column:1/span 1;}
            .about-content h2, .contact-form h3, .contact-info h3 {text-align:center;}
        }
      `}</style>
    </div>
  );
}
import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();
  const aboutRef = useRef(null);
  const howToPlayRef = useRef(null);
  const featuresRef = useRef(null);
  const [selectedStep, setSelectedStep] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const steps = [
    { number: 1, title: 'Create Account', description: 'Sign up for free and begin your competitive quiz journey', icon: '👤', color: '#3b82f6' },
    { number: 2, title: 'Select Category', description: 'Choose from Aptitude, DSA, Java, JavaScript, Python and more', icon: '🎯', color: '#8b5cf6' },
    { number: 3, title: 'Start Battle', description: 'Create a match or join using a code to challenge players', icon: '⚔️', color: '#ec4899' },
    { number: 4, title: 'Answer Fast', description: 'Think quickly and correctly to earn maximum XP points', icon: '⚡', color: '#f59e0b' },
    { number: 5, title: 'Rise Rankings', description: 'Win consistently and climb the global leaderboards', icon: '🏆', color: '#10b981' }
  ];

  const features = [
    { icon: '🎮', title: 'Real-Time Battles', desc: 'Compete live with players worldwide', color: '#3b82f6' },
    { icon: '🌍', title: 'Global Community', desc: 'Join thousands of competitive players', color: '#8b5cf6' },
    { icon: '📊', title: 'Live Analytics', desc: 'Track detailed performance metrics', color: '#ec4899' },
    { icon: '🏆', title: 'Leaderboards', desc: 'Climb rankings and earn badges', color: '#f59e0b' },
    { icon: '💡', title: 'Smart Learning', desc: 'Learn from detailed explanations', color: '#10b981' },
    { icon: '⚡', title: 'Instant Feedback', desc: 'Get immediate results and insights', color: '#06b6d4' }
  ];

  useEffect(() => {
    window.scrollToAbout = () => aboutRef.current?.scrollIntoView({ behavior: 'smooth' });

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress((window.scrollY / docHeight) * 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing-container">
      {/* SCROLL PROGRESS BAR */}
      <div className="scroll-progress-bar" style={{ width: `${scrollProgress}%` }}></div>

      {/* ===== HERO SECTION ===== */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="bg-blob blob-1"></div>
          <div className="bg-blob blob-2"></div>
          <div className="bg-blob blob-3"></div>
        </div>

        <div className="hero-content">
          <div className="hero-badge-container">
            <div className="hero-badge">
              <span className="badge-icon">⚡</span>
              <span className="badge-text">Ultimate Quiz Battle Platform</span>
            </div>
          </div>

          <div className="hero-title-wrapper">
            <h1 className="hero-title">
              <span className="title-word">Compete</span>
              <span className="title-word">Learn</span>
              <span className="title-word">Conquer</span>
            </h1>
          </div>

          <p className="hero-subtitle">
            Challenge players worldwide in real-time quiz battles. Test your skills, earn XP, and dominate the global leaderboards with SkillDuels.
          </p>

          <div className="hero-cta-group">
            <button onClick={() => navigate('/signup')} className="btn-hero-primary">
              <span>🚀</span> Get Started Now
            </button>
            <button 
              onClick={() => howToPlayRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-hero-secondary"
            >
              <span>📖</span> Learn More
            </button>
          </div>

          <div className="hero-stats">
            <div className="stat-card">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Active Players</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">8+</div>
              <div className="stat-label">Categories</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">∞</div>
              <div className="stat-label">Battles Daily</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section ref={featuresRef} className="features-section">
        <div className="section-header">
          <h2 className="section-title">Why Choose SkillDuels?</h2>
          <p className="section-subtitle">Packed with features to enhance your learning experience</p>
        </div>

        <div className="features-grid">
          {features.map((feature, idx) => (
            <div key={idx} className="feature-card" style={{ '--feature-color': feature.color }}>
              <div className="feature-icon-wrapper">
                <span className="feature-icon">{feature.icon}</span>
                <div className="feature-bg-accent"></div>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.desc}</p>
              <div className="feature-accent-line"></div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== BENEFITS SECTION ===== */}
      <section className="benefits-section">
        <div className="benefits-container">
          <div className="benefit-text">
            <h2>Master Your Skills</h2>
            <p>With detailed analytics and instant feedback, you'll know exactly what to improve.</p>
            <ul className="benefit-list">
              <li>✓ Real-time performance tracking</li>
              <li>✓ Detailed solution explanations</li>
              <li>✓ Personalized learning paths</li>
              <li>✓ XP and badge system</li>
            </ul>
          </div>
          <div className="benefit-visual">
            <div className="benefit-card-1">📈 Progress</div>
            <div className="benefit-card-2">🎖️ Achievements</div>
            <div className="benefit-card-3">🏅 Rewards</div>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section ref={howToPlayRef} className="how-it-works-section">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">5 Simple Steps to Start Your Journey</p>
        </div>

        {/* DESKTOP TIMELINE */}
        <div className="steps-timeline">
          <div className="steps-container">
            {steps.map((step, idx) => (
              <div key={idx} className="timeline-item" style={{ '--step-color': step.color }}>
                <div className="step-circle">
                  <span className="step-number">{step.number}</span>
                </div>
                <div className="step-content">
                  <div className="step-icon">{step.icon}</div>
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-description">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MOBILE ACCORDION */}
        <div className="steps-accordion">
          {steps.map((step) => (
            <div
              key={step.number}
              className={`accordion-item ${selectedStep === step.number ? 'active' : ''}`}
              onClick={() => setSelectedStep(selectedStep === step.number ? null : step.number)}
            >
              <div className="accordion-header">
                <div className="accordion-left">
                  <div className="accordion-step-number" style={{ '--step-color': step.color }}>
                    {step.number}
                  </div>
                  <div className="accordion-info">
                    <h3 className="accordion-title">{step.title}</h3>
                    <span className="accordion-icon">{step.icon}</span>
                  </div>
                </div>
                <span className={`accordion-toggle ${selectedStep === step.number ? 'open' : ''}`}>▼</span>
              </div>
              {selectedStep === step.number && (
                <div className="accordion-body">
                  <p>{step.description}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== TESTIMONIALS SECTION ===== */}
      <section className="testimonials-section">
        <div className="section-header">
          <h2 className="section-title">What Players Say</h2>
          <p className="section-subtitle">Join thousands who've improved their skills</p>
        </div>

        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
            <p className="testimonial-text">"SkillDuels helped me prepare for my coding interviews. The real-time battles are incredibly engaging!"</p>
            <div className="testimonial-author">
              <div className="author-avatar">AJ</div>
              <div>
                <div className="author-name">Arjun</div>
                <div className="author-role">Software Engineer</div>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
            <p className="testimonial-text">"The competitive aspect makes learning fun. I've improved my DSA skills significantly!"</p>
            <div className="testimonial-author">
              <div className="author-avatar">SA</div>
              <div>
                <div className="author-name">Sarah A</div>
                <div className="author-role">Student</div>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
            <p className="testimonial-text">"Best platform for competitive quizzes. The leaderboards motivate me to perform better every day!"</p>
            <div className="testimonial-author">
              <div className="author-avatar">RK</div>
              <div>
                <div className="author-name">Raj Kumar</div>
                <div className="author-role">Developer</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATS SHOWCASE ===== */}
      <section className="stats-showcase">
        <div className="stats-grid">
          <div className="big-stat">
            <div className="stat-number-large">2M+</div>
            <div className="stat-label-large">Total Quizzes Played</div>
          </div>
          <div className="big-stat">
            <div className="stat-number-large">500K+</div>
            <div className="stat-label-large">Monthly Active Users</div>
          </div>
          <div className="big-stat">
            <div className="stat-number-large">98%</div>
            <div className="stat-label-large">User Satisfaction</div>
          </div>
        </div>
      </section>

      {/* ===== CTA FINAL ===== */}
      <section className="final-cta-section">
        <div className="final-cta-content">
          <h2 className="final-cta-title">Ready to Start Competing?</h2>
          <p className="final-cta-subtitle">Join thousands of players and start your journey to the top today</p>
          <button onClick={() => navigate('/signup')} className="btn-final-cta">
            🚀 Create Free Account Now
          </button>
          <p className="cta-disclaimer">✓ No credit card required • ✓ Free forever • ✓ Instant access</p>
        </div>
      </section>

      <style>{`
        /* ===== LANDING CONTAINER ===== */
        .landing-container {
          background: linear-gradient(135deg, #f8f9fa 0%, #f0f4f8 50%, #e8f2f7 100%);
          min-height: 100vh;
          overflow-x: hidden;
          padding-top: 60px;
        }

        .scroll-progress-bar {
          position: fixed;
          top: 60px;
          left: 0;
          height: 3px;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899, #f59e0b, #10b981);
          z-index: 999;
          transition: width 0.1s linear;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
        }

        /* ===== HERO SECTION ===== */
        .hero-section {
          min-height: calc(100vh - 60px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          position: relative;
          overflow: hidden;
        }

        .hero-background {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .bg-blob {
          position: absolute;
          border-radius: 50%;
          mix-blend-mode: multiply;
          filter: blur(80px);
          opacity: 0.25;
        }

        .blob-1 {
          width: 400px;
          height: 400px;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          top: -50px;
          left: -50px;
          animation: blobFloat 8s ease-in-out infinite;
        }

        .blob-2 {
          width: 350px;
          height: 350px;
          background: linear-gradient(135deg, #ec4899, #f59e0b);
          top: 50%;
          right: -50px;
          animation: blobFloat 10s ease-in-out infinite 2s;
        }

        .blob-3 {
          width: 300px;
          height: 300px;
          background: linear-gradient(135deg, #10b981, #06b6d4);
          bottom: 0;
          left: 30%;
          animation: blobFloat 9s ease-in-out infinite 4s;
        }

        @keyframes blobFloat {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          33% { transform: translateY(-30px) rotate(120deg); }
          66% { transform: translateY(30px) rotate(240deg); }
        }

        .hero-content {
          position: relative;
          z-index: 10;
          text-align: center;
          max-width: 900px;
          animation: fadeInUp 0.8s ease-out;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero-badge-container {
          display: flex;
          justify-content: center;
          margin-bottom: 2rem;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          background: rgba(59, 130, 246, 0.15);
          border: 2px solid rgba(59, 130, 246, 0.3);
          padding: 0.75rem 1.5rem;
          border-radius: 50px;
          animation: slideDown 0.6s ease-out;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .badge-icon {
          font-size: 1.25rem;
          animation: spin 2s linear infinite;
        }

        @keyframes spin {
          from { transform: rotateZ(0deg); }
          to { transform: rotateZ(360deg); }
        }

        .badge-text {
          font-size: 0.9rem;
          font-weight: 600;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-title-wrapper {
          margin-bottom: 1.5rem;
          min-height: 120px;
        }

        .hero-title {
          font-size: clamp(3rem, 12vw, 5rem);
          font-weight: 900;
          line-height: 1.1;
          margin: 0;
          letter-spacing: -2px;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          justify-content: center;
        }

        .title-word {
          background: linear-gradient(90deg, #3b82f6 0%, #8b5cf6 33%, #ec4899 66%, #f59e0b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          filter: drop-shadow(0 4px 15px rgba(59, 130, 246, 0.2));
          animation: titleBounce 0.8s ease-out;
        }

        .title-word:nth-child(2) { animation-delay: 0.1s; }
        .title-word:nth-child(3) { animation-delay: 0.2s; }

        @keyframes titleBounce {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero-subtitle {
          font-size: 1.15rem;
          color: #475569;
          line-height: 1.7;
          margin-bottom: 2.5rem;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
          animation: fadeInUp 0.8s ease-out 0.15s both;
        }

        .hero-cta-group {
          display: flex;
          gap: 1.25rem;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 3rem;
          animation: fadeInUp 0.8s ease-out 0.3s both;
        }

        .btn-hero-primary, .btn-hero-secondary {
          padding: 1.1rem 2.25rem;
          font-size: 1rem;
          font-weight: 700;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          min-width: 200px;
          justify-content: center;
        }

        .btn-hero-primary {
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          color: white;
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.35);
          border: 2px solid transparent;
        }

        .btn-hero-primary:hover {
          transform: translateY(-4px) scale(1.05);
          box-shadow: 0 12px 35px rgba(59, 130, 246, 0.5);
        }

        .btn-hero-secondary {
          background: white;
          color: #3b82f6;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
          border: 2px solid rgba(59, 130, 246, 0.3);
        }

        .btn-hero-secondary:hover {
          transform: translateY(-4px) scale(1.05);
          border-color: #8b5cf6;
          color: #8b5cf6;
        }

        .hero-stats {
          display: flex;
          gap: 2rem;
          justify-content: center;
          flex-wrap: wrap;
          animation: fadeInUp 0.8s ease-out 0.45s both;
        }

        .stat-card {
          text-align: center;
        }

        .stat-number {
          font-size: 2.25rem;
          font-weight: 900;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-label {
          font-size: 0.95rem;
          color: #64748b;
          font-weight: 600;
          margin-top: 0.5rem;
        }

        /* ===== FEATURES SECTION ===== */
        .features-section {
          padding: 5rem 2rem;
          background: white;
        }

        .section-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .section-title {
          font-size: clamp(2rem, 8vw, 3rem);
          font-weight: 900;
          color: #1e293b;
          margin: 0 0 1rem 0;
          letter-spacing: -1px;
        }

        .section-subtitle {
          font-size: 1.1rem;
          color: #64748b;
          max-width: 500px;
          margin: 0 auto;
          line-height: 1.6;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .feature-card {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.8));
          padding: 2.5rem 2rem;
          border-radius: 16px;
          border: 2px solid rgba(59, 130, 246, 0.1);
          position: relative;
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          animation: scaleIn 0.6s ease-out;
          animation-fill-mode: both;
        }

        .feature-card:nth-child(1) { animation-delay: 0.1s; }
        .feature-card:nth-child(2) { animation-delay: 0.2s; }
        .feature-card:nth-child(3) { animation-delay: 0.3s; }
        .feature-card:nth-child(4) { animation-delay: 0.4s; }
        .feature-card:nth-child(5) { animation-delay: 0.5s; }
        .feature-card:nth-child(6) { animation-delay: 0.6s; }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }

        .feature-card:hover {
          transform: translateY(-10px) scale(1.02);
          border-color: var(--feature-color);
          box-shadow: 0 15px 40px rgba(59, 130, 246, 0.2);
        }

        .feature-icon-wrapper {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.1));
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
          position: relative;
          overflow: hidden;
          border: 2px solid rgba(59, 130, 246, 0.2);
          transition: all 0.3s ease;
        }

        .feature-card:hover .feature-icon-wrapper {
          transform: scale(1.15) rotateZ(10deg);
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(236, 72, 153, 0.1));
        }

        .feature-bg-accent {
          position: absolute;
          inset: -50%;
          background: radial-gradient(circle, var(--feature-color), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .feature-card:hover .feature-bg-accent {
          opacity: 0.15;
        }

        .feature-icon {
          font-size: 2.25rem;
          position: relative;
          z-index: 1;
        }

        .feature-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0 0 0.75rem 0;
        }

        .feature-description {
          font-size: 0.95rem;
          color: #64748b;
          margin: 0;
          line-height: 1.6;
          position: relative;
          z-index: 1;
        }

        .feature-accent-line {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 0;
          height: 3px;
          background: var(--feature-color);
          transition: width 0.4s ease;
        }

        .feature-card:hover .feature-accent-line {
          width: 100%;
        }

        /* ===== BENEFITS SECTION ===== */
        .benefits-section {
          padding: 5rem 2rem;
          background: linear-gradient(135deg, #f0f4f8 0%, #e8f2f7 100%);
        }

        .benefits-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
        }

        .benefit-text h2 {
          font-size: 2.5rem;
          font-weight: 900;
          color: #1e293b;
          margin-bottom: 1rem;
        }

        .benefit-text > p {
          font-size: 1.05rem;
          color: #475569;
          margin-bottom: 2rem;
          line-height: 1.7;
        }

        .benefit-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .benefit-list li {
          font-size: 1rem;
          color: #475569;
          font-weight: 550;
        }

        .benefit-visual {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: 1fr 1fr;
        }

        .benefit-card-1, .benefit-card-2, .benefit-card-3 {
          padding: 2rem;
          border-radius: 16px;
          font-weight: 700;
          font-size: 1.1rem;
          text-align: center;
          transition: all 0.3s ease;
        }

        .benefit-card-1 {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          color: white;
          grid-column: 1;
        }

        .benefit-card-2 {
          background: linear-gradient(135deg, #ec4899, #f59e0b);
          color: white;
          grid-column: 2;
          margin-top: 1.5rem;
        }

        .benefit-card-3 {
          background: linear-gradient(135deg, #10b981, #06b6d4);
          color: white;
          grid-column: 1 / -1;
        }

        /* ===== HOW IT WORKS SECTION ===== */
        .how-it-works-section {
          padding: 5rem 2rem;
          background: white;
        }

        .steps-timeline {
          display: none;
          position: relative;
          max-width: 1200px;
          margin: 0 auto;
        }

        .steps-container {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 2rem;
          position: relative;
        }

        .timeline-item {
          text-align: center;
        }

        .step-circle {
          width: 120px;
          height: 120px;
          background: white;
          border: 4px solid var(--step-color);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          box-shadow: 0 10px 30px rgba(59, 130, 246, 0.3);
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          cursor: pointer;
          position: relative;
          z-index: 2;
        }

        .step-circle:hover {
          transform: scale(1.15) translateY(-10px);
          box-shadow: 0 15px 40px rgba(59, 130, 246, 0.5);
        }

        .step-number {
          font-size: 2.5rem;
          font-weight: 900;
          color: #1e293b;
          text-shadow: 0 2px 8px rgba(255, 255, 255, 0.5);
          z-index: 3;
          position: relative;
        }

        .step-content {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          border: 2px solid rgba(59, 130, 246, 0.1);
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .step-content:hover {
          border-color: var(--step-color);
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.15);
        }

        .step-icon {
          font-size: 2.5rem;
          margin-bottom: 0.75rem;
        }

        .step-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0.75rem 0;
        }

        .step-description {
          font-size: 0.85rem;
          color: #64748b;
          line-height: 1.5;
          margin: 0;
        }

        /* MOBILE ACCORDION */
        .steps-accordion {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          max-width: 600px;
          margin: 0 auto;
        }

        .accordion-item {
          background: white;
          border-left: 4px solid #3b82f6;
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          cursor: pointer;
          animation: slideIn 0.5s ease-out;
          animation-fill-mode: both;
        }

        .accordion-item:nth-child(1) { animation-delay: 0.1s; }
        .accordion-item:nth-child(2) { animation-delay: 0.2s; }
        .accordion-item:nth-child(3) { animation-delay: 0.3s; }
        .accordion-item:nth-child(4) { animation-delay: 0.4s; }
        .accordion-item:nth-child(5) { animation-delay: 0.5s; }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .accordion-item.active {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(139, 92, 246, 0.05));
          border-left-color: #8b5cf6;
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.15);
        }

        .accordion-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          transition: all 0.3s ease;
        }

        .accordion-item:hover .accordion-header {
          background: rgba(59, 130, 246, 0.05);
        }

        .accordion-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .accordion-step-number {
          width: 50px;
          height: 50px;
          background: white;
          border: 3px solid var(--step-color);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: #1e293b;
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .accordion-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          text-align: left;
        }

        .accordion-title {
          font-size: 1rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
        }

        .accordion-icon {
          font-size: 1.5rem;
        }

        .accordion-toggle {
          font-size: 1.25rem;
          color: #64748b;
          transition: transform 0.3s ease;
        }

        .accordion-item.active .accordion-toggle {
          transform: rotateZ(180deg);
          color: #3b82f6;
        }

        .accordion-body {
          max-height: 300px;
          padding: 0 1.5rem 1.5rem;
          color: #475569;
          font-size: 0.95rem;
          line-height: 1.6;
          border-top: 2px solid rgba(59, 130, 246, 0.1);
          animation: slideDown 0.3s ease-out;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); max-height: 0; }
          to { opacity: 1; transform: translateY(0); max-height: 300px; }
        }

        /* ===== TESTIMONIALS SECTION ===== */
        .testimonials-section {
          padding: 5rem 2rem;
          background: linear-gradient(135deg, #f0f4f8 0%, #e8f2f7 100%);
        }

        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .testimonial-card {
          background: white;
          padding: 2rem;
          border-radius: 16px;
          border: 2px solid rgba(59, 130, 246, 0.1);
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          animation: scaleIn 0.6s ease-out;
          animation-fill-mode: both;
        }

        .testimonial-card:nth-child(1) { animation-delay: 0.1s; }
        .testimonial-card:nth-child(2) { animation-delay: 0.2s; }
        .testimonial-card:nth-child(3) { animation-delay: 0.3s; }

        .testimonial-card:hover {
          transform: translateY(-8px);
          border-color: #3b82f6;
          box-shadow: 0 12px 35px rgba(59, 130, 246, 0.15);
        }

        .testimonial-stars {
          font-size: 1rem;
          margin-bottom: 1rem;
          letter-spacing: 2px;
        }

        .testimonial-text {
          font-size: 0.95rem;
          color: #475569;
          line-height: 1.7;
          margin-bottom: 1.5rem;
          font-style: italic;
        }

        .testimonial-author {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .author-avatar {
          width: 45px;
          height: 45px;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 0.9rem;
          flex-shrink: 0;
        }

        .author-name {
          font-size: 0.95rem;
          font-weight: 700;
          color: #1e293b;
        }

        .author-role {
          font-size: 0.85rem;
          color: #64748b;
        }

        /* ===== STATS SHOWCASE ===== */
        .stats-showcase {
          padding: 5rem 2rem;
          background: white;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .big-stat {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.08));
          border: 2px solid rgba(59, 130, 246, 0.2);
          border-radius: 16px;
          padding: 2.5rem 2rem;
          text-align: center;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          animation: scaleIn 0.6s ease-out;
          animation-fill-mode: both;
        }

        .big-stat:nth-child(1) { animation-delay: 0.1s; }
        .big-stat:nth-child(2) { animation-delay: 0.2s; }
        .big-stat:nth-child(3) { animation-delay: 0.3s; }

        .big-stat:hover {
          transform: translateY(-10px) scale(1.05);
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.12));
          border-color: #3b82f6;
          box-shadow: 0 15px 40px rgba(59, 130, 246, 0.2);
        }

        .stat-number-large {
          font-size: clamp(2rem, 8vw, 3.5rem);
          font-weight: 900;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.75rem;
        }

        .stat-label-large {
          font-size: 1rem;
          color: #475569;
          font-weight: 600;
        }

        /* ===== FINAL CTA SECTION ===== */
        .final-cta-section {
          padding: 5rem 2rem;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%);
          text-align: center;
        }

        .final-cta-content {
          max-width: 700px;
          margin: 0 auto;
        }

        .final-cta-title {
          font-size: clamp(2rem, 8vw, 3rem);
          font-weight: 900;
          color: white;
          margin-bottom: 1rem;
          animation: fadeInUp 0.8s ease-out;
        }

        .final-cta-subtitle {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 2rem;
          line-height: 1.6;
          animation: fadeInUp 0.8s ease-out 0.1s both;
        }

        .btn-final-cta {
          background: white;
          color: #3b82f6;
          padding: 1.2rem 2.5rem;
          font-size: 1.05rem;
          font-weight: 700;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          animation: fadeInUp 0.8s ease-out 0.2s both;
        }

        .btn-final-cta:hover {
          transform: translateY(-4px) scale(1.05);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.35);
        }

        .cta-disclaimer {
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.8);
          margin-top: 1.5rem;
          animation: fadeInUp 0.8s ease-out 0.3s both;
        }

        /* ===== RESPONSIVE ===== */
        @media (min-width: 1024px) {
          .steps-timeline { display: block; }
          .steps-accordion { display: none; }
        }

        @media (max-width: 1023px) {
          .steps-timeline { display: none; }
          .steps-accordion { display: flex; }

          .benefits-container {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }

        @media (max-width: 768px) {
          .hero-section {
            padding: 3rem 1.5rem;
            min-height: auto;
          }

          .hero-cta-group {
            flex-direction: column;
            gap: 1rem;
          }

          .btn-hero-primary, .btn-hero-secondary {
            width: 100%;
            min-width: unset;
          }

          .features-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .features-section, .how-it-works-section, .benefits-section, .testimonials-section, .stats-showcase, .final-cta-section {
            padding: 3rem 1.5rem;
          }

          .section-title {
            font-size: 1.75rem;
          }

          .bg-blob {
            filter: blur(100px);
          }

          .benefit-visual {
            grid-template-columns: 1fr;
          }

          .benefit-card-1, .benefit-card-2, .benefit-card-3 {
            grid-column: auto;
            margin-top: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
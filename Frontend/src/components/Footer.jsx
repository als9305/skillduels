import React from 'react'
import '../styles/footer.css'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Main Footer Content - 4 Columns */}
        <div className="footer-content">
          {/* Column 1: Brand & Description */}
          <div className="footer-column">
            <div className="footer-logo">⚔️ SkillDuels</div>
            <p className="footer-description">
              Master coding through real-time competitive challenges. 
              Join thousands of developers worldwide.
            </p>
            {/* Social Links */}
            <div style={{ marginTop: 'var(--space-4)' }}>
              <p style={{ 
                fontSize: 'var(--font-size-xs)', 
                color: 'var(--color-blue-300)',
                marginBottom: 'var(--space-3)',
                marginTop: '0'
              }}>
                Follow Us
              </p>
              <ul className="footer-social">
                <li>
                  <a href="#" className="social-link" title="Twitter">
                    𝕏
                  </a>
                </li>
                <li>
                  <a href="#" className="social-link" title="LinkedIn">
                    in
                  </a>
                </li>
                <li>
                  <a href="#" className="social-link" title="GitHub">
                    ⚙️
                  </a>
                </li>
                <li>
                  <a href="#" className="social-link" title="Discord">
                    💬
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="footer-column footer-product">
            <h3>Product</h3>
            <ul className="footer-links">
              <li><a href="#features">Features</a></li>
              <li><a href="#categories">Categories</a></li>
              <li><a href="#leaderboard">Leaderboard</a></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#api">API Docs</a></li>
              <li><a href="#status">Status</a></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="footer-column footer-company">
            <h3>Company</h3>
            <ul className="footer-links">
              <li><a href="#about">About Us</a></li>
              <li><a href="#blog">Blog</a></li>
              <li><a href="#careers">Careers</a></li>
              <li><a href="#press">Press Kit</a></li>
              <li><a href="#partners">Partners</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          {/* Column 4: Legal & Newsletter */}
          <div className="footer-column">
            {/* Legal Links */}
            <div className="footer-legal">
              <h3>Legal</h3>
              <ul className="footer-links">
                <li><a href="#privacy">Privacy Policy</a></li>
                <li><a href="#terms">Terms of Service</a></li>
                <li><a href="#cookies">Cookie Policy</a></li>
                <li><a href="#conduct">Code of Conduct</a></li>
              </ul>
            </div>

            {/* Newsletter Signup */}
            <div className="footer-newsletter" style={{ marginTop: 'var(--space-4)' }}>
              <h3>Newsletter</h3>
              <p style={{ 
                fontSize: 'var(--font-size-xs)',
                margin: '0 0 var(--space-3) 0'
              }}>
                Get updates on new challenges
              </p>
              <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  className="newsletter-input"
                  placeholder="your@email.com"
                  required
                />
                <button className="newsletter-button">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-divider"></div>

        {/* Bottom Section: Copyright & Links */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} SkillDuels. All rights reserved. | 
            <a href="#" style={{ marginLeft: 'var(--space-2)' }}>Privacy</a> • 
            <a href="#" style={{ margin: '0 var(--space-2)' }}>Terms</a> • 
            <a href="#" style={{ margin: '0 var(--space-2)' }}>Sitemap</a>
          </p>
          <p style={{ 
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-blue-300)',
            margin: '0'
          }}>
            Made with ❤️ by developers, for developers
          </p>
          <ul className="footer-social">
            <li>
              <a href="#" className="social-link" title="English">
                🌐
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
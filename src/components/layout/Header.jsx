/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { useState, useEffect, useRef } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { Menu, X, ChevronDown, Moon, Sun } from 'lucide-react'
import { useCms } from '../../contexts/useCms'
import { categoryMenuItem } from '../../lib/productCategories'
import { useTheme } from '../../contexts/useTheme'

function isPrimaryNavItemActive(pathname, item) {
  if (item.path === '/products') {
    return pathname === '/products' || pathname.startsWith('/products/')
  }
  if (item.path === '/support' && item.children) {
    return pathname === '/support' || pathname.startsWith('/support/')
  }
  return pathname === item.path
}

function Header() {
  const { merged } = useCms()
  const { theme, toggleTheme } = useTheme()
  const site = merged.site || {}
  const navigation = merged.navigation || { primaryNav: [] }
  const menuItems = (navigation.primaryNav || []).map((item) => categoryMenuItem(item, merged.products))
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeMega, setActiveMega] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const openMega = (label) => {
    clearTimeout(timeoutRef.current)
    setActiveMega(label)
  }

  const closeMega = () => {
    timeoutRef.current = setTimeout(() => setActiveMega(null), 150)
  }

  return (
    <>
      <div className="warning-bar">
        <strong>{site.warningBold ?? 'WARNING:'}</strong>
        {site.warningText ??
          ' This product contains nicotine. Nicotine is an addictive chemical.'}
      </div>
      <header className="site-header" style={scrolled ? { borderBottomColor: 'rgba(255,255,255,0.06)' } : undefined}>
        <div className="header-inner container">
          <Link to="/" className="brand">
            <img
              src={site.headerLogo || '/images/topbar-logo.png'}
              alt={site.headerLogoAlt || 'TOPBAR'}
              className="brand-logo"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </Link>

          <nav className={`main-nav${mobileOpen ? ' open' : ''}`}>
            {menuItems.map((item) => (
              <div
                key={item.label}
                className="nav-item"
                onMouseEnter={() => item.children && openMega(item.label)}
                onMouseLeave={() => item.children && closeMega()}
              >
                <NavLink
                  to={item.path}
                  className={() =>
                    `nav-link${isPrimaryNavItemActive(pathname, item) ? ' active' : ''}`}
                  onClick={() => { setMobileOpen(false); setActiveMega(null) }}
                >
                  {item.label}
                  {item.children && <ChevronDown size={14} />}
                </NavLink>

                {item.children && activeMega === item.label && (
                  <div className="mega-menu" style={{ gridTemplateColumns: `repeat(${Math.min(item.children.length, 3)}, 1fr)` }}>
                    {item.children.map((section, sectionIndex) => (
                      <div key={section.title || `menu-section-${sectionIndex}`}>
                        {section.title ? <h4>{section.title}</h4> : null}
                        <ul>
                          {section.links.map((link) => (
                            <li key={link.label}>
                              <NavLink to={link.path} onClick={() => { setMobileOpen(false); setActiveMega(null) }}>
                                {link.label}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="header-actions">
            <button
              className="theme-switch"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              aria-pressed={theme === 'dark'}
            >
              <span className="theme-switch__track" aria-hidden>
                <span className={`theme-switch__thumb theme-switch__thumb--${theme}`} />
              </span>
              <span className="theme-switch__icon-wrap" aria-hidden>
                {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
              </span>
              <span className="theme-switch__label">{theme === 'dark' ? 'Dark' : 'Light'}</span>
            </button>
            <button
              className="menu-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
    </>
  )
}

export default Header


import { useState } from 'react'
import {
  Activity,
  BarChart3,
  ArrowDownUp,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Code2,
  Command,
  FileKey,
  Fingerprint,
  Home,
  LockKeyhole,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Zap,
} from 'lucide-react'
import './App.css'

import EncoderDecoder from './pages/EncoderDecoder'
import Encryption from './pages/Encryption'
import HashGenerator from './pages/HashGenerator'
import Decryption from './pages/Decryption'
import LearnCryptography from './pages/LearnCryptography'
import SettingsPage from './pages/Settings'
import BenchmarkPanel from './benchmark/components/BenchmarkPanel'
import FileEncryptionLab from './files/FileEncryptionLab'
import AnalysisLab from './analysis/AnalysisLab'

type Page =

  | 'Overview'
  | 'Encoder & Decoder'
  | 'Encryption'
  | 'Decryption'
  | 'Hash Generator'
  | 'Benchmark Lab'
  | 'Analysis Lab'
  | 'File Encryption'
  | 'Learn'
  | 'Settings'

const navigation = [
  { label: 'Overview', icon: Home },
  { label: 'Encoder & Decoder', icon: ArrowDownUp },
  { label: 'Encryption', icon: LockKeyhole },
  { label: 'Decryption', icon: FileKey },
  { label: 'Hash Generator', icon: Fingerprint },
  { label: 'Benchmark Lab', icon: Activity },
  { label: 'Analysis Lab', icon: BarChart3 },
  { label: 'File Encryption', icon: FileKey },
]

function App() {
  const [page, setPage] = useState<Page>('Overview')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
  return localStorage.getItem('cipherlab-theme') === 'light'
    ? 'light'
    : 'dark'
  })
  const [mobileMenu, setMobileMenu] = useState(false)
  const changeTheme = (nextTheme: 'dark' | 'light') => {
    setTheme(nextTheme)
    localStorage.setItem('cipherlab-theme', nextTheme)
  }
  const changePage = (nextPage: Page) => {
    setPage(nextPage)
    setMobileMenu(false)
  }

  return (
    <div className={`app-shell ${theme}`}>
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>
          <div>
            <h1>Cipher<span>Lab</span></h1>
            <p>CRYPTOGRAPHY TOOLKIT</p>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="section-label">WORKSPACE</p>
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                className={`nav-item ${page === item.label ? 'active' : ''}`}
                onClick={() => changePage(item.label as Page)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {page === item.label && <ChevronRight size={16} />}
              </button>
            )
          })}
        </div>

        <div className="sidebar-section">
          <p className="section-label">RESOURCES</p>
          <button
            className={`nav-item ${page === 'Learn' ? 'active' : ''}`}
            onClick={() => changePage('Learn')}
          >
            <BookOpen size={19} />
            <span>Learn Cryptography</span>
          </button>
          <button
            className={`nav-item ${page === 'Settings' ? 'active' : ''}`}
            onClick={() => changePage('Settings')}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="security-card">
            <ShieldCheck size={21} />
            <div>
              <strong>Privacy first</strong>
              <p>Your data stays yours.</p>
            </div>
          </div>
          <div className="version">CIPHERLAB v1.0.0 · BETA</div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle menu"
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={15} />
              <strong>{page}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="status-indicator">
              <span className="status-dot" />
              All systems operational
            </div>
            <button
              className="icon-button theme-button"
              onClick={() =>
                changeTheme(theme === 'dark' ? 'light' : 'dark')
              }
              aria-label="Toggle theme"
              title="Switch theme"
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </header>

        <div className="page-container">
          {page === 'Overview' ? (
            <>
              <section className="welcome-section">
                <div>
                  <div className="eyebrow">
                    <Zap size={14} /> YOUR CRYPTOGRAPHY WORKSPACE
                  </div>
                  <h2>Welcome to <span>CipherLab.</span></h2>
                  <p>
                    Encode, encrypt and protect your data with powerful
                    cryptographic tools.
                  </p>
                </div>
                <div className="welcome-decoration">
                  <ShieldCheck size={100} strokeWidth={1} />
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple"><Code2 /></div>
                  <div>
                    <p>Encoding tools</p>
                    <h3>10</h3>
                    <span>Available algorithms</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue"><LockKeyhole /></div>
                  <div>
                    <p>Encryption tools</p>
                    <h3>03</h3>
                    <span>Cryptographic methods planned</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><Fingerprint /></div>
                  <div>
                    <p>Hash algorithms</p>
                    <h3>03</h3>
                    <span>Digest algorithms planned</span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orange"><Activity /></div>
                  <div>
                    <p>System status</p>
                    <h3 className="operational">Online</h3>
                    <span>Application running locally</span>
                  </div>
                </div>
              </section>

              <section className="section-heading">
                <div>
                  <h3>Cryptography tools</h3>
                  <p>Choose a tool to get started.</p>
                </div>
                <span className="tool-count">04 CATEGORIES</span>
              </section>

              <section className="tools-grid">
                <button
                  className="tool-card"
                  onClick={() => changePage('Encoder & Decoder')}
                >
                  <div className="tool-icon purple"><ArrowDownUp /></div>
                  <span className="tool-tag">TEXT TRANSFORMATION</span>
                  <h3>Encoder & Decoder</h3>
                  <p>Convert text between Base64, Binary, Hexadecimal and more.</p>
                  <div className="tool-link">Explore tool <ArrowRight size={16} /></div>
                </button>

                <button
                  className="tool-card"
                  onClick={() => changePage('Encryption')}
                >
                  <div className="tool-icon blue"><LockKeyhole /></div>
                  <span className="tool-tag">DATA PROTECTION</span>
                  <h3>Encryption</h3>
                  <p>Protect your messages using modern cryptographic algorithms.</p>
                  <div className="tool-link">Explore tool <ArrowRight size={16} /></div>
                </button>

                <button
                  className="tool-card"
                  onClick={() => changePage('Decryption')}
                >
                  <div className="tool-icon green"><FileKey /></div>
                  <span className="tool-tag">DATA RECOVERY</span>
                  <h3>Decryption</h3>
                  <p>Decrypt protected messages using the correct key.</p>
                  <div className="tool-link">Explore tool <ArrowRight size={16} /></div>
                </button>

                <button
                  className="tool-card"
                  onClick={() => changePage('Hash Generator')}
                >
                  <div className="tool-icon orange"><Fingerprint /></div>
                  <span className="tool-tag">DATA INTEGRITY</span>
                  <h3>Hash Generator</h3>
                  <p>Generate SHA-256, SHA-384 and SHA-512 digests.</p>
                  <div className="tool-link">Explore tool <ArrowRight size={16} /></div>
                </button>

                <button
                  className="tool-card"
                  onClick={() => changePage('Analysis Lab')}
                >
                  <div className="tool-icon blue"><BarChart3 /></div>
                  <span className="tool-tag">DATA ANALYSIS</span>
                  <h3>Analysis Lab</h3>
                  <p>Inspect hashes, encodings, file integrity and byte distributions.</p>
                  <div className="tool-link">Explore tool <ArrowRight size={16} /></div>
                </button>

                <button
                  className="tool-card"
                  onClick={() => changePage('Benchmark Lab')}
                >
                  <div className="tool-icon purple"><Activity /></div>
                  <span className="tool-tag">PERFORMANCE ANALYSIS</span>
                  <h3>Benchmark Lab</h3>
                  <p>Measure cryptographic performance and compare algorithms.</p>
                  <div className="tool-link">Explore tool <ArrowRight size={16} /></div>
                </button>
              </section>

              <section className="bottom-grid">
                <div className="info-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Quick start</h3>
                      <p>New to CipherLab? Start here.</p>
                    </div>
                    <Command size={20} />
                  </div>
                  <div className="quick-item">
                    <span className="quick-number">01</span>
                    <div>
                      <strong>Choose an algorithm</strong>
                      <p>Select an encoding or cryptographic method.</p>
                    </div>
                  </div>
                  <div className="quick-item">
                    <span className="quick-number">02</span>
                    <div>
                      <strong>Enter your text</strong>
                      <p>Provide the message you want to process.</p>
                    </div>
                  </div>
                  <div className="quick-item">
                    <span className="quick-number">03</span>
                    <div>
                      <strong>Get your result</strong>
                      <p>Copy or download your processed output.</p>
                    </div>
                  </div>
                </div>

                <div className="info-panel about-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>About CipherLab</h3>
                      <p>Built for learning and security.</p>
                    </div>
                    <ShieldCheck size={21} />
                  </div>
                  <div className="about-illustration">
                    <ShieldCheck size={46} />
                    <span>ENCODE. ENCRYPT. PROTECT.</span>
                  </div>
                  <p className="about-description">
                    CipherLab is an educational cryptography toolkit.
                    Explore encoding, encryption and hashing in one place.
                  </p>
                  <button
                    className="learn-link"
                    onClick={() => changePage('Learn')}
                  >
                    Learn cryptography <ArrowRight size={15} />
                  </button>
                </div>
              </section>
            </>
        ) : page === 'Encoder & Decoder' ? (
          <EncoderDecoder />
        ) : page === 'Encryption' ? (
          <Encryption />
        ) : page === 'Hash Generator' ? (
          <HashGenerator />
        ) : page === 'Decryption' ? (
          <Decryption />
        ) : page === 'File Encryption' ? (
          <FileEncryptionLab />
        ) : page === 'Benchmark Lab' ? (
          <BenchmarkPanel />
        ) : page === 'Analysis Lab' ? (
          <AnalysisLab />
        ) : page === 'Learn' ? (
          <LearnCryptography />
        ) : page === 'Settings' ? (
          <SettingsPage theme={theme} onThemeChange={changeTheme} />
        ) : (
          <section className="placeholder-page">
              <div className="placeholder-icon"><Search size={30} /></div>
              <span className="eyebrow">CIPHERLAB WORKSPACE</span>
              <h2>{page}</h2>
              <p>
                This section is being developed. Its functionality will
                be implemented in the next development milestones.
              </p>
              <button
                className="primary-button"
                onClick={() => changePage('Overview')}
              >
                Back to overview <ArrowRight size={16} />
              </button>
            </section>
          )}

          <footer className="footer">
            <span>© 2026 CipherLab. Built for learning and security.</span>
            <span><ShieldCheck size={14} /> Privacy-first architecture</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App

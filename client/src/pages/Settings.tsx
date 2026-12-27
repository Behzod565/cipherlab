
import { useEffect, useState } from 'react'
import {
  Settings as SettingsIcon,
  Palette,
  ShieldCheck,
  Monitor,
  RotateCcw,
  Info,
  Check,
} from 'lucide-react'
import './Settings.css'

type Preferences = {
  compactMode: boolean
  showSecurityTips: boolean
}

const DEFAULT_PREFERENCES: Preferences = {
  compactMode: false,
  showSecurityTips: true,
}

function loadPreferences(): Preferences {
  try {
    const saved = localStorage.getItem('cipherlab-preferences')

    if (saved) {
      const parsed = JSON.parse(saved) as Partial<Preferences>

      return {
        compactMode: parsed.compactMode === true,
        showSecurityTips: parsed.showSecurityTips !== false,
    }
    }
  } catch {
    // Use defaults if saved preferences cannot be read.
  }

  return DEFAULT_PREFERENCES
}

interface SettingsProps {
  theme: 'dark' | 'light'
  onThemeChange: (theme: 'dark' | 'light') => void
}

export default function Settings({
  theme,
  onThemeChange,
}: SettingsProps) {
  const [preferences, setPreferences] =
    useState<Preferences>(loadPreferences)

  const [saved, setSaved] = useState(false)

  useEffect(() => {
    localStorage.setItem(
      'cipherlab-preferences',
      JSON.stringify(preferences),
    )

    document.documentElement.dataset.compact = String(
      preferences.compactMode,
    )

  }, [preferences])

  useEffect(() => {
    if (!saved) return

    const timeout = window.setTimeout(() => setSaved(false), 1500)
    return () => window.clearTimeout(timeout)
  }, [saved])

  function updatePreference<K extends keyof Preferences>(
    key: K,
    value: Preferences[K],
  ) {
    setSaved(true)
    setPreferences((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function resetPreferences() {
    setSaved(true)
    setPreferences(DEFAULT_PREFERENCES)
    onThemeChange('dark')
  }

  return (
    <div className="settings-page">
      <header className="settings-header">
        <div>
          <div className="settings-eyebrow">
            <SettingsIcon size={15} />
            APPLICATION
          </div>
          <h1>Settings</h1>
          <p>Customize your CipherLab experience.</p>
        </div>

        <div className="settings-save-status">
          {saved && (
            <>
              <Check size={15} />
              Preferences saved
            </>
          )}
        </div>
      </header>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Palette size={19} />
          <div>
            <h2>Appearance</h2>
            <p>Customize the application's appearance.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Color theme</strong>
            <span>Choose your preferred interface theme.</span>
          </div>

          <div className="settings-theme-options">
            <button
              className={theme === 'dark' ? 'active' : ''}
              onClick={() => onThemeChange('dark')}
            >
              <Monitor size={16} />
              Dark
            </button>

            <button
              className={theme === 'light' ? 'active' : ''}
              onClick={() => onThemeChange('light')}
            >
              <Palette size={16} />
              Light
            </button>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Compact interface</strong>
            <span>Use a more compact layout where supported.</span>
          </div>

          <input
            type="checkbox"
            checked={preferences.compactMode}
            onChange={(event) =>
              updatePreference('compactMode', event.target.checked)
            }
          />
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <ShieldCheck size={19} />
          <div>
            <h2>Security and privacy</h2>
            <p>Understand how CipherLab handles your data.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <strong>Security tips</strong>
            <span>Show educational security reminders.</span>
          </div>

          <input
            type="checkbox"
            checked={preferences.showSecurityTips}
            onChange={(event) =>
              updatePreference('showSecurityTips', event.target.checked)
            }
          />
        </div>
    {preferences.showSecurityTips && (    
        <div className="settings-security-note">
          <ShieldCheck size={20} />
          <div>

            <strong>Browser-based encryption</strong>
            <p>
              CipherLab uses the browser's Web Crypto API for AES
              encryption. Passwords are not stored by the encryption
              module. Avoid entering real sensitive information into
              an educational application that has not undergone a
              professional security audit.
            </p>
          </div>
        </div>
    )}
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <Info size={19} />
          <div>
            <h2>About CipherLab</h2>
            <p>Application information.</p>
          </div>
        </div>

        <div className="settings-about-row">
          <span>Application</span>
          <strong>CipherLab</strong>
        </div>

        <div className="settings-about-row">
          <span>Version</span>
          <strong>1.0.0</strong>
        </div>

        <div className="settings-about-row">
          <span>Technology</span>
          <strong>React + TypeScript + Vite</strong>
        </div>
      </section>

      <section className="settings-reset">
        <div>
          <h3>Reset preferences</h3>
          <p>Restore all settings to their default values.</p>
        </div>

        <button onClick={resetPreferences}>
          <RotateCcw size={15} />
          Reset settings
        </button>
      </section>
    </div>
  )
}

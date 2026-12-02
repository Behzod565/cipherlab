
import { useState } from 'react'
import {
  GraduationCap,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react'
import './LearnCryptography.css'

const lessons = [
  {
    title: 'Introduction to Cryptography',
    category: 'FUNDAMENTALS',
    description: 'Understand the foundations of protecting information.',
    content: [
      {
        heading: 'What is cryptography?',
        text: 'Cryptography is the study and practice of techniques that protect information by transforming it into forms that unauthorized people cannot understand.',
      },
      {
        heading: 'The three security goals',
        text: 'Confidentiality protects information from unauthorized access. Integrity ensures information has not been improperly modified. Authentication helps verify identities and the origin of information.',
      },
      {
        heading: 'Important terminology',
        text: 'Plaintext is readable information. Ciphertext is encrypted information. An encryption algorithm transforms plaintext into ciphertext using a key. Decryption reverses that transformation.',
      },
    ],
  },
  {
    title: 'Encoding vs Encryption vs Hashing',
    category: 'FUNDAMENTALS',
    description: 'Three different ways of transforming information.',
    content: [
      {
        heading: 'Encoding',
        text: 'Encoding changes the representation of information so systems can store or transmit it. Base64 is an example. Encoding does not provide confidentiality.',
      },
      {
        heading: 'Encryption',
        text: 'Encryption protects confidentiality by transforming plaintext into ciphertext using a key. Authorized users can decrypt it using the appropriate key.',
      },
      {
        heading: 'Hashing',
        text: 'Hashing produces a fixed-length digest from input data. Cryptographic hash functions are designed to make it computationally infeasible to recover the original input or find collisions.',
      },
    ],
  },
  {
    title: 'Symmetric Cryptography',
    category: 'ENCRYPTION',
    description: 'Learn how shared-secret encryption works.',
    content: [
      {
        heading: 'The central idea',
        text: 'Symmetric cryptography uses the same secret key for encryption and decryption. Both communicating parties must protect and securely share that key.',
      },
      {
        heading: 'AES',
        text: 'The Advanced Encryption Standard is a widely used symmetric block cipher. AES supports 128-bit, 192-bit and 256-bit keys.',
      },
      {
        heading: 'AES-GCM',
        text: 'Galois/Counter Mode provides authenticated encryption. It protects confidentiality and detects unauthorized modifications to ciphertext.',
      },
    ],
  },
  {
    title: 'Asymmetric Cryptography',
    category: 'ENCRYPTION',
    description: 'Understand public keys and private keys.',
    content: [
      {
        heading: 'Key pairs',
        text: 'Asymmetric cryptography uses a mathematically related public key and private key. The public key can be shared, while the private key must remain secret.',
      },
      {
        heading: 'RSA',
        text: 'RSA is an asymmetric cryptographic algorithm whose security is based on the difficulty of factoring sufficiently large integers.',
      },
      {
        heading: 'Elliptic Curve Cryptography',
        text: 'ECC uses mathematical structures called elliptic curves to provide public-key cryptographic systems. It can achieve strong security with relatively compact keys.',
      },
    ],
  },
  {
    title: 'Hashing and Digital Signatures',
    category: 'INTEGRITY',
    description: 'Study data integrity and digital authentication.',
    content: [
      {
        heading: 'Cryptographic hash functions',
        text: 'A cryptographic hash function maps arbitrary-length input to a fixed-length digest. SHA-256 is a commonly used example.',
      },
      {
        heading: 'Digital signatures',
        text: 'Digital signatures use private-key operations to provide evidence of authenticity and integrity. Verification is performed using the corresponding public key.',
      },
      {
        heading: 'Password storage',
        text: 'Passwords should not be stored as plain text or protected with a fast general-purpose hash alone. Dedicated password-hashing algorithms such as Argon2id, scrypt and bcrypt are designed for this purpose.',
      },
    ],
  },
  {
    title: 'Knowledge Assessment',
    category: 'PRACTICE',
    description: 'Check your understanding of cryptography.',
    content: [],
  },
]

const questions = [
  {
    question: 'Which technique provides confidentiality?',
    options: ['Base64 encoding', 'AES encryption', 'SHA-256 hashing', 'Hexadecimal encoding'],
    answer: 1,
    explanation: 'AES encryption protects confidentiality using a secret key.',
  },
  {
    question: 'What is the primary purpose of a cryptographic hash?',
    options: ['Recover plaintext', 'Compress files', 'Produce a fixed-length digest', 'Encrypt with a password'],
    answer: 2,
    explanation: 'A hash function produces a fixed-length digest from input data.',
  },
  {
    question: 'Which AES mode provides authenticated encryption?',
    options: ['ECB', 'CBC', 'GCM', 'None of these'],
    answer: 2,
    explanation: 'AES-GCM provides encryption and authentication.',
  },
  {
    question: 'Which key must remain secret in asymmetric cryptography?',
    options: ['Public key', 'Private key', 'Both public keys', 'Neither key'],
    answer: 1,
    explanation: 'The private key must be protected from unauthorized access.',
  },
  {
    question: 'Which is designed specifically for password hashing?',
    options: ['Base64', 'SHA-256 alone', 'Argon2id', 'ROT13'],
    answer: 2,
    explanation: 'Argon2id is a dedicated password-hashing algorithm.',
  },
]

function LearnCryptography() {
  const [activeLesson, setActiveLesson] = useState(0)
  const [completed, setCompleted] = useState<number[]>([])
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)

  const lesson = lessons[activeLesson]

  const markCompleted = () => {
    setCompleted((previous) =>
      previous.includes(activeLesson)
        ? previous
        : [...previous, activeLesson]
    )
  }

  const score = questions.filter(
    (question, index) => answers[index] === question.answer
  ).length

  const allAnswered = questions.every(
    (_, index) => answers[index] !== undefined
  )

  return (
    <main className="learn-page">
      <header className="learn-header">
        <div className="learn-eyebrow">
          <GraduationCap size={16} />
          CIPHERLAB ACADEMY
        </div>
        <h1>Learn Cryptography</h1>
        <p>
          Explore the mathematics, algorithms and principles behind
          modern information security.
        </p>
      </header>

      <section className="learn-progress">
        <div>
          <span>Learning progress</span>
          <strong>{completed.length} / {lessons.length} completed</strong>
        </div>
        <div className="learn-progress-track">
          <div
            className="learn-progress-fill"
            style={{
              width: `${(completed.length / lessons.length) * 100}%`,
            }}
          />
        </div>
      </section>

      <div className="learn-layout">
        <aside className="learn-sidebar">
          <h3>COURSE CONTENT</h3>

          {lessons.map((item, index) => (
            <button
              key={item.title}
              className={`learn-lesson-button ${
                activeLesson === index ? 'active' : ''
              }`}
              onClick={() => {
                setActiveLesson(index)
                setSubmitted(false)
              }}
            >
              <span className="learn-lesson-number">
                {completed.includes(index)
                  ? <CheckCircle2 size={17} />
                  : String(index + 1).padStart(2, '0')}
              </span>

              <span className="learn-lesson-title">{item.title}</span>

              <ChevronRight size={15} />
            </button>
          ))}
        </aside>

        <section className="learn-content">
          <div className="learn-content-category">
            {lesson.category}
          </div>

          <h2>{lesson.title}</h2>
          <p className="learn-description">{lesson.description}</p>

          {activeLesson !== 5 ? (
            <>
              <div className="learn-articles">
                {lesson.content.map((section, index) => (
                  <article className="learn-article" key={section.heading}>
                    <div className="learn-article-number">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <div>
                      <h3>{section.heading}</h3>
                      <p>{section.text}</p>
                    </div>
                  </article>
                ))}
              </div>

              <button
                className="learn-complete-button"
                onClick={markCompleted}
                disabled={completed.includes(activeLesson)}
              >
                <CheckCircle2 size={17} />
                {completed.includes(activeLesson)
                  ? 'Lesson completed'
                  : 'Mark lesson as completed'}
              </button>
            </>
          ) : (
            <div className="learn-quiz">
              {questions.map((question, index) => (
                <article className="learn-question" key={index}>
                  <h3>{index + 1}. {question.question}</h3>

                  <div className="learn-options">
                    {question.options.map((option, optionIndex) => (
                      <label
                        key={option}
                        className={`learn-option ${
                          answers[index] === optionIndex ? 'selected' : ''
                        } ${
                          submitted && optionIndex === question.answer
                            ? 'correct'
                            : ''
                        } ${
                          submitted &&
                          answers[index] === optionIndex &&
                          optionIndex !== question.answer
                            ? 'incorrect'
                            : ''
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${index}`}
                          checked={answers[index] === optionIndex}
                          disabled={submitted}
                          onChange={() =>
                            setAnswers((previous) => ({
                              ...previous,
                              [index]: optionIndex,
                            }))
                          }
                        />
                        {option}
                      </label>
                    ))}
                  </div>

                  {submitted && (
                    <p className="learn-explanation">
                      {question.explanation}
                    </p>
                  )}
                </article>
              ))}

              {!submitted ? (
                <button
                  className="learn-complete-button"
                  disabled={!allAnswered}
                  onClick={() => {
                    setSubmitted(true)
                    if (score === questions.length) {
                      setCompleted((previous) =>
                        previous.includes(5) ? previous : [...previous, 5]
                      )
                    }
                  }}
                >
                  Submit answers
                </button>
              ) : (
                <div className="learn-score">
                  <h3>Your score: {score} / {questions.length}</h3>
                  <p>
                    {score === questions.length
                      ? 'Excellent! You answered every question correctly.'
                      : 'Review the explanations and try again.'}
                  </p>
                  <button
                    onClick={() => {
                      setAnswers({})
                      setSubmitted(false)
                    }}
                  >
                    <RotateCcw size={15} />
                    Try again
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="learn-navigation">
            <span>
              Lesson {activeLesson + 1} of {lessons.length}
            </span>

            <button
              onClick={() => {
                setActiveLesson((previous) =>
                  Math.min(previous + 1, lessons.length - 1)
                )
                setSubmitted(false)
              }}
              disabled={activeLesson === lessons.length - 1}
            >
              Next lesson <ChevronRight size={16} />
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}

export default LearnCryptography

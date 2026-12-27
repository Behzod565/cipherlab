# CipherLab 🔐

**CipherLab** is a web-based cryptography and security analysis toolkit built with React, TypeScript, and the Web Crypto API.

It combines classical ciphers, modern cryptographic operations, encoding utilities, file encryption, performance benchmarking, and educational analysis tools in one interface.

## ✨ Features

### 1. Overview
A central dashboard providing access to CipherLab's cryptographic tools and features.

![CipherLab Overview](screenshots/overview/overview.png)

### 2. Encoder & Decoder
Encode and decode text using multiple formats and classical ciphers.

**Supported methods:**
- Base64
- Binary
- Hexadecimal
- HTML encoding
- URL encoding
- Caesar Cipher
- Atbash Cipher
- ROT13
- Vigenère Cipher
- Morse Code

![Encoder & Decoder](screenshots/encoder/encoder.png)

### 3. Encryption
Encrypt text using modern authenticated encryption.

**Features:**
- AES-256-GCM encryption
- Password-based key derivation
- Cryptographically secure random salt and IV generation
- Authenticated encryption

![Encryption](screenshots/encryption/encryption.png)

### 4. Decryption
Decrypt previously encrypted data using the corresponding password.

**Features:**
- AES-256-GCM decryption
- Authentication and integrity verification
- Incorrect-password rejection
- Unicode text support

![Decryption](screenshots/decryption/decryption.png)

### 5. Hash Generator
Generate cryptographic hashes from input text.

![Hash Generator](screenshots/hash-generator/hash-generator.png)
Generate cryptographic hashes from input text.

### 6. File Encryption
Encrypt and decrypt files while preserving their original contents.

**Features:**
- File encryption and decryption
- Password-based encryption
- File integrity protection
- Filename metadata handling
- Support for empty files

![File Encryption](screenshots/file-encryption/file-encryption.png)

### 7. Benchmark Lab
Evaluate the performance of cryptographic operations.

**Features:**
- AES-256-GCM encryption benchmarks
- AES-256-GCM decryption benchmarks
- SHA-256, SHA-384, and SHA-512 benchmarks
- Random generation benchmarks
- Execution-time measurements
- Throughput calculations
- Performance visualizations

Benchmark results depend on the hardware, browser, and execution environment.

![Benchmark Lab](screenshots/benchmark/benchmark.png)

### 8. Analysis Lab
A collection of tools for examining passwords, hashes, encodings, files, and random data.

**Tools:**

**Password Analyzer**
- Password length analysis
- Character-group detection
- Theoretical entropy estimation

**Hash Inspector**
- Hexadecimal hash inspection
- Common hash-format identification by length

**Encoding Detector**
- Base64 detection
- Hexadecimal detection
- Binary detection
- URL encoding detection

**File Integrity**
- SHA-256 file hashing
- Copy hash to clipboard
- Download checksum
- File size validation
- Clear selected file

**Randomness Analyzer**
- Shannon entropy calculation
- Byte-frequency analysis
- Randomness visualization

![Password Analyzer](screenshots/analysis/password-analyzer.png)

![Hash Inspector](screenshots/analysis/hash-inspector.png)

![Encoding Detector](screenshots/analysis/encoding-detector.png)

![File Integrity](screenshots/analysis/file-integrity.png)

Analysis results are educational indicators, not security certifications or guarantees.

### 9. Learn Cryptography
Explore educational content about cryptography and related concepts.

![Learn Cryptography](screenshots/learn-cybersecurity/learn-cryptography.png)

![Cryptography Lesson](screenshots/learn-cybersecurity/lesson.png)

### 10. Settings
Customize application preferences and appearance.

![Settings](screenshots/settings/settings.png)

## 🛠️ Technologies

- React 19
- TypeScript
- Vite
- CSS
- Web Crypto API
- Vitest
- ESLint

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/Behzod565/cipherlab.git
```

Navigate to the client directory:

```bash
cd cipherlab/client
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## 🧪 Testing

Run the automated test suite:

```bash
npm test
```

Build the production version:

```bash
npm run build
```

Run ESLint:

```bash
npm run lint
```

### Current Quality Checks

- 108 automated tests passing
- TypeScript compilation successful
- Production build successful
- ESLint checks passing

## 📁 Project Structure

```text
cipherlab/
├── client/
│   ├── src/
│   │   ├── algorithms/
│   │   │   ├── classical/
│   │   │   ├── encoding/
│   │   │   └── encryption/
│   │   ├── analysis/
│   │   ├── benchmark/
│   │   ├── files/
│   │   ├── services/
│   │   ├── pages/
│   │   └── assets/
│   ├── public/
│   └── package.json
├── screenshots/
│   ├── encoder/
│   ├── encryption/
│   ├── decryption/
│   ├── hash-generator/
│   ├── learn-cybersecurity/
│   └── settings/
├── .github/
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 🔒 Security

CipherLab uses the Web Crypto API for cryptographic operations.

Important considerations:

- AES-GCM provides authenticated encryption.
- Cryptographically secure random values are used for relevant cryptographic operations.
- Incorrect passwords and modified encrypted data are rejected by the encryption implementation.
- Password entropy estimates are theoretical and do not establish actual password security.
- Benchmark results are performance measurements, not cryptographic security evaluations.

**Disclaimer:** CipherLab is an educational and experimental project. It should not be treated as an independently audited cryptographic product or relied upon for sensitive production data without an appropriate security review.

## 👨‍💻 Author

**Behzod565**

GitHub: [@Behzod565](https://github.com/Behzod565)

Repository: [github.com/Behzod565/cipherlab](https://github.com/Behzod565/cipherlab)

## 📄 License

No license has been added yet. All rights remain with the copyright holder unless a license is subsequently provided.

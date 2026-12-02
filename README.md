# CipherLab 🔐

**CipherLab** is a web-based cryptography and text encoding toolkit built with React and TypeScript.

It provides a collection of classical ciphers, modern encryption tools, text encoding methods, hash generation, and educational cryptography resources.

## ✨ Features

### 1. Encoder & Decoder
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

![Encoder 1](screenshots/encoder/Screenshot%20From%202026-12-02%2016-16-49.png)

![Encoder 2](screenshots/encoder/Screenshot%20From%202026-12-02%2016-16-56.png)

![Encoder 3](screenshots/encoder/Screenshot%20From%202026-12-02%2016-17-05.png)

### 2. Encryption

- AES-256-GCM encryption
- Password-based key derivation
- Secure random salt and IV generation

![Encryption 1](screenshots/encryption/Screenshot%20From%202026-12-02%2016-17-21.png)

![Encryption 2](screenshots/encryption/Screenshot%20From%202026-12-02%2016-17-31.png)

### 3. Decryption

Decrypt previously encrypted text using the corresponding password and encrypted data.

![Decryption](screenshots/decryption/Screenshot%20From%202026-12-02%2016-17-42.png)

### 4. Hash Generator

Generate cryptographic hashes from input text.

![Hash Generator 1](screenshots/hash-generator/Screenshot%20From%202026-12-02%2016-17-54.png)

![Hash Generator 2](screenshots/hash-generator/Screenshot%20From%202026-12-02%2016-17-57.png)

### 5. Learn Cryptography

Explore educational content about cryptography and related concepts.

![Learn Cryptography 1](screenshots/learn-cybersecurity/Screenshot%20From%202026-12-02%2016-18-03.png)

![Learn Cryptography 2](screenshots/learn-cybersecurity/Screenshot%20From%202026-12-02%2016-18-06.png)

### 6. Settings

Customize application preferences and appearance.

![Settings 1](screenshots/settings/Screenshot%20From%202026-12-02%2016-18-14.png)

![Settings 2](screenshots/settings/Screenshot%20From%202026-12-02%2016-18-17.png)

## 🛠️ Technologies

- React
- TypeScript
- Vite
- CSS
- Web Crypto API

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm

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

## 📁 Project Structure

```text
cipherlab/
├── client/
│   ├── src/
│   │   ├── algorithms/
│   │   │   ├── classical/
│   │   │   ├── encoding/
│   │   │   └── encryption/
│   │   ├── pages/
│   │   └── assets/
│   └── package.json
├── screenshots/
│   ├── encoder/
│   ├── encryption/
│   ├── decryption/
│   ├── hash-generator/
│   ├── learn-cybersecurity/
│   └── settings/
├── .gitignore
├── package.json
└── README.md
```

## 🔒 Security

CipherLab uses the Web Crypto API for cryptographic operations.

This project is intended for educational purposes. Users should independently evaluate security requirements before relying on any cryptographic implementation for sensitive data.

## 👨‍💻 Author

**Behzod565**

GitHub: [@Behzod565](https://github.com/Behzod565)

## 📄 License

No license has been added yet.

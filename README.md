# Paper to Podcast 🎧

![Paper to Podcast Banner](banner.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.8+](https://img.shields.io/badge/python-3.8+-blue.svg)](https://www.python.org/downloads/)
[![Node.js](https://img.shields.io/badge/node-v14+-green.svg)](https://nodejs.org/)

> **"I love reading, but time is a thief. I built this because free TTS sounds robotic, and high-quality ones are too expensive. Now, I turn PDFs into podcasts."**

---

## 🌟 Why Paper to Podcast?

Most PDF readers sound like a computer from 1995. This project uses **Neural Speech Synthesis** and **Tailored AI Summarization** to create an experience that feels like you're listening to a curated podcast episode.

---

## 🛠️ Choose Your Journey

This project offers two distinct ways to transform your documents. Pick the one that fits your workflow:

### 🛤️ Path 1: The Fast & Lightweight CLI (Python)
**Best for:** Developers, power users, and anyone who wants to convert files in bulk without a browser.

1.  **Prepare your environment**:
    ```cmd
    python -m venv venv
    venv\Scripts\activate  # Windows
    source venv/bin/activate  # Mac/Linux
    ```
2.  **Install tools**:
    ```cmd
    pip install -r requirements.txt
    ```
3.  **Run**: Just double-click `run_conversion.bat` or run `python convert.py`.
    *   **Interactive Menu**: Select any PDF in the folder.
    *   **Smart Indexing**: Generates NLP-powered bullet points before audio.

---

### � Path 2: The Visual Web Experience (React + Gemini AI)
**Best for:** Users who want a beautiful UI, drag-and-drop uploads, and advanced AI-generated transcripts.

1.  **Install Node dependencies**:
    ```cmd
    npm install
    ```
2.  **Add your AI brain**:
    Rename `.env.example` to `.env` and add your **Google Gemini API Key**.
3.  **Launch**:
    ```cmd
    npm run dev
    ```
    *   **Visual Interface**: Drag images or PDFs directly into the browser.
    *   **Live Transcript**: Read along as the AI narrates your document.

---

## 📁 Project Map

*   `convert.py` - The engine for the Python CLI path.
*   `App.tsx` - The soul of the Web Application.
*   `run_conversion.bat` - One-click shortcut for Python users.
*   `banner.png` - Making this repo look professional (Yes, this works on GitHub!).

---

## � How to Contribute

This repo is structured to be a complete project. 
1.  **Clone** it to your machine.
2.  **Personalize**: Edit `convert.py` to change the voice (e.g., `en-GB-SoniaNeural`).
3.  **Push**: Share your own version on GitHub!

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).

---
*Created with ❤️ to help you learn faster.*
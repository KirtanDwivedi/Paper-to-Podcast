import asyncio
import edge_tts
from pypdf import PdfReader
import re
import os
import sys

# Summarization imports
try:
    from sumy.parsers.plaintext import PlaintextParser
    from sumy.nlp.tokenizers import Tokenizer
    from sumy.summarizers.lsa import LsaSummarizer as Summarizer
    from sumy.nlp.stemmers import Stemmer
    from sumy.utils import get_stop_words
    import nltk
except ImportError:
    print("Missing 'sumy' or 'nltk'. Please run: pip install -r requirements.txt")
    sys.exit(1)

# Ensure NLTK data is available
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)

VOICE = "en-US-GuyNeural"
LANGUAGE = "english"

def list_pdfs():
    files = [f for f in os.listdir('.') if f.lower().endswith('.pdf')]
    return files

def extract_text(pdf_path):
    print(f"\n[+] Extracting text from '{pdf_path}'...")
    try:
        reader = PdfReader(pdf_path)
        full_text = ""
        total_pages = len(reader.pages)
        
        for i, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                # Basic header/footer cleaning
                lines = text.split('\n')
                cleaned_lines = [l for l in lines if not l.strip().isdigit()]
                full_text += " ".join(cleaned_lines) + " "
        
        clean_text = re.sub(r'\s+', ' ', full_text).strip()
        print(f"    - Extracted {len(clean_text)} characters from {total_pages} pages.")
        return clean_text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return None

def summarize_text(text, sentences_count=5):
    print(f"\n[+] Generating {sentences_count}-bullet point summary...")
    parser = PlaintextParser.from_string(text, Tokenizer(LANGUAGE))
    stemmer = Stemmer(LANGUAGE)
    summarizer = Summarizer(stemmer)
    summarizer.stop_words = get_stop_words(LANGUAGE)

    summary_sentences = []
    print("\n--- SUMMARY INDEX ---")
    for sentence in summarizer(parser.document, sentences_count):
        print(f" • {sentence}")
        summary_sentences.append(str(sentence))
    print("---------------------\n")
    return " ".join(summary_sentences)

async def generate_audio(text, output_file):
    print(f"[+] Generating audio: {output_file}...")
    communicate = edge_tts.Communicate(text, VOICE)
    await communicate.save(output_file)
    print(f"    - Audio saved successfully!")

def main():
    print("=== PDF to Audio & Indexer ===\n")
    
    pdfs = list_pdfs()
    if not pdfs:
        print("No PDF files found in the current folder.")
        return

    print("Available PDFs:")
    for idx, f in enumerate(pdfs):
        print(f"  {idx + 1}. {f}")
    
    try:
        selection = input("\nSelect a PDF number (or 0 to exit): ")
        if not selection.isdigit():
            print("Invalid input.")
            return
        
        idx = int(selection) - 1
        if idx == -1:
            print("Exiting.")
            return
        if idx < 0 or idx >= len(pdfs):
            print("Selection out of range.")
            return
        
        target_pdf = pdfs[idx]
        output_mp3 = os.path.splitext(target_pdf)[0] + ".mp3"
        
        # 1. Extract
        text = extract_text(target_pdf)
        if not text:
            return

        # 2. Summarize (The "Index" feature)
        # We can speak just the summary or the full text. 
        # The user asked for an "index where anyone could load... and get bullet points".
        # We'll show the bullet points.
        summarize_text(text, sentences_count=7)

        # 3. Audio
        # User said "making an audio file... including all details". 
        # So we convert the FULL TEXT to audio, but we displayed the summary as an index.
        confirm = input(f"Generate full audio podcast ({output_mp3})? [Y/n]: ").strip().lower()
        if confirm in ('', 'y', 'yes'):
            asyncio.run(generate_audio(text, output_mp3))
        else:
            print("Skipping audio generation.")

    except KeyboardInterrupt:
        print("\nCancelled.")
    except Exception as e:
        print(f"\nError: {e}")

if __name__ == "__main__":
    main()

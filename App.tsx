import React, { useState, useRef } from 'react';
import { Upload, FileText, Play, Download, Loader2, Printer, Mic } from 'lucide-react';
import { fileToGenerativePart, downloadBlob } from './utils/fileUtils';
import { generateTranscriptFromImages, generateAudioFromText } from './services/geminiService';

type ProcessingStatus = 'idle' | 'analyzing' | 'generating_audio' | 'complete' | 'error';

const App: React.FC = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [status, setStatus] = useState<ProcessingStatus>('idle');
    const [transcript, setTranscript] = useState<string>('');
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [errorMsg, setErrorMsg] = useState<string>('');

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
            // Reset state on new upload
            setStatus('idle');
            setTranscript('');
            setAudioBlob(null);
            setErrorMsg('');
        }
    };

    const processContent = async () => {
        if (files.length === 0) return;

        setStatus('analyzing');
        setErrorMsg('');

        try {
            // 1. Convert files to Gemini Parts (preserves MIME type)
            const parts = await Promise.all(files.map(fileToGenerativePart));

            // 2. Generate Transcript
            const generatedTranscript = await generateTranscriptFromImages(parts);
            setTranscript(generatedTranscript);

            // 3. Generate Audio
            setStatus('generating_audio');
            const audio = await generateAudioFromText(generatedTranscript);
            setAudioBlob(audio);

            setStatus('complete');
        } catch (err: any) {
            console.error(err);
            setStatus('error');
            setErrorMsg(err.message || "An unexpected error occurred.");
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen flex flex-col items-center py-10 px-4 max-w-4xl mx-auto">

            {/* Printable Section (Hidden in Screen) */}
            <div className="print-only w-full">
                <h1 className="text-2xl font-bold mb-4">Transcript</h1>
                <div className="whitespace-pre-wrap text-sm leading-relaxed font-serif text-black">
                    {transcript}
                </div>
            </div>

            {/* Screen UI */}
            <div className="no-print w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100">

                {/* Header */}
                <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 mb-4">
                        <Mic size={32} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Paper to Podcast</h1>
                    <p className="text-gray-500 max-w-lg mx-auto">
                        Upload pages from "Cracking the Coding Interview" (or any tech book) to generate a fast-paced learning audio summary and transcript.
                    </p>
                </div>

                {/* Upload Section */}
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`
            border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors
            ${files.length > 0 ? 'border-indigo-300 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}
          `}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        multiple
                        accept="image/*,application/pdf"
                    />

                    <div className="flex flex-col items-center space-y-4">
                        <Upload className={files.length > 0 ? 'text-indigo-600' : 'text-gray-400'} size={40} />
                        <div className="space-y-1">
                            <p className="font-medium text-gray-900">
                                {files.length > 0
                                    ? `${files.length} file(s) selected`
                                    : "Click to upload book pages"}
                            </p>
                            <p className="text-sm text-gray-500">
                                {files.length > 0 ? "Click to change" : "Supports Images (PNG, JPG) and PDF"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Action Button */}
                {files.length > 0 && status !== 'complete' && status !== 'analyzing' && status !== 'generating_audio' && (
                    <button
                        onClick={processContent}
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-lg shadow-md transition-transform active:scale-[0.99] flex items-center justify-center gap-2"
                    >
                        <Play size={20} fill="currentColor" />
                        Generate Podcast & Transcript
                    </button>
                )}

                {/* Loading State */}
                {(status === 'analyzing' || status === 'generating_audio') && (
                    <div className="flex flex-col items-center py-8 space-y-4">
                        <Loader2 className="animate-spin text-indigo-600" size={32} />
                        <p className="text-gray-600 font-medium">
                            {status === 'analyzing' ? "Analyzing text & writing script..." : "Synthesizing audio..."}
                        </p>
                    </div>
                )}

                {/* Error State */}
                {status === 'error' && (
                    <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
                        <strong>Error:</strong> {errorMsg}
                    </div>
                )}

                {/* Results Section */}
                {status === 'complete' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

                        {/* Audio Player */}
                        {audioBlob && (
                            <div className="bg-gray-900 text-white p-6 rounded-xl shadow-xl">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-semibold text-lg flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                        Podcast Audio
                                    </h3>
                                    <button
                                        onClick={() => downloadBlob(audioBlob, 'podcast-summary.wav')}
                                        className="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-full flex items-center gap-1 transition-colors"
                                    >
                                        <Download size={12} /> Download .wav
                                    </button>
                                </div>
                                <audio
                                    controls
                                    src={window.URL.createObjectURL(audioBlob)}
                                    className="w-full h-10 accent-indigo-500"
                                />
                            </div>
                        )}

                        {/* Transcript Preview & Actions */}
                        <div className="border rounded-xl overflow-hidden bg-white shadow-sm">
                            <div className="bg-gray-50 px-6 py-4 border-b flex justify-between items-center">
                                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                    <FileText size={18} />
                                    Transcript
                                </h3>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handlePrint}
                                        className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border rounded hover:bg-gray-50 transition-colors"
                                    >
                                        <Printer size={14} />
                                        Save as PDF
                                    </button>
                                </div>
                            </div>
                            <div className="p-6 max-h-96 overflow-y-auto bg-gray-50/50">
                                <p className="whitespace-pre-wrap text-gray-700 leading-relaxed font-serif">
                                    {transcript}
                                </p>
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
};

export default App;

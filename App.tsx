import React, { useState, useCallback, useRef } from 'react';
import { AppStatus, ProcessingOptions } from './types';
import { generateProfessionalHeadshot } from './services/geminiService';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<ProcessingOptions>({ style: 'corporate' });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File size too large. Please upload an image under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setOriginalImage(result);
        setGeneratedImage(null);
        setStatus(AppStatus.IDLE);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!originalImage) return;

    setStatus(AppStatus.PROCESSING);
    setError(null);

    try {
      const result = await generateProfessionalHeadshot(originalImage, options.style, options.customInstructions);
      setGeneratedImage(result);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      setError(err.message || "Failed to generate image. Please try again.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `prolink-headshot-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setStatus(AppStatus.IDLE);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900 pb-20">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">ProLink<span className="text-blue-600">AI</span></span>
            </div>
            <div className="flex items-center">
              <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                v1.0 Beta
              </span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
            Look <span className="text-blue-600">Smart</span> on LinkedIn.
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Transform your casual selfies into professional, corporate-ready headshots instantly using advanced Gemini AI. No photo studio required.
          </p>
        </div>

        {/* Main Content Area */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px]">
            
            {/* Left Panel: Input */}
            <div className="p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">1</span>
                <h3 className="text-lg font-bold text-slate-800">Upload your Selfie</h3>
              </div>

              <div className="flex-1 flex flex-col justify-center">
                {!originalImage ? (
                  <div 
                    className="border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 hover:border-blue-400 transition-colors h-full min-h-[300px]"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="bg-blue-50 p-4 rounded-full mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-blue-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                      </svg>
                    </div>
                    <p className="text-lg font-semibold text-slate-700">Click to upload image</p>
                    <p className="text-sm text-slate-500 mt-2">JPEG or PNG, max 5MB</p>
                    <p className="text-xs text-slate-400 mt-4 max-w-xs">Tip: Use good lighting and face the camera directly for best results.</p>
                    <input 
                      type="file" 
                      accept="image/*" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleFileSelect}
                    />
                  </div>
                ) : (
                  <div className="relative group rounded-2xl overflow-hidden shadow-lg h-full max-h-[500px]">
                    <img 
                      src={originalImage} 
                      alt="Original" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <Button variant="secondary" onClick={handleReset}>
                          Change Photo
                       </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel: Controls & Output */}
            <div className="p-8 lg:p-12 bg-slate-50/50 flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                 <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">2</span>
                 <h3 className="text-lg font-bold text-slate-800">Customize & Generate</h3>
              </div>
              
              <div className="flex-1 flex flex-col">
                {/* Configuration Options */}
                <div className="space-y-6 mb-8">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">Professional Style</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['corporate', 'startup', 'executive'] as const).map((style) => (
                        <button
                          key={style}
                          onClick={() => setOptions(prev => ({ ...prev, style }))}
                          className={`
                            py-3 px-2 rounded-xl text-sm font-medium border transition-all
                            ${options.style === style 
                              ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-200' 
                              : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50/30'
                            }
                          `}
                        >
                          {style.charAt(0).toUpperCase() + style.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">
                      Custom Instructions <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      value={options.customInstructions || ''}
                      onChange={(e) => setOptions(prev => ({ ...prev, customInstructions: e.target.value }))}
                      placeholder="E.g. I want to wear a red tie, or make the background a library..."
                      className="w-full rounded-xl border-slate-200 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50 text-sm p-3"
                      rows={3}
                    />
                  </div>
                </div>

                {/* Status or Result */}
                <div className="mt-auto">
                  {status === AppStatus.PROCESSING ? (
                     <div className="bg-white rounded-xl p-8 border border-slate-100 shadow-sm text-center">
                        <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <h4 className="text-lg font-semibold text-slate-800">Polishing your look...</h4>
                        <p className="text-slate-500 text-sm mt-1">AI is adjusting lighting, outfit, and background.</p>
                     </div>
                  ) : status === AppStatus.SUCCESS && generatedImage ? (
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-slate-100">
                        <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" />
                      </div>
                      <Button onClick={handleDownload} className="w-full justify-center">
                        Download HD Image
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      onClick={handleGenerate} 
                      disabled={!originalImage}
                      className="w-full justify-center py-4 text-lg"
                    >
                      Generate Headshot
                    </Button>
                  )}

                  {error && (
                    <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100 flex items-start gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Smart Enhancements</h3>
              <p className="text-slate-500 text-sm leading-relaxed">AI intelligently adjusts lighting and skin tone while keeping your face recognizable.</p>
           </div>
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Corporate Attire</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Automatically dresses you in a variety of professional suits or smart casual wear.</p>
           </div>
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Premium Backgrounds</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Replaces cluttered backgrounds with sleek, blurred office environments.</p>
           </div>
        </div>

        <footer className="mt-20 pt-8 border-t border-slate-200 text-center text-slate-400 text-sm mb-10">
          <p>© {new Date().getFullYear()} ProLink AI. Powered by Google Gemini.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
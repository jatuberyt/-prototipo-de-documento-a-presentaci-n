import React, { useState } from 'react';
import { generateProImage } from '../services/geminiService';
import { ImageSize } from '../types';
import { ImageIcon, Sparkles, Loader2, Download } from 'lucide-react';

const ImageStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>('1K');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const result = await generateProImage(prompt, size);
      setImageUrl(result);
    } catch (error) {
      console.error(error);
      alert('Image generation failed. Ensure prompt is valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Sidebar Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-pink-100 rounded-lg">
                <Sparkles className="w-5 h-5 text-pink-600" />
              </div>
              <h2 className="font-bold text-slate-800">Nano Banana Pro</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A futuristic city made of crystal..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-pink-500 transition-all min-h-[120px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">Resolution</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`py-2 rounded-lg text-sm font-medium transition-all ${
                        size === s 
                        ? 'bg-slate-800 text-white shadow-md' 
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={!prompt || loading}
                className="w-full py-4 bg-pink-600 text-white rounded-xl font-bold hover:bg-pink-700 disabled:opacity-50 shadow-lg shadow-pink-200 flex justify-center items-center"
              >
                {loading ? <Loader2 className="animate-spin" /> : 'Generate'}
              </button>
            </div>
          </div>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-2">
           <div className={`w-full h-[600px] rounded-2xl border border-slate-200 bg-slate-100 flex items-center justify-center relative overflow-hidden group ${!imageUrl ? 'border-dashed' : 'bg-white shadow-2xl'}`}>
              
              {!imageUrl && !loading && (
                <div className="text-center text-slate-400">
                  <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <p>Enter a prompt to generate high-fidelity art</p>
                </div>
              )}

              {loading && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                  <Loader2 className="w-12 h-12 text-pink-600 animate-spin mb-4" />
                  <p className="text-pink-600 font-medium animate-pulse">Designing...</p>
                </div>
              )}

              {imageUrl && (
                <>
                  <img src={imageUrl} alt="Generated" className="w-full h-full object-contain" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <a 
                      href={imageUrl} 
                      download={`gemini-gen-${Date.now()}.png`}
                      className="inline-flex items-center px-4 py-2 bg-white text-slate-900 rounded-lg font-medium hover:bg-slate-100"
                    >
                      <Download className="w-4 h-4 mr-2" /> Save Image
                    </a>
                  </div>
                </>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;
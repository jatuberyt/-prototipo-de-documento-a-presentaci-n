import React, { useState } from 'react';
import { generateVeoVideo } from '../services/geminiService';
import { AspectRatio } from '../types';
import { Upload, Film, Loader2, PlayCircle, AlertTriangle } from 'lucide-react';

const VeoStudio: React.FC = () => {
  const [image, setImage] = useState<{ base64: string, mime: string } | null>(null);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Strip prefix for API
        const base64 = result.split(',')[1];
        setImage({ base64, mime: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const url = await generateVeoVideo(prompt, image.base64, image.mime, aspectRatio);
      setVideoUrl(url);
    } catch (error) {
      console.error(error);
      alert('Video generation failed. Ensure you have selected a Paid API Key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-gradient-to-r from-purple-50 to-white">
          <div className="flex items-center gap-3 mb-2">
            <Film className="w-8 h-8 text-purple-600" />
            <h2 className="text-2xl font-bold text-slate-800">Veo Animation Studio</h2>
          </div>
          <p className="text-slate-600">Bring your images to life with Veo 3.1. Requires a Paid API Key.</p>
        </div>

        <div className="p-8 grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            {/* Input Section */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">1. Upload Source Image</label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-purple-200 border-dashed rounded-xl cursor-pointer bg-purple-50 hover:bg-purple-100 transition-colors">
                  {image ? (
                    <img src={`data:${image.mime};base64,${image.base64}`} alt="Preview" className="h-full w-full object-contain rounded-xl" />
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 text-purple-400 mb-2" />
                      <p className="text-sm text-slate-500">Click to upload image</p>
                    </div>
                  )}
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">2. Animation Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A cinematic drone shot moving forward..."
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                rows={3}
              />
            </div>

            <div>
               <label className="block text-sm font-medium text-slate-700 mb-2">3. Output Settings</label>
               <select 
                 value={aspectRatio}
                 onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                 className="w-full px-4 py-2 rounded-lg border border-slate-300"
               >
                 <option value="16:9">Landscape (16:9)</option>
                 <option value="9:16">Portrait (9:16)</option>
               </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!image || loading}
              className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center shadow-lg shadow-purple-200"
            >
              {loading ? <Loader2 className="animate-spin mr-2" /> : <PlayCircle className="mr-2" />}
              {loading ? 'Generating Video (this takes time)...' : 'Generate Video'}
            </button>
            
            <div className="flex items-start p-3 bg-yellow-50 rounded-lg text-xs text-yellow-800">
               <AlertTriangle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
               <p>Generating video takes a minute. You will be prompted to select a paid Google Cloud project via the API Key selector.</p>
            </div>
          </div>

          <div className="bg-slate-900 rounded-xl flex items-center justify-center min-h-[300px] overflow-hidden relative">
            {videoUrl ? (
               <video controls autoPlay loop className="w-full h-full object-contain">
                 <source src={videoUrl} type="video/mp4" />
               </video>
            ) : (
              <div className="text-slate-500 flex flex-col items-center">
                <Film className="w-12 h-12 mb-2 opacity-20" />
                <p>Output Preview</p>
              </div>
            )}
            {loading && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center flex-col text-white">
                <Loader2 className="w-10 h-10 animate-spin mb-4 text-purple-500" />
                <p className="animate-pulse">Veo is dreaming...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VeoStudio;
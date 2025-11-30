import React, { useState, useEffect, useCallback } from 'react';
import { SlideData } from '../types';
import { generateSlidesContent } from '../services/geminiService';
import { createPresentationBlob, convertToFormat } from '../services/pptxService';
import { FileUp, FileType, Download, Loader2, Play, Maximize2, X, ChevronLeft, ChevronRight, Languages, Circle, PieChart, BarChart2, Calendar, Hash } from 'lucide-react';

const PresentationBuilder: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  
  // Preview State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const processFile = async () => {
    if (!file) return;

    setLoading(true);
    setProcessingStatus(language === 'es' ? 'Leyendo documento...' : 'Reading document...');

    try {
      let textContent = "";
      if (file.type === "text/plain") {
        textContent = await file.text();
      } else {
        setProcessingStatus(language === 'es' ? 'Extrayendo texto (Simulado)...' : 'Extracting text (Simulated for .docx)...');
        await new Promise(r => setTimeout(r, 1000));
        textContent = `
          This is a simulated extraction from ${file.name}. 
          
          Financial Growth Projection:
          Year 1: 5000 USD
          Year 2: 12000 USD
          Year 3: 25000 USD
          Year 4: 45000 USD
          
          Market Share Analysis:
          Our Product: 45%
          Competitor A: 30%
          Competitor B: 15%
          Others: 10%

          Key Milestones:
          2022: Company Founded
          2023: First Product Launch
          2024: Series A Funding
          2025: Global Expansion
          
          Core Stats:
          Customer Satisfaction: 98%
          Uptime: 99.9%
          User Base: 1M+
          Countries: 50+
        `;
      }

      setProcessingStatus(language === 'es' ? 'Analizando datos con Gemini 2.5...' : 'Analyzing data with Gemini 2.5...');
      const generatedSlides = await generateSlidesContent(textContent, language);
      setSlides(generatedSlides);

    } catch (error) {
      console.error(error);
      alert('Error processing document');
    } finally {
      setLoading(false);
      setProcessingStatus('');
    }
  };

  const handleDownload = async (format: 'pptx' | 'odp' | 'pdf') => {
    if (slides.length === 0) return;
    
    setLoading(true);
    setProcessingStatus(language === 'es' ? `Preparando ${format.toUpperCase()}...` : `Preparing ${format.toUpperCase()}...`);

    try {
      const pptxBlob = await createPresentationBlob(slides);
      let fileBlob = pptxBlob;
      let extension = 'pptx';

      if (format === 'pptx') {
        fileBlob = pptxBlob;
        extension = 'pptx';
      } else {
        // Pass slides data to enable client-side PDF generation if format is pdf
        fileBlob = await convertToFormat(pptxBlob, format, slides);
        extension = format;
      }

      const url = URL.createObjectURL(fileBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `presentation_${language}.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
    } catch (e) {
      console.error(e);
      alert(language === 'es' ? 'Fallo al exportar' : 'Export failed');
    } finally {
      setLoading(false);
      setProcessingStatus('');
    }
  };

  // Preview Logic
  const openPreview = () => {
    setCurrentSlideIndex(0);
    setIsPreviewOpen(true);
  };

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPreviewOpen) return;
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape') setIsPreviewOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPreviewOpen, nextSlide, prevSlide]);

  // --- VISUALIZATION COMPONENTS ---

  const RenderVisual = ({ type, data }: { type: string, data: any }) => {
    if (!data) return null;

    // 1. Bar Chart (CSS Width)
    if (type === 'bar_chart') {
      const maxVal = Math.max(...(data.values || [100]));
      return (
        <div className="w-full bg-zinc-800/50 p-6 rounded-2xl border border-zinc-700 shadow-xl">
          <h4 className="text-zinc-400 text-sm font-bold uppercase tracking-widest mb-6">{data.label || 'Data Analysis'}</h4>
          <div className="space-y-4">
            {data.labels?.map((label: string, i: number) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-zinc-300 text-sm w-24 text-right font-medium truncate">{label}</span>
                <div className="flex-1 h-8 bg-zinc-700/50 rounded-md overflow-hidden relative">
                  <div 
                    className="h-full bg-green-500 shadow-[0_0_15px_rgba(74,222,128,0.3)] transition-all duration-1000 ease-out flex items-center justify-end px-2"
                    style={{ width: `${(data.values[i] / maxVal) * 100}%` }}
                  >
                    <span className="text-xs font-bold text-zinc-900">{data.values[i]}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // 2. Pie/Donut Chart (CSS Conic Gradient)
    if (type === 'pie_chart') {
      // Calculate conic gradient string
      let gradientString = '';
      let currentDeg = 0;
      const total = data.values.reduce((a:number, b:number) => a + b, 0);
      const colors = ['#4ADE80', '#22c55e', '#16a34a', '#15803d', '#14532d'];

      data.values.forEach((val: number, i: number) => {
        const deg = (val / total) * 360;
        gradientString += `${colors[i % colors.length]} ${currentDeg}deg ${currentDeg + deg}deg, `;
        currentDeg += deg;
      });
      gradientString = gradientString.slice(0, -2); // remove last comma

      return (
        <div className="flex flex-col md:flex-row items-center justify-around bg-zinc-800/50 p-6 rounded-2xl border border-zinc-700 shadow-xl gap-8">
          <div className="relative w-48 h-48 rounded-full shadow-2xl" style={{ background: `conic-gradient(${gradientString})` }}>
             {/* Inner circle for Donut effect */}
             <div className="absolute inset-4 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800">
                <PieChart className="w-8 h-8 text-green-500/50" />
             </div>
          </div>
          <div className="space-y-3">
             {data.labels?.map((label: string, i: number) => (
               <div key={i} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[i % colors.length] }}></div>
                  <span className="text-zinc-300 font-medium">{label}</span>
                  <span className="text-zinc-500 text-sm">({Math.round((data.values[i]/total)*100)}%)</span>
               </div>
             ))}
          </div>
        </div>
      );
    }

    // 3. Hero Metrics (Grid & Big Typography)
    if (type === 'stat_grid' && data.stats) {
      return (
        <div className="grid grid-cols-2 gap-4 w-full">
          {data.stats.map((stat: any, i: number) => (
            <div key={i} className="bg-zinc-800/40 p-5 rounded-2xl border border-zinc-700/50 hover:border-green-500/30 transition-colors group">
              <div className="text-sm text-green-400 font-bold uppercase tracking-wider mb-1 opacity-80">{stat.label}</div>
              <div className="text-4xl font-bold text-white mb-1 group-hover:scale-105 transition-transform origin-left">{stat.value}</div>
              <div className="text-xs text-zinc-500">{stat.subtext}</div>
            </div>
          ))}
        </div>
      );
    }

    // 4. Timeline (Vertical Flex + Borders)
    if (type === 'timeline' && data.timelineEvents) {
      return (
        <div className="bg-zinc-800/30 p-6 rounded-2xl border border-zinc-700 w-full">
          <div className="space-y-0">
             {data.timelineEvents.map((item: any, i: number) => (
               <div key={i} className="flex gap-4 relative pb-8 last:pb-0">
                  {/* Timeline Line */}
                  {i !== data.timelineEvents.length - 1 && (
                    <div className="absolute left-[19px] top-8 bottom-0 w-0.5 bg-zinc-700"></div>
                  )}
                  {/* Dot */}
                  <div className="w-10 h-10 rounded-full bg-zinc-800 border-2 border-green-500 flex items-center justify-center shrink-0 z-10 shadow-[0_0_10px_rgba(74,222,128,0.2)]">
                     <span className="text-xs font-bold text-green-400">{i+1}</span>
                  </div>
                  {/* Content */}
                  <div>
                     <div className="inline-block px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold mb-1">
                        {item.year}
                     </div>
                     <p className="text-zinc-300 text-lg leading-tight">{item.event}</p>
                  </div>
               </div>
             ))}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 mb-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800">
            {language === 'es' ? 'Documento a Diapositivas' : 'Document to Slides'}
          </h2>
          <p className="text-slate-500 mt-2">
            {language === 'es' 
              ? 'Sube un archivo .docx, .odt o .txt para generar una presentación automáticamente.' 
              : 'Upload a .docx, .odt, or .txt file to automatically generate a presentation.'}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-10 bg-slate-50 hover:bg-slate-100 transition-colors">
          <FileUp className="w-12 h-12 text-slate-400 mb-4" />
          <input 
            type="file" 
            accept=".docx,.doc,.odt,.txt" 
            onChange={handleFileChange}
            className="hidden" 
            id="file-upload"
          />
          <label 
            htmlFor="file-upload" 
            className="cursor-pointer px-6 py-2 bg-white border border-slate-300 rounded-lg font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            {file ? file.name : (language === 'es' ? "Seleccionar Documento" : "Select Document")}
          </label>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4">
          <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-lg">
             <button onClick={() => setLanguage('en')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${language === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>English</button>
             <button onClick={() => setLanguage('es')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${language === 'es' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Español</button>
          </div>

          {file && !slides.length && (
            <button
              onClick={processFile}
              disabled={loading}
              className="flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-semibold shadow-lg shadow-indigo-200"
            >
              {loading ? <><Loader2 className="animate-spin mr-2 h-5 w-5" /> {processingStatus}</> : <><Play className="mr-2 h-5 w-5" /> {language === 'es' ? 'Generar Diapositivas' : 'Generate Slides'}</>}
            </button>
          )}
        </div>
      </div>

      {slides.length > 0 && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-slate-800">
               {language === 'es' ? 'Vista Previa' : 'Slides Preview'}
            </h3>
            <button
               onClick={openPreview}
               className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors shadow-md"
            >
               <Maximize2 className="w-4 h-4 mr-2" />
               {language === 'es' ? 'Presentación Pantalla Completa' : 'Preview Slideshow'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {slides.map((slide, idx) => (
              <div key={idx} className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden flex flex-col aspect-video hover:ring-2 hover:ring-indigo-500 transition-all cursor-pointer" onClick={() => { setCurrentSlideIndex(idx); setIsPreviewOpen(true); }}>
                <div className="bg-zinc-900 p-3 border-b border-zinc-800 flex justify-between items-center">
                  <span className="text-xs font-bold text-green-400 uppercase tracking-wider">Slide {idx + 1}</span>
                  {/* Visual Indicator Icon */}
                  {slide.visualType === 'bar_chart' && <BarChart2 className="w-3 h-3 text-green-400" />}
                  {slide.visualType === 'pie_chart' && <PieChart className="w-3 h-3 text-green-400" />}
                  {slide.visualType === 'stat_grid' && <Hash className="w-3 h-3 text-green-400" />}
                  {slide.visualType === 'timeline' && <Calendar className="w-3 h-3 text-green-400" />}
                  {!slide.visualType && <Languages className="w-3 h-3 text-zinc-500" />}
                </div>
                <div className="p-4 flex-1 overflow-y-auto bg-zinc-900 relative">
                  <h3 className="font-bold text-lg text-green-400 mb-2 leading-tight">{slide.title}</h3>
                  {/* Content Preview */}
                  <ul className="list-none pl-1 space-y-1 text-sm text-zinc-300 mb-2">
                    {slide.content.slice(0, slide.visualType ? 1 : 3).map((point, i) => (
                      <li key={i} className="flex items-start">
                         <div className="mt-1.5 mr-2 w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
                         <span className="line-clamp-2">{point}</span>
                      </li>
                    ))}
                  </ul>
                  {/* Mini Visual Preview */}
                  {slide.visualType && (
                     <div className="mt-2 p-2 bg-zinc-800 rounded border border-zinc-700">
                        <span className="text-xs text-zinc-500 uppercase font-bold flex items-center">
                           <Play className="w-3 h-3 mr-1 fill-zinc-500" /> {slide.visualType.replace('_', ' ')}
                        </span>
                     </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-4 bg-white/90 backdrop-blur p-3 rounded-2xl shadow-2xl border border-slate-200 z-40">
             <button onClick={() => handleDownload('pptx')} className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 font-medium text-sm transition-transform hover:scale-105">
              <Download className="w-4 h-4 mr-2" /> PPTX
            </button>
            <button onClick={() => handleDownload('odp')} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium text-sm transition-transform hover:scale-105">
              <FileType className="w-4 h-4 mr-2" /> ODP
            </button>
             <button onClick={() => handleDownload('pdf')} className="flex items-center px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium text-sm transition-transform hover:scale-105">
              <FileType className="w-4 h-4 mr-2" /> PDF
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Slideshow Modal */}
      {isPreviewOpen && slides.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
          <div className="w-full h-full md:max-w-6xl md:h-auto md:aspect-video bg-zinc-900 md:rounded-xl shadow-2xl overflow-hidden relative flex flex-col p-8 md:p-16 border border-zinc-800">
             
             {/* Controls */}
             <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex justify-between items-start pointer-events-none">
                 <button onClick={() => setIsPreviewOpen(false)} className="pointer-events-auto p-2 hover:bg-zinc-800 text-white rounded-full transition-colors z-20"><X className="w-8 h-8" /></button>
                 <div className="pointer-events-auto flex items-center space-x-2 z-20">
                    <button onClick={(e) => { e.stopPropagation(); prevSlide(); }} className="p-2 hover:bg-zinc-800 text-white rounded-full transition-colors"><ChevronLeft className="w-8 h-8" /></button>
                    <button onClick={(e) => { e.stopPropagation(); nextSlide(); }} className="p-2 hover:bg-zinc-800 text-white rounded-full transition-colors"><ChevronRight className="w-8 h-8" /></button>
                 </div>
             </div>

             {/* Slide Content Layout */}
             <div className="flex-1 flex flex-col justify-center mt-12 md:mt-0">
                <h1 className="text-3xl md:text-5xl font-bold text-green-400 mb-8 leading-tight">
                  {slides[currentSlideIndex].title}
                </h1>
                
                <div className="flex flex-col md:flex-row gap-12 items-start h-full">
                   {/* Left Col: Bullet Points */}
                   <ul className="space-y-6 flex-1">
                     {slides[currentSlideIndex].content.map((point, i) => (
                       <li key={i} className="text-lg md:text-2xl text-zinc-100 flex items-start">
                         <div className="mt-2.5 mr-4 flex-shrink-0">
                           <Circle className="w-3 h-3 text-green-500 fill-green-500" />
                         </div>
                         <span className="leading-snug">{point}</span>
                       </li>
                     ))}
                   </ul>

                   {/* Right Col: Visualizations */}
                   {slides[currentSlideIndex].visualType && (
                      <div className="flex-1 w-full flex items-center justify-center">
                         <RenderVisual 
                            type={slides[currentSlideIndex].visualType!} 
                            data={slides[currentSlideIndex].visualData} 
                         />
                      </div>
                   )}
                </div>
             </div>
             
             {/* Footer */}
             <div className="mt-8 pt-6 border-t border-zinc-800 flex justify-between items-end relative">
               <div className="max-w-[85%]">
                 <p className="text-sm text-zinc-500 uppercase tracking-widest font-semibold">Speaker Notes</p>
                 <p className="text-zinc-400 mt-1 text-sm italic line-clamp-2 md:line-clamp-none">{slides[currentSlideIndex].speakerNotes}</p>
               </div>
               <div className="absolute bottom-0 right-0 text-5xl font-bold text-green-500/20 select-none pointer-events-none">
                  {currentSlideIndex + 1}
               </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PresentationBuilder;
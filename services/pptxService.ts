import { SlideData } from "../types";
import { jsPDF } from "jspdf";

// Declare PptxGenJS globally as it is loaded via CDN
declare const PptxGenJS: any;

export const createPresentationBlob = async (slides: SlideData[]): Promise<Blob> => {
  const pres = new PptxGenJS();
  
  // Set Presentation Properties
  pres.layout = 'LAYOUT_16x9';
  pres.title = 'Generated Presentation';

  // Add Slides
  slides.forEach((slideData) => {
    const slide = pres.addSlide();
    
    // Background style: Dark Zinc-900 (#18181B)
    slide.background = { color: '18181B' }; 

    // Title: Green (#4ADE80)
    slide.addText(slideData.title, {
      x: 0.5, y: 0.5, w: '90%', h: 1,
      fontSize: 28,
      bold: true,
      color: '4ADE80', 
      fontFace: 'Arial'
    });

    // Content Position calculation based on if there is a visual
    const contentWidth = slideData.visualType ? '45%' : '90%';

    // Bullet points: White/Light Grey (#E4E4E7)
    const contentText = slideData.content.map(c => ({ text: c, options: { breakLine: true } }));
    slide.addText(contentText, {
      x: 0.5, y: 1.8, w: contentWidth, h: 4,
      fontSize: 18,
      color: 'E4E4E7', 
      bullet: { type: 'number', color: '4ADE80' }, 
      fontFace: 'Arial'
    });

    // --- VISUAL EXPORT TO PPTX ---
    if (slideData.visualType && slideData.visualData) {
        
        // 1. Bar Charts
        if (slideData.visualType === 'bar_chart') {
            const chartData = [{
                name: slideData.visualData.label || "Data",
                labels: slideData.visualData.labels,
                values: slideData.visualData.values
            }];
            
            slide.addChart(pres.ChartType.bar, chartData, {
                x: '50%', y: 1.8, w: '45%', h: 4,
                barDir: 'bar',
                chartColors: ['4ADE80'],
                dataLabelColor: 'FFFFFF',
                valAxisHidden: true,
                catAxisLabelColor: 'E4E4E7',
                showTitle: false
            });
        }

        // 2. Pie Charts
        if (slideData.visualType === 'pie_chart') {
            const chartData = [{
                name: "Series 1",
                labels: slideData.visualData.labels,
                values: slideData.visualData.values
            }];
            slide.addChart(pres.ChartType.doughnut, chartData, {
                x: '50%', y: 1.8, w: '45%', h: 4,
                chartColors: ['4ADE80', '22c55e', '16a34a', '15803d'],
                dataLabelColor: 'FFFFFF',
                showLegend: true,
                legendPos: 'b',
                legendColor: 'E4E4E7',
                showTitle: false,
                holeSize: 50
            });
        }

        // 3. Stats Grid (Text boxes)
        if (slideData.visualType === 'stat_grid' && slideData.visualData.stats) {
            let yOffset = 1.8;
            slideData.visualData.stats.forEach((stat: any) => {
                slide.addText(stat.value, { x: '55%', y: yOffset, w: '40%', h: 0.8, fontSize: 32, color: 'FFFFFF', bold: true });
                slide.addText(stat.label, { x: '55%', y: yOffset + 0.6, w: '40%', h: 0.5, fontSize: 14, color: '4ADE80' });
                yOffset += 1.5;
            });
        }

        // 4. Timeline
        if (slideData.visualType === 'timeline' && slideData.visualData.timelineEvents) {
             let yOffset = 1.8;
             slideData.visualData.timelineEvents.forEach((item: any) => {
                 slide.addShape(pres.ShapeType.ellipse, { x: '52%', y: yOffset + 0.1, w: 0.2, h: 0.2, fill: { color: '4ADE80' } });
                 slide.addText(item.year, { x: '55%', y: yOffset, w: '10%', h: 0.4, fontSize: 14, color: '4ADE80', bold: true });
                 slide.addText(item.event, { x: '65%', y: yOffset, w: '30%', h: 0.4, fontSize: 14, color: 'E4E4E7' });
                 yOffset += 0.8;
             });
        }
    }

    // Speaker Notes
    if (slideData.speakerNotes) {
      slide.addNotes(slideData.speakerNotes);
    }
  });

  // Generate Blob
  return await pres.write({ outputType: 'blob' });
};

/**
 * Simulates conversion or generates client-side fallback formats.
 */
export const convertToFormat = async (pptxBlob: Blob, format: 'odp' | 'pdf', slides?: SlideData[]): Promise<Blob> => {
  console.log(`[Service] Converting to ${format}...`);

  if (format === 'pdf' && slides) {
    // Client-side PDF generation using jsPDF
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4' 
    });

    slides.forEach((slide, index) => {
      if (index > 0) doc.addPage();
      
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Background: Dark Zinc-900 (#18181B)
      doc.setFillColor(24, 24, 27); 
      doc.rect(0, 0, pageWidth, pageHeight, 'F');

      // Title: Green (#4ADE80)
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(28);
      doc.setTextColor(74, 222, 128); 
      
      const titleLines = doc.splitTextToSize(slide.title, pageWidth - 100);
      doc.text(titleLines, 50, 80);

      // Content Layout
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(18);
      doc.setTextColor(228, 228, 231); 
      
      let yPos = 160;
      slide.content.forEach((point) => {
        doc.setFillColor(74, 222, 128);
        doc.circle(55, yPos - 6, 3, 'F');
        // Wrap text narrower if there is visual data to the right
        const textWidth = slide.visualType ? pageWidth * 0.5 : pageWidth - 120;
        const bulletLines = doc.splitTextToSize(`${point}`, textWidth);
        doc.text(bulletLines, 70, yPos);
        yPos += (bulletLines.length * 24) + 10;
      });

      // --- VISUAL EXPORT TO PDF (Simplified Shapes) ---
      if (slide.visualType && slide.visualData) {
          const startX = pageWidth * 0.6;
          let visY = 160;

          // 1. Simple Bar representation
          if (slide.visualType === 'bar_chart') {
              const maxVal = Math.max(...(slide.visualData.values || [100]));
              doc.setFontSize(12);
              doc.setTextColor(150, 150, 150);
              doc.text("DATA VISUALIZATION", startX, visY - 20);
              
              slide.visualData.labels.forEach((lbl: string, i: number) => {
                  doc.text(lbl, startX, visY);
                  const barW = (slide.visualData.values[i] / maxVal) * 200;
                  doc.setFillColor(74, 222, 128);
                  doc.rect(startX + 80, visY - 10, barW, 10, 'F');
                  visY += 30;
              });
          }
          
          // 2. Simple List for Pie/Stats/Timeline
          else if (['pie_chart', 'stat_grid', 'timeline'].includes(slide.visualType)) {
             doc.setFontSize(14);
             doc.setTextColor(74, 222, 128); // Green
             doc.text("KEY METRICS / TIMELINE", startX, visY - 20);
             doc.setFontSize(12);
             doc.setTextColor(228, 228, 231);

             // Dump data as list
             let dataList: any[] = [];
             if (slide.visualType === 'pie_chart') dataList = slide.visualData.labels.map((l:string, i:number) => `${l}: ${slide.visualData.values[i]}%`);
             if (slide.visualType === 'stat_grid' && slide.visualData.stats) dataList = slide.visualData.stats.map((s:any) => `${s.label}: ${s.value}`);
             if (slide.visualType === 'timeline' && slide.visualData.timelineEvents) dataList = slide.visualData.timelineEvents.map((t:any) => `${t.year} - ${t.event}`);

             dataList.forEach(line => {
                 doc.text(`• ${line}`, startX, visY);
                 visY += 20;
             });
          }
      }

      // Speaker Notes & Page Number
      if (slide.speakerNotes) {
        doc.setFontSize(10);
        doc.setTextColor(113, 113, 122); 
        doc.setFont('helvetica', 'italic');
        const notes = `Speaker Notes: ${slide.speakerNotes}`;
        const noteLines = doc.splitTextToSize(notes, pageWidth - 100);
        doc.text(noteLines, 50, pageHeight - 40);
      }
      
      doc.setFontSize(12);
      doc.setTextColor(74, 222, 128);
      doc.text(`${index + 1}`, pageWidth - 40, pageHeight - 40);
    });

    return doc.output('blob');
  }

  // Fallback / Mock for ODP
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const mockContent = `
    This is a mock ${format.toUpperCase()} file.
    Note: Real ODP conversion requires a backend.
  `;
  
  return new Blob([mockContent], { type: 'text/plain' });
};
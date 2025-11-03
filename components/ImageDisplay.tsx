
import React from 'react';

interface ImageDisplayProps {
  imageUrl: string;
  theme: string;
}

// Access jsPDF from the window object, as it's loaded from a CDN
declare global {
    interface Window {
        jspdf: any;
    }
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ imageUrl, theme }) => {
  const handleDownloadPdf = () => {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4'); // A4 size in portrait
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      const imgProps = pdf.getImageProperties(img);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const margin = 10;
      const usableWidth = pdfWidth - margin * 2;
      const usableHeight = pdfHeight - margin * 2;
      
      const imgAspectRatio = imgProps.width / imgProps.height;
      const usableAspectRatio = usableWidth / usableHeight;

      let finalWidth, finalHeight;
      if (imgAspectRatio > usableAspectRatio) {
        finalWidth = usableWidth;
        finalHeight = finalWidth / imgAspectRatio;
      } else {
        finalHeight = usableHeight;
        finalWidth = finalHeight * imgAspectRatio;
      }
      
      const x = (pdfWidth - finalWidth) / 2;
      const y = (pdfHeight - finalHeight) / 2;

      pdf.addImage(img, 'PNG', x, y, finalWidth, finalHeight);
      pdf.save(`${theme.replace(/\s/g, '_')}_szinezo.pdf`);
    };
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Nyomtatás</title>
            <style>
              @page { size: A4; margin: 10mm; }
              body { margin: 0; }
              img { width: 100%; height: auto; }
            </style>
          </head>
          <body>
            <img src="${imageUrl}" onload="window.print(); window.close();" />
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="w-full">
      <div className="aspect-w-1 aspect-h-1.414 border-2 border-slate-300 rounded-lg overflow-hidden shadow-inner bg-white">
        <img src={imageUrl} alt={theme || 'Generált színező'} className="object-contain w-full h-full" />
      </div>
      <div className="mt-4 flex flex-col sm:flex-row justify-center gap-3">
        <button
          onClick={handleDownloadPdf}
          className="flex items-center justify-center gap-2 bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 transition-colors duration-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
          Letöltés PDF-ként
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 bg-gray-700 text-white font-bold py-2 px-4 rounded-md hover:bg-gray-800 transition-colors duration-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v6a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
          </svg>
          Nyomtatás
        </button>
      </div>
    </div>
  );
};

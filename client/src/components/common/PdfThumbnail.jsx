// import { useEffect, useRef, useState } from "react";
// import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";

// // วิธีที่ 1: กำหนด CDN URL สำหรับ worker
// pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";

// // ลอง disable CORS สำหรับการโหลด PDF ถ้าเป็นไปได้
// //pdfjsLib.isEvalSupported = false;

// // // วิธีที่ 2 (ถ้าวิธีที่ 1 ไม่ทำงาน): ใช้ fake worker
// // pdfjsLib.GlobalWorkerOptions.workerSrc = null;
// // pdfjsLib.disableWorker = true;

// export default function PdfThumbnail({ pdfPath, thumbnailWidth = 200 }) {
//   const canvasRef = useRef(null);
//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const renderPDF = async () => {
//       if (!pdfPath || !canvasRef.current) return;
      
//       setLoading(true);
//       setError(null);

//       try {
//         console.log("Trying to load PDF from:", pdfPath);
        
//         // ถ้า pdfPath เป็น URL แบบสัมพัทธ์ ให้แปลงเป็น absolute
//         const absolutePdfUrl = new URL(pdfPath, window.location.href).toString();
//         console.log("Absolute PDF URL:", absolutePdfUrl);
        
//         // ทดลองใช้ fetch ก่อนเพื่อตรวจสอบว่าสามารถเข้าถึง PDF ได้
//         const response = await fetch(absolutePdfUrl);
//         if (!response.ok) {
//           throw new Error(`Cannot fetch PDF: ${response.status} ${response.statusText}`);
//         }
        
//         const pdfBlob = await response.blob();
//         const pdfUrl = URL.createObjectURL(pdfBlob);
        
//         // เพิ่ม option เพื่อเพิ่มความเสถียร และใช้ blob URL แทน
//         const loadingTask = pdfjsLib.getDocument({
//           url: pdfUrl,
//           cMapUrl: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/cmaps/",
//           cMapPacked: true,
//           verbosity: 1  // เพิ่ม log level
//         });
        
//         console.log("PDF loading task created");
        
//         const pdf = await loadingTask.promise;
//         console.log("PDF loaded successfully. Number of pages:", pdf.numPages);
        
//         const page = await pdf.getPage(1);
//         console.log("First page loaded");

//         const viewport = page.getViewport({ scale: 1 });
//         const scale = thumbnailWidth / viewport.width;
//         const scaledViewport = page.getViewport({ scale });

//         const canvas = canvasRef.current;
//         const context = canvas.getContext("2d");

//         canvas.width = scaledViewport.width;
//         canvas.height = scaledViewport.height;

//         console.log("Starting render with dimensions:", canvas.width, "x", canvas.height);
        
//         await page.render({ 
//           canvasContext: context, 
//           viewport: scaledViewport 
//         }).promise;
        
//         console.log("Render completed successfully");
        
//         // ทำความสะอาด blob URL
//         URL.revokeObjectURL(pdfUrl);
        
//         setLoading(false);
//       } catch (err) {
//         console.error("❌ Error rendering PDF thumbnail:", err);
//         setError(err.message || "ไม่สามารถแสดง PDF thumbnail ได้");
//         setLoading(false);
//       }
//     };

//     renderPDF();
//   }, [pdfPath, thumbnailWidth]);

//   if (error) {
//     return (
//       <div style={{ 
//         width: thumbnailWidth, 
//         height: thumbnailWidth * 1.4, 
//         backgroundColor: "#f8f8f8", 
//         border: "1px solid #ccc",
//         borderRadius: "8px",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         padding: "10px",
//         textAlign: "center",
//         fontSize: "12px",
//         color: "#e74c3c"
//       }}>
//         ไม่สามารถแสดง PDF thumbnail ได้
//       </div>
//     );
//   }

//   if (loading) {
//     return (
//       <div style={{ 
//         width: thumbnailWidth, 
//         height: thumbnailWidth * 1.4, 
//         backgroundColor: "#f8f8f8", 
//         border: "1px solid #ccc",
//         borderRadius: "8px",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center"
//       }}>
//         กำลังโหลด...
//       </div>
//     );
//   }

//   return (
//     <canvas
//       ref={canvasRef}
//       style={{
//         display: "block",
//         border: "1px solid #ccc",
//         borderRadius: "8px",
//         maxWidth: "100%",
//       }}
//     />
//   );
// }
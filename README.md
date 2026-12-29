# BlackoutPDF
Permanently black out sensitive information in your PDFs, entirely on your device: nothing is ever uploaded. Originally built to censor personal data in utility bills for another project of mine.

**[Open the app](https://blackout-pdf.web.app/)**, in English and Italian.

This is a public beta: everything is free, with no limit on PDFs. A Pro version is coming; automatic search and permanent removal will stay free.

- Finds names, banks, emails, phone numbers, addresses, customer codes and IBANs from any country, plus Italian tax codes, POD and PDR
- Reads documents in Italian, English, German, French and Spanish
- Recognises bills, invoices, payslips and bank statements, and adds the data typical of each
- Lets you add your own rules, such as “cover what follows Customer number”, and keeps them on your device
- Reads scanned pages and photos of documents on your device; the reader (about 2.5 MB or more, depending on the language) downloads from the app's own site the first time you need it
- Finds QR codes and barcodes, including the number printed next to the bars
- Covers any words you type and any areas you draw, such as signatures
- Creates a new PDF with no text left under the black boxes
- Works on computers and phones, and offline after the first visit

The automatic search works best on Italian documents and can miss things, such as uncommon names with no label next to them, handwriting or blurry photos: check every page before you send the file.

A Delta7 LAB project. Uses [PDF.js](https://mozilla.github.io/pdf.js/) and [Tesseract](https://github.com/tesseract-ocr/tesseract) through [tesseract.js-core](https://github.com/naptha/tesseract.js-core) (all Apache 2.0) and the Archivo Black and DM Sans fonts (OFL).

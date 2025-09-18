// src/app/utils/pdfmake-wrapper.ts
import * as pdfMakeImport from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

// Crée un objet mutable à partir de l'import immuable
const pdfMake = { ...pdfMakeImport } as any;

// Fonction pour injecter le vfs
export function setVfs(vfs: any) {
  pdfMake.vfs = vfs;
}

export default pdfMake;

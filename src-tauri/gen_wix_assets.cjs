const fs = require('fs');

// Minimal 1x1 24-bit BMP file (58 bytes total)
const bmpData = Buffer.from([
  0x42, 0x4D,             // Signature "BM"
  0x3A, 0x00, 0x00, 0x00, // File size (58 bytes)
  0x00, 0x00, 0x00, 0x00, // Reserved
  0x36, 0x00, 0x00, 0x00, // Pixel data offset (54 bytes)

  0x28, 0x00, 0x00, 0x00, // DIB Header size (40 bytes)
  0x01, 0x00, 0x00, 0x00, // Width (1 pixel)
  0x01, 0x00, 0x00, 0x00, // Height (1 pixel)
  0x01, 0x00,             // Planes (1)
  0x18, 0x00,             // Bits per pixel (24)
  0x00, 0x00, 0x00, 0x00, // Compression (0 = none)
  0x04, 0x00, 0x00, 0x00, // Image size (4 bytes)
  0x13, 0x0B, 0x00, 0x00, // X pixels per meter (~2835)
  0x13, 0x0B, 0x00, 0x00, // Y pixels per meter (~2835)
  0x00, 0x00, 0x00, 0x00, // Colors in color table (0)
  0x00, 0x00, 0x00, 0x00, // Important color count (0)

  0x00, 0x00, 0xFF, 0x00  // Pixel data (Red: 0, Green: 0, Blue: 255) + 1 byte padding
]);

fs.writeFileSync('wix/banner.bmp', bmpData);
fs.writeFileSync('wix/dialog.bmp', bmpData);

const eula = `{\\rtf1\\ansi\\ansicpg1252\\deff0\\nouicompat\\deflang1033{\\fonttbl{\\f0\\fnil\\fcharset0 Calibri;}}
{\\*\\generator Riched20 10.0.19041}\\viewkind4\\uc1 
\\pard\\sa200\\sl276\\slmult1\\f0\\fs22\\lang9 Romu Creative Suite\\par
End User License Agreement\\par
\\par
By installing this software, you agree to create amazing things.\\par
}
`;
fs.writeFileSync('wix/eula.rtf', eula);

console.log("Created wix assets successfully.");

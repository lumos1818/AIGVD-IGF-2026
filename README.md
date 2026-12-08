# AIGVD · IGF 2026
Static virtual research exhibition based on V21. Open index.html (or serve the repository root with python -m http.server 8000). No build step.
- site/: complete English and Simplified Chinese exhibitions.
- experiences/: local standalone assets for Jiang World, Edge of Tomorrow and VF-Map.
- languages.js: shared language menu. The exhibition research text and the 90-second Edge of Tomorrow prologue also have offline French, Spanish, Russian and Arabic translations in locales/content.js. These four translations are preliminary and require editorial review. Linked original publications remain unchanged. Embedded VF-Map follows the same six-language menu, including translated node details, filters and evidence matrix. The standalone map retains its original English/Chinese toggle.
Opening a different language preserves the current section in the URL but restarts embedded experiences. Three.js may require connectivity to its existing CDN; the original fallback is retained.

Use the main exhibition's language menu to switch embedded content as well. Embedded experiences hide their independent language controls; standalone experience pages retain them. The entrance remembers the last selected language where browser storage is available.

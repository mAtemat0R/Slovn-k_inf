
const MORSE = {
    A: ".-",   B: "-...", C: "-.-.", D: "-..",  E: ".",   F: "..-.",
    G: "--.",  H: "....", I: "..",   J: ".---", K: "-.-", L: ".-..",
    M: "--",   N: "-.",   O: "---",  P: ".--.", Q: "--.-", R: ".-.",
    S: "...",  T: "-",    U: "..-",  V: "...-", W: ".--", X: "-..-",
    Y: "-.--", Z: "--..",
    0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-",
    5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
    " ": "/", ".": ".-.-.-", ",": "--..--"
  };
  
  
  class Node {
    constructor(char = null, freq = 0, left = null, right = null) {
      this.char = char;
      this.freq = freq;
      this.left = left;
      this.right = right;
    }
  
    isLeaf() {
      return !this.left && !this.right;
    }
  }
  
  
  
  
  function toUnicodeBinary(str) {
    const result = [];
  
    for (let i = 0; i < str.length;) {
      const codePoint = str.codePointAt(i);
      const char = String.fromCodePoint(codePoint);
      i += char.length;
  
      const bits = codePoint.toString(2);
      const padLength =
        bits.length <= 8 ? 8 :
        bits.length <= 16 ? 16 :
        Math.ceil(bits.length / 8) * 8;
  
      result.push({
        char,
        codePoint,
        binary: bits.padStart(padLength, '0')
      });
    }
  
    return result;
  }
  
  
  function toMorse(str) {
    return [...str]
      .map(ch => MORSE[ch.toUpperCase()] || '?')
      .join(' ');
  }
  
  
  function buildFrequencies(str) {
    const freq = {};
    for (const ch of str) {
      freq[ch] = (freq[ch] || 0) + 1;
    }
    return freq;
  }
  
  
  function buildHuffmanTree(freqs) {
    const nodes = Object.entries(freqs).map(([char, freq]) => new Node(char, freq));
  
    while (nodes.length > 1) {
      nodes.sort((a, b) => a.freq - b.freq);
      const left = nodes.shift();
      const right = nodes.shift();
      nodes.push(new Node(null, left.freq + right.freq, left, right));
    }
  
    return nodes[0];
  }
  
  
  function generateCodes(root) {
    const codes = {};
  
    (function traverse(node, prefix) {
      if (!node) return;
  
      if (node.isLeaf()) {
        codes[node.char] = prefix || '0';
      } else {
        traverse(node.left, prefix + '0');
        traverse(node.right, prefix + '1');
      }
    })(root, '');
  
    return codes;
  }
  
  
  function renderTreeText(node, indent = '') {
    if (!node) return '';
  
    if (node.isLeaf()) {
      return `${indent}─ '${node.char}' (${node.freq})\n`;
    }
  
    return (
      `${indent}┐ (${node.freq})\n` +
      renderTreeText(node.left, indent + ' 0') +
      renderTreeText(node.right, indent + ' 1')
    );
  }
  
  
  const inputText = document.getElementById('inputText');
  const modeSelect = document.getElementById('modeSelect');
  const convertBtn = document.getElementById('convertBtn');
  const clearBtn = document.getElementById('clearBtn');
  const output = document.getElementById('output');
  const freqTable = document.getElementById('freqTable');
  const treeArea = document.getElementById('treeArea');
  
  convertBtn.addEventListener('click', () => {
    const text = inputText.value;
    const mode = modeSelect.value;
  
    freqTable.innerHTML = '';
    treeArea.textContent = 'Strom se objeví zde.';
  
    if (!text) {
      output.textContent = '[Prázdný vstup]';
      return;
    }
  
    
    switch (mode) {
      case 'unicode': {
        const arr = toUnicodeBinary(text);
        output.textContent = arr.map(o =>
          `Znak: '${o.char}' | U+${o.codePoint.toString(16).toUpperCase()} | bin: ${o.binary}`
        ).join('\n');
        break;
      }
  
      case 'morse': {
        output.textContent = toMorse(text);
        break;
      }
  
      case 'huffman': {
        const freqs = buildFrequencies(text);
  
       
        let html = '<table><tr><th>Znak</th><th>Počet</th></tr>';
        for (const [ch, f] of Object.entries(freqs)) {
          html += `<tr><td>${ch === ' ' ? '(mezera)' : ch}</td><td>${f}</td></tr>`;
        }
        html += '</table>';
        freqTable.innerHTML = html;
  
        
        const root = buildHuffmanTree(freqs);
        const codes = generateCodes(root);
  
        let codesText = 'Huffmanovy kódy:\n';
        for (const [ch, code] of Object.entries(codes)) {
          codesText += `'${ch === ' ' ? '(mezera)' : ch}': ${code}\n`;
        }
  
        const encoded = [...text].map(ch => codes[ch]).join('');
        output.textContent = `${codesText}\nZakódovaný text:\n${encoded}`;
  
        treeArea.textContent = renderTreeText(root);
        break;
      }
  
      default:
        output.textContent = '[Neznámý režim]';
    }
  });
  
  
  clearBtn.addEventListener('click', () => {
    inputText.value = '';
    output.textContent = '';
    freqTable.innerHTML = '';
    treeArea.textContent = 'Strom se objeví zde.';
  });
  
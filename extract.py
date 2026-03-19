import zipfile
import xml.etree.ElementTree as ET
import sys

def extract_text(docx_path):
    with zipfile.ZipFile(docx_path) as docx:
        content = docx.read('word/document.xml')
        tree = ET.fromstring(content)
        
        # NS mappings for simple text extraction
        ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
        
        paragraphs = []
        for p in tree.findall('.//w:p', ns):
            texts = [t.text for t in p.findall('.//w:t', ns) if t.text]
            if texts:
                paragraphs.append(''.join(texts))
        
        return '\n'.join(paragraphs)

if __name__ == '__main__':
    text = extract_text(sys.argv[1])
    with open('wazi_research_extracted.txt', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Done")

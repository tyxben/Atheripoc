"""Offline QR assets for all 36 original boss duels. Run with python3 and qrcode."""
import base64, qrcode, json
def matrices(base):
    codes=[]
    for mode in range(3):
        for boss in range(1,13):
            qr=qrcode.QRCode(version=5,error_correction=qrcode.constants.ERROR_CORRECT_M,border=0)
            qr.add_data(f'{base}#duel={mode}.{boss}',optimize=0)
            qr.make(fit=False)
            bits=''.join('1' if i else '0' for row in qr.get_matrix() for i in row)
            assert len(bits)==37*37
            codes.append(base64.b64encode(int(bits+'0000000',2).to_bytes(172,'big')).decode())
    return json.dumps(codes,indent=1)

if __name__=='__main__':
    from pathlib import Path
    import re, sys
    root=Path(__file__).resolve().parents[1]
    for file in [root/'向大力奥开炮·高管连战.html', root/'en/index.html'] if (root/'en').is_dir() else [root/'index.html']:
        page=file.read_text()
        url=re.search(r"const deskURL='([^']+)'",page)[1]
        codes=matrices(url)
        old=re.search(r'const duelCodes=(\[.*?\]);',page,re.S)
        if '--write' in sys.argv:
            file.write_text(page[:old.start(1)]+codes+page[old.end(1):])
        else:
            assert json.loads(old[1])==json.loads(codes),file
        print(file.name, '36 duel codes OK')

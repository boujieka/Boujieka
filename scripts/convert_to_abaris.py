"""Convertit un livrable produit avec le kit maison (gabarit_vipro.js) au gabarit Abaris.

Le gabarit Abaris fournit les styles (Merriweather, Open Sans), l'en-tête avec le
logo, le pied de page et le modèle des tableaux et des encadrés. Le contenu du
livrable source est recopié élément par élément :

  surtitre « 01  /  ... »   -> style Subtitle, saut de page conservé
  premier titre de niveau 1 -> style Title ; les suivants -> Heading 1
  titre de niveau 2         -> Heading 2
  listes                    -> puces ou numéros écrits, retrait suspendu
  notes en petit corps      -> Normal, 8 pt, gris
  tableaux de données       -> modèle de tableau Abaris (filets turquoise)
  encadrés d'une cellule    -> encadré Abaris (filet doré)
  fiches de saisie          -> structure conservée, couleurs Abaris
  images                    -> recopiées à la même taille

Usage : python3 scripts/convert_to_abaris.py <source.docx> <gabarit_abaris.docx> <sortie.docx> "<titre>"
"""
import copy
import io
import re
import sys

import docx
from docx.oxml.ns import qn
from docx.shared import Emu, Pt, RGBColor

SRC, TPL, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TITLE = sys.argv[4] if len(sys.argv) > 4 else ''

TEAL, GOLD, NAVY = '2A9D8F', 'E9C46A', '073763'
TINT = 'EEF6F5'          # aplat clair des étiquettes de fiche
GREY = RGBColor(0x5F, 0x6B, 0x73)
HOUSE_HEADER = '14344B'  # aplat d'en-tête du kit maison
TOTAL_W = 9638

src = docx.Document(SRC)
d = docx.Document(TPL)
body = d.element.body
sect = body[-1]
assert sect.tag == qn('w:sectPr')

P_GRID = copy.deepcopy(d.tables[1]._tbl)
P_CALL = copy.deepcopy(d.tables[3]._tbl)
for el in list(body):
    if el is not sect:
        body.remove(el)


def append(el):
    body.insert(len(body) - 1, el)


# ------------------------------------------------------------ numérotation
src_num = {}
npart = src.part.numbering_part.element
abs_fmt = {}
for an in npart.findall(qn('w:abstractNum')):
    lvl = an.find(qn('w:lvl'))
    abs_fmt[an.get(qn('w:abstractNumId'))] = lvl.find(qn('w:numFmt')).get(qn('w:val'))
for n in npart.findall(qn('w:num')):
    src_num[n.get(qn('w:numId'))] = abs_fmt[n.find(qn('w:abstractNumId')).get(qn('w:val'))]
counters = {}


# ------------------------------------------------------------ nettoyage des runs
KEEP_RPR = {'b', 'bCs', 'i', 'iCs', 'u', 'vertAlign', 'strike'}


def clean_runs(p_el, small=False, bold=None):
    for r in p_el.iter(qn('w:r')):
        rpr = r.find(qn('w:rPr'))
        if rpr is not None:
            for ch in list(rpr):
                if ch.tag.split('}')[1] not in KEEP_RPR:
                    rpr.remove(ch)
        if small or bold is not None:
            if rpr is None:
                rpr = r.makeelement(qn('w:rPr'), {})
                r.insert(0, rpr)
            if bold is not None:
                for b in rpr.findall(qn('w:b')) + rpr.findall(qn('w:bCs')):
                    rpr.remove(b)
                if bold:
                    rpr.insert(0, rpr.makeelement(qn('w:b'), {}))
            if small:
                c = rpr.makeelement(qn('w:color'), {qn('w:val'): '5F6B73'})
                s = rpr.makeelement(qn('w:sz'), {qn('w:val'): '16'})
                rpr.append(c)
                rpr.append(s)


def set_ppr(p_el, style=None, keep=('jc', 'keepNext', 'pageBreakBefore', 'keepLines')):
    ppr = p_el.find(qn('w:pPr'))
    if ppr is None:
        ppr = p_el.makeelement(qn('w:pPr'), {})
        p_el.insert(0, ppr)
    for ch in list(ppr):
        if ch.tag.split('}')[1] not in keep:
            ppr.remove(ch)
    if style:
        ps = ppr.makeelement(qn('w:pStyle'), {qn('w:val'): style})
        ppr.insert(0, ps)
    return ppr


def first_run_props(p_el):
    r = p_el.find('.//' + qn('w:r'))
    if r is None:
        return None, None, False
    rpr = r.find(qn('w:rPr'))
    if rpr is None:
        return None, None, False
    sz = rpr.find(qn('w:sz'))
    col = rpr.find(qn('w:color'))
    return (int(sz.get(qn('w:val'))) if sz is not None else None,
            col.get(qn('w:val')) if col is not None else None,
            rpr.find(qn('w:b')) is not None)


def style_of(p_el):
    ps = p_el.find(qn('w:pPr') + '/' + qn('w:pStyle'))
    return ps.get(qn('w:val')) if ps is not None else None


# ------------------------------------------------------------ paragraphes
seen_title = False


def convert_paragraph(p_src):
    global seen_title
    p = copy.deepcopy(p_src)
    st = style_of(p)
    sz, col, bold = first_run_props(p)
    text = ''.join(t.text or '' for t in p.iter(qn('w:t')))

    drawing = p.find('.//' + qn('w:drawing'))
    if drawing is not None:
        blip = drawing.find('.//{http://schemas.openxmlformats.org/drawingml/2006/main}blip')
        rid = blip.get(qn('r:embed'))
        blob = src.part.related_parts[rid].blob
        ext = drawing.find('.//{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}extent')
        np_ = d.add_paragraph()
        np_.alignment = 1
        np_.add_run().add_picture(io.BytesIO(blob), width=Emu(int(ext.get('cx'))))
        return

    if st == 'Heading1':
        set_ppr(p, 'Heading1' if seen_title else 'Title')
        seen_title = True
        clean_runs(p)
    elif st == 'Heading2':
        set_ppr(p, 'Heading2')
        clean_runs(p)
    elif st == 'ListParagraph':
        numpr = p.find(qn('w:pPr') + '/' + qn('w:numPr'))
        nid = numpr.find(qn('w:numId')).get(qn('w:val')) if numpr is not None else None
        fmt = src_num.get(nid, 'bullet')
        if fmt == 'decimal':
            counters[nid] = counters.get(nid, 0) + 1
            mark = f'{counters[nid]}.'
        else:
            mark = '•'
        ppr = set_ppr(p, None, keep=('jc', 'keepNext'))
        ind = ppr.makeelement(qn('w:ind'), {qn('w:left'): '360', qn('w:hanging'): '360'})
        ppr.append(ind)
        sp = ppr.makeelement(qn('w:spacing'), {qn('w:after'): '80'})
        ppr.append(sp)
        clean_runs(p)
        r = p.makeelement(qn('w:r'), {})
        t = r.makeelement(qn('w:t'), {qn('xml:space'): 'preserve'})
        t.text = mark
        r.append(t)
        r.append(r.makeelement(qn('w:tab'), {}))
        p.insert(1, r)
    elif sz == 16 and bold and text.strip()[:2].isdigit():
        # surtitre de section « 01  /  ... »
        set_ppr(p, 'Subtitle')
        clean_runs(p, bold=False)
    elif sz == 30:
        set_ppr(p, 'Subtitle')
        clean_runs(p, bold=False)
    elif sz is not None and sz <= 17:
        set_ppr(p)
        clean_runs(p, small=True)
    else:
        set_ppr(p)
        clean_runs(p)
    append(p)


# ------------------------------------------------------------ tableaux
def cell_fill(tc):
    shd = tc.find(qn('w:tcPr') + '/' + qn('w:shd'))
    return shd.get(qn('w:fill')) if shd is not None else None


def clean_cell_paragraphs(tc, bold=None):
    for p in tc.findall(qn('w:p')):
        set_ppr(p, None, keep=('jc',))
        ppr = p.find(qn('w:pPr'))
        ppr.append(ppr.makeelement(qn('w:spacing'), {qn('w:after'): '20'}))
        clean_runs(p, bold=bold)


def convert_callout(tbl_src):
    tbl = copy.deepcopy(P_CALL)
    tc = tbl.find(qn('w:tr')).find(qn('w:tc'))
    proto_p = tc.find(qn('w:p'))
    proto_ppr = copy.deepcopy(proto_p.find(qn('w:pPr')))
    for p in tc.findall(qn('w:p')):
        tc.remove(p)
    for p_src in tbl_src.find(qn('w:tr')).find(qn('w:tc')).findall(qn('w:p')):
        p = copy.deepcopy(p_src)
        old = p.find(qn('w:pPr'))
        if old is not None:
            p.remove(old)
        if proto_ppr is not None:
            p.insert(0, copy.deepcopy(proto_ppr))
        clean_runs(p)
        tc.append(p)
    d.add_paragraph()
    append(tbl)


def scaled_widths(tbl):
    ws = [int(g.get(qn('w:w'))) for g in tbl.find(qn('w:tblGrid')).findall(qn('w:gridCol'))]
    tot = sum(ws)
    out = [round(w * TOTAL_W / tot) for w in ws]
    out[-1] += TOTAL_W - sum(out)
    return out


def convert_data_table(tbl_src):
    tbl = copy.deepcopy(tbl_src)
    widths = scaled_widths(tbl)
    # propriétés du tableau Abaris
    tbl.remove(tbl.find(qn('w:tblPr')))
    tbl.insert(0, copy.deepcopy(P_GRID.find(qn('w:tblPr'))))
    grid = tbl.find(qn('w:tblGrid'))
    for gc, w in zip(grid.findall(qn('w:gridCol')), widths):
        gc.set(qn('w:w'), str(w))
    ncols = len(widths)
    for i, tr in enumerate(tbl.findall(qn('w:tr'))):
        is_head = i == 0 and cell_fill(tr.find(qn('w:tc'))) == HOUSE_HEADER
        trpr = tr.find(qn('w:trPr'))
        if trpr is None:
            trpr = tr.makeelement(qn('w:trPr'), {})
            tr.insert(0, trpr)
        if is_head and trpr.find(qn('w:tblHeader')) is None:
            trpr.append(trpr.makeelement(qn('w:tblHeader'), {}))
        for j, tc in enumerate(tr.findall(qn('w:tc'))):
            tcpr = tc.find(qn('w:tcPr'))
            for ch in list(tcpr):
                if ch.tag.split('}')[1] not in ('tcW', 'gridSpan', 'vMerge', 'vAlign'):
                    tcpr.remove(ch)
            tcw = tcpr.find(qn('w:tcW'))
            if tcw is not None and j < ncols:
                tcw.set(qn('w:w'), str(widths[j]))
                tcw.set(qn('w:type'), 'dxa')
            clean_cell_paragraphs(tc, bold=True if is_head else None)
            if ncols >= 5:
                for r in tc.iter(qn('w:r')):
                    rpr = r.find(qn('w:rPr'))
                    if rpr is None:
                        rpr = r.makeelement(qn('w:rPr'), {})
                        r.insert(0, rpr)
                    rpr.append(rpr.makeelement(qn('w:sz'), {qn('w:val'): '17'}))
    d.add_paragraph()
    append(tbl)


def convert_form_table(tbl_src):
    tbl = copy.deepcopy(tbl_src)
    xml_colors = {'E9F2F2': TINT, 'F6F8FA': 'FFFFFF', '9FB3BA': TEAL, '14344B': NAVY, '007369': TEAL}
    for el in tbl.iter():
        for att in (qn('w:fill'), qn('w:color')):
            v = el.get(att)
            if v in xml_colors:
                el.set(att, xml_colors[v])
    for tc in tbl.iter(qn('w:tc')):
        clean_cell_paragraphs(tc)
    d.add_paragraph()
    append(tbl)


def convert_table(tbl_src):
    trs = tbl_src.findall(qn('w:tr'))
    if len(trs) == 1 and len(trs[0].findall(qn('w:tc'))) == 1:
        return convert_callout(tbl_src)
    if cell_fill(trs[0].find(qn('w:tc'))) == HOUSE_HEADER:
        return convert_data_table(tbl_src)
    return convert_form_table(tbl_src)


for el in src.element.body.iterchildren():
    tag = el.tag.split('}')[1]
    if tag == 'p':
        convert_paragraph(el)
    elif tag == 'tbl':
        convert_table(el)

# retire les images du gabarit qui ne sont plus utilisées dans le corps
used = set(re.findall(r'r:(?:embed|id)="([^"]+)"', d.element.xml))
for rid, rel in list(d.part.rels.items()):
    if rel.reltype.endswith('/image') and rid not in used:
        d.part.drop_rel(rid)

cp = d.core_properties
cp.title = TITLE or src.core_properties.title
cp.author = 'Abaris Advisors'
cp.comments = ''
d.save(OUT)
print('écrit', OUT)

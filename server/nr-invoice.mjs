// NR Wholesale • server-side vector PDF template for an already issued sales record.
// Native Node.js ES module. Input money is integer paise, tax rates are basis points.
import { Buffer } from 'node:buffer'

function check(test, message) {
  if (!test) throw new Error('NR invoice — ' + message)
}
const int = n => Number.isSafeInteger(n) && n >= 0
const money = p => Math.floor(p / 100).toLocaleString('en-IN') + '.' + String(p % 100).padStart(2, '0')
const measure = (text, face = 0, size = 8) => Array.from(text).reduce(
  (w, c) => w + fonts[face][2][c.charCodeAt(0) - 30] * size / 1000, 0
)
const fixed = n => Number(n.toFixed(3))
const units = new Map([
  ['Pcs.', [270.142, 3]], ['BOX', [268.441, 3]], ['CASE', [267.874, 3]],
  ['LADI', [268.441, 3]], ['PKT', [269.008, 3]], ['SET', [269.008, 3]], ['Dozen', [267.307, 2]]
])
const baseline = [683.933,672.027,660.122,648.216,636.311,624.405,612.5,600.594,
  588.689,576.783,564.878,552.972,541.067,529.161,517.256,505.35]
const columns = [37.134,181.984,226.205,261.921,306.709,358.866,395.15,435.402,471.685,511.937]
const rupee = String.fromCharCode(96)

function spell(n) {
  const small = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ')
  if (n < 20) return small[n]
  const withRest = (v, by) => v + (n % by ? ' ' + spell(n % by) : '')
  if (n < 100) return withRest('X X Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ')[Math.floor(n / 10)], 10)
  for (const [by, name] of [[10000000,'Crore'],[100000,'Lakh'],[1000,'Thousand'],[100,'Hundred']]) {
    if (n >= by) return withRest(spell(Math.floor(n / by)) + ' ' + name, by)
  }
}

function validate(o) {
  check(o?.issued === true, 'an issued record is required')
  check(!o.igstPaise && !o.igstBps, 'IGST requires a different approved layout')
  check(o.seller && o.buyer && [o.seller.name, o.buyer.name, o.invoiceNo, o.placeOfSupply].every(
    s => typeof s === 'string' && s.trim()), 'missing party, invoice number or place of supply')
  check(/^\d{2}-\d{2}-\d{4}$/.test(o.date) && /^(0[1-9]|1[012]):[0-5]\d [AP]M$/.test(o.time), 'expected DD-MM-YYYY and hh:mm AM/PM')
  check(Array.isArray(o.lines) && o.lines.length > 0 && o.lines.length <= 9999, 'check line count')
  check(int(o.totalPaise) && Number.isSafeInteger(o.adjustmentPaise) && Math.abs(o.adjustmentPaise) < 100, 'check total or round-off')
  let sum = 0
  for (const [i,r] of o.lines.entries()) {
    const label = 'line ' + (i + 1)
    check(typeof r.description === 'string' && r.description.trim() && r.description.length <= 35, label + ' requires an approved short billing name up to 35 characters')
    check(units.has(r.unit) && int(r.qty) && r.qty > 0, label + ' needs a billing unit and positive whole quantity')
    check([r.listPaise, r.cgstBps, r.sgstBps, r.cgstPaise, r.sgstPaise, r.amountPaise].every(int), label + ' needs complete money and tax fields')
    check(!r.igstPaise && !r.igstBps && r.cgstBps <= 10000 && r.sgstBps <= 10000, label + ' unsupported tax')
    const base = r.qty * r.listPaise
    check(Number.isSafeInteger(base) && (r.amountPaise === base || r.amountPaise === base + r.cgstPaise + r.sgstPaise), label + ' price, tax and amount disagree')
    check((r.cgstBps || !r.cgstPaise) && (r.sgstBps || !r.sgstPaise), label + ' invalid tax amount')
    sum += r.amountPaise
    check(int(sum), 'total is too large')
  }
  check(sum + o.adjustmentPaise === o.totalPaise, 'line amounts and round-off do not match the total')
}

function layout(o) {
  const pages = []
  function next() {
    const page = { start: 0, rows: [], round: false, total: false }
    pages.push(page)
    return page
  }
  let p
  for (let i = 0; i < o.lines.length; i += 16) {
    p = next()
    p.start = i
    p.rows = o.lines.slice(i, i + 16)
  }
  if (o.adjustmentPaise) {
    if (p.rows.length > 14) p = next()
    p.round = true
  }
  const used = p.rows.length + (p.rows.length ? 1 : 0) + (p.round ? 2 : 0)
  if (used + 4 > 17) p = next()
  p.total = true
  return pages
}

function content(o, page) {
  let out = ''
  function text(f, size, x, y, value) {
    if (value == null || value === '') return
    check(typeof value === 'string' && /^[\x20-\x7E\xA0-\xFF]+$/.test(value), 'unsupported text for this WinAnsi template')
    const v = value.replace(/[\\()]/g, c => '\\' + c)
    out += 'BT\n/F' + f + ' ' + size + ' Tf\n0 0 0 rg\n' + fixed(x) + ' ' + fixed(y) + ' Td\n(' + v + ') Tj\nET\n'
  }
  function right(s, x, y, maxWidth, f = 0) {
    const w = measure(s, f)
    check(w <= maxWidth, 'value exceeds column width')
    text(f, 8, x - w, y, s)
  }
  const limits = { 'seller.gstin':184, 'seller.name':238, 'seller.line1':238, 'seller.line2':238,
    'seller.phone':41, 'seller.email':137, 'buyer.name':257, 'buyer.line1':262, 'buyer.line2':262,
    'buyer.gstin':262, invoiceNo:102, placeOfSupply:187 }
  for (const [f,size,x,y,key] of header) {
    const field = key.startsWith('@') ? key.slice(1) : ''
    const value = field ? field.split('.').reduce((v,k) => v[k], o) : key
    if (field && limits[field] && value) check(measure(value,f,size) <= limits[field], 'check width of ' + field)
    text(f,size,x,y,value)
  }
  const n = page.rows.length
  for (const [index, r] of page.rows.entries()) {
    const y = baseline[index]
    const t = (x,v) => text(0,8,x,y,v)
    const aligned = (value, points, length, x, max) => {
      const start = points[value.length]
      if (start == null) right(value,x,y,max)
      else t(start, value.padStart(length,' '))
    }
    aligned(String(page.start + index + 1), {1:23.244, 2:21.543},4,35,20)
    const itemSize = measure(r.description) > 140.9 ? 7 : 8
    check(measure(r.description,0,itemSize) <= 140.9, 'short billing name is too wide')
    text(0,itemSize,39.118,y + (itemSize === 7 ? 1.001 : 0),r.description)
    if (r.hsn) {
      check(measure(r.hsn) < 41, 'check HSN or item name width')
      t(183.969,r.hsn)
    }
    aligned(String(r.qty) + '.00',{4:234.992,5:233.008},8,260.1,32)
    const [x, spaces] = units.get(r.unit)
    t(x,' '.repeat(spaces)+r.unit)
    aligned(money(r.listPaise),{5:319.465,6:317.48,8:315.78},12,356.1,47)
    if (r.cgstBps === 0) t(362.268,'  0.00 %')
    else right(money(r.cgstBps) + ' %',392.5,y,32)
    if (r.cgstPaise) right(money(r.cgstPaise),433.2,y,36)
    if (r.sgstBps === 0) t(438.803,'  0.00 %')
    else right(money(r.sgstBps) + ' %',469.3,y,32)
    if (r.sgstPaise) right(money(r.sgstPaise),509.6,y,36)
    aligned(money(r.amountPaise),{5:527.811,6:526.11,8:524.126},14,569.9,57)
  }
  const hasExtra = n === 14 && page.round
  const bottom = hasExtra ? 483.307 : 495.213
  const edge = hasExtra ? 449.291 : 461.197
  const itemEnd = n === 16 ? 495.213 : n === 14 ? 519.024 : n ? fixed(697.606 - (n + 1) * 11.9055) : 697.606
  let cursor = itemEnd
  if (page.round) {
    const pos = o.adjustmentPaise > 0
    const y = hasExtra ? 505.35 : cursor - 13.673
    text(2,8,296.504,y,pos ? 'Add ' : 'Less')
    text(2,8,314.929,y,' : ')
    text(2,8,324.85,y,pos ? 'Rounded Off (+)' : 'Rounded Off (-)')
    text(0,8,532.346,y,money(Math.abs(o.adjustmentPaise)).padStart(13))
    cursor = fixed(cursor - 23.811)
  }
  if (page.total) {
    text(1,8,449.575,cursor - 13.673,'Grand Total  ')
    text(4,10,502.016,cursor - 14.946,rupee + ' ')
    const total = money(o.totalPaise)
    if (total.length === 9) text(1,8,517.89,cursor - 13.673,total.padStart(14))
    else right(total,570.4,cursor-13.673,56,1)
    const rem = o.totalPaise % 100
    const words = spell(Math.floor(o.totalPaise/100)) + (rem ? ' And ' + spell(rem) + ' Paise' : '') + ' Only'
    check(measure(words,1,10) < 514, 'amount in words exceeds the template')
    text(1,10,18.992,cursor-39.485,'Rupees ')
    text(1,10,58.961,cursor-39.485,words)
  }
  const sig = hasExtra ? 455.727 : 467.633
  text(2,10,18.992,sig,"Receiver's Signature")
  text(2,10,377.858,sig,' '.repeat(29) + 'Authorised Signatory')
  out += '0 0 0 RG\n[]0 d\n0.283 w\n14.457 ' + edge + ' 562.394 ' + fixed(827.433-edge) + ' re S\n'
  function line(x,y,a,b) {
    out += fixed(x)+' '+fixed(y)+' m\n'+fixed(a)+' '+fixed(b)+' l S\n'
  }
  for (const y of [804.756,745.228,721.417,697.606]) line(14.457,y,576.85,y)
  if (n && itemEnd !== bottom) line(14.457,itemEnd,576.85,itemEnd)
  if (page.round) line(14.457,cursor,576.85,cursor)
  if (page.total) line(511.937,cursor-22.11,576.85,cursor-22.11)
  line(14.457,bottom,576.85,bottom)
  line(261.921,804.756,261.921,745.228)
  for (const x of columns) line(x,721.417,x,697.606)
  for (let i=0; i<n; i++) for (const x of columns) line(x,697.606,x,itemEnd)
  if (page.total) line(511.937,cursor,511.937,cursor-22.11)
  line(284.031,bottom,284.031,edge)
  return out
}

export function renderNRInvoice(order) {
  validate(order)
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '']
  const add = obj => objects.push(obj) + ' 0 R'
  const refs = fonts.map(([dictionary, descriptor, widths], i) => {
    const desc = add(descriptor)
    return '/F' + i + ' ' + add(dictionary.replace('WIDTHS', widths.join(' ')).replace('DESC',desc))
  })
  const kids = layout(order).map(page => {
    const stream = content(order,page)
    const ref = add('<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream')
    return add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Contents ' + ref + ' >>')
  })
  objects[1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length +
    ' /Resources << /ProcSet [/PDF /Text /ImageC] /Font << ' + refs.join(' ') + ' >> >> >>'
  let pdf = '%PDF-1.3\n%\xE2\xE3\xCF\xD3\n'
  const offsets = ['0000000000 65535 f \n']
  objects.forEach((obj, i) => {
    offsets.push(String(pdf.length).padStart(10, '0')+' 00000 n \n')
    pdf += (i+1) + ' 0 obj\n' + obj + '\nendobj\n'
  })
  const start = pdf.length
  pdf += 'xref\n0 ' + offsets.length + '\n' + offsets.join('') + 'trailer\n<< /Size ' + offsets.length +
    ' /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF\n'
  return Buffer.from(pdf, 'latin1')
}
// Measured positions in PDF points. The @ fields never contain fixture values.
const header = [
  [0,10,18.992,812.893,"GSTIN"],
  [0,10,58.961,812.893,":"],
  [0,10,70.299,812.893,"@seller.gstin"],
  [2,10,426.898,812.893,"                      Original Copy"],
  [1,11,18.992,788.081,"@seller.name"],
  [1,8,265.323,791.083,"Billed to :"],
  [1,8,313.512,791.083,"@buyer.name"],
  [0,8,18.992,779.177,"@seller.line1"],
  [1,8,260.504,779.177,"  Address :"],
  [0,8,308.693,779.177,"@buyer.line1"],
  [0,8,18.992,767.272,"@seller.line2"],
  [0,8,308.693,767.272,"@buyer.line2"],
  [0,8,18.992,755.366,"Tel./Email :"],
  [0,7,71.433,756.367,"@seller.phone"],
  [0,8,111.685,755.366," /"],
  [0,8,119.622,755.366,"@seller.email"],
  [1,8,260.504,755.366,"  GSTIN"],
  [1,8,300.756,755.366,":"],
  [0,8,308.693,755.366,"@buyer.gstin"],
  [1,8,18.992,731.555,"Invoice No."],
  [1,8,71.433,731.555,":"],
  [1,8,79.37,731.555,"@invoiceNo"],
  [1,8,187.087,731.555,"Dated"],
  [1,8,215.15,731.555,":"],
  [1,6,227.622,733.556,"@date"],
  [1,8,263.339,731.555,"("],
  [1,6,269.008,733.556,"@time"],
  [1,8,299.622,731.555,")"],
  [1,7,315.213,732.556,"Place of Supply"],
  [1,8,375.591,731.555,":"],
  [1,8,383.528,731.555,"@placeOfSupply"],
  [0,8,20.409,707.744,"S.N."],
  [0,8,39.118,707.744,"Goods / Services supplied"],
  [0,8,183.969,707.744,"HSN/SAC"],
  [0,8,232.157,707.744,"  Qty."],
  [0,8,270.142,707.744,"   Unit"],
  [0,8,320.315,707.744,"  List Price"],
  [0,7,361.984,708.745,"CGST (%)"],
  [0,7,399.685,708.745,"CGST Amt."],
  [0,7,438.803,708.745,"SGST (%)"],
  [0,7,476.787,708.745,"SGST Amt."],
  [0,8,518.173,707.744,"     Amount"],
  [0,8,558.709,707.744,"("],
  [3,7,562.11,709.254,"`"],
  [0,8,567.213,707.744,")"]
]
// Font dictionaries and advance widths only. No font programs are copied.
const fonts = [
  ["<< /Type /Font /Subtype /TrueType /Name /F0 /BaseFont /Tahoma /Encoding /WinAnsiEncoding /FirstChar 30 /LastChar 255 /Widths [WIDTHS] /FontDescriptor DESC >>","<< /Type /FontDescriptor /FontName /Tahoma /Ascent 1000 /Descent -206 /ItalicAngle 0 /CapHeight 1000 /Flags 32 /FontBBox [ 0 0 0 0 ] >>",[1000,1000,313,332,401,728,546,976,674,211,382,382,546,728,303,363,303,382,546,546,546,546,546,546,546,546,546,546,353,353,728,728,728,473,909,599,590,601,678,561,521,668,675,373,416,588,497,770,668,707,551,707,620,557,584,656,596,902,580,576,559,382,382,382,728,546,546,525,553,461,553,526,318,553,557,229,282,498,229,840,557,543,553,553,360,446,334,557,498,742,495,498,444,480,382,480,728,500,546,1000,211,546,398,818,546,546,546,1390,557,382,976,1000,559,1000,1000,211,211,401,401,454,546,909,546,876,446,382,908,1000,444,576,313,332,546,546,546,546,382,546,546,928,493,573,728,363,928,546,470,728,493,493,546,568,546,353,546,493,493,573,1000,1000,1000,473,599,599,599,599,599,599,913,601,561,561,561,561,373,373,373,373,698,668,707,707,707,707,707,728,707,656,656,656,656,576,566,548,525,525,525,525,525,525,880,461,526,526,526,526,229,229,229,229,546,557,543,543,543,543,543,728,543,557,557,557,557,498,553,498]],
  ["<< /Type /Font /Subtype /TrueType /Name /F1 /BaseFont /Tahoma,Bold /Encoding /WinAnsiEncoding /FirstChar 30 /LastChar 255 /Widths [WIDTHS] /FontDescriptor DESC >>","<< /Type /FontDescriptor /FontName /Tahoma /Ascent 1000 /Descent -206 /ItalicAngle 0 /CapHeight 1000 /Flags 32 /FontBBox [ 0 0 0 0 ] >>",[1000,1000,293,343,489,818,637,1198,781,275,454,454,637,818,313,431,313,577,637,637,637,637,637,637,637,637,637,637,363,363,818,818,818,566,920,685,686,668,758,615,581,745,764,483,500,696,572,892,770,770,657,770,726,633,612,739,675,1028,685,670,622,454,577,454,818,637,546,598,632,527,629,593,382,629,640,302,363,602,302,953,640,617,629,629,434,514,416,640,578,890,604,575,526,623,637,623,818,501,637,1000,275,637,489,1000,637,637,546,1676,633,424,1036,1000,622,1000,1000,275,275,489,489,637,637,909,546,860,514,424,985,1000,526,670,293,343,637,637,637,637,637,637,546,928,508,703,818,431,928,637,520,818,539,539,546,651,637,363,546,539,539,703,1128,1128,1128,566,685,685,685,685,685,685,988,668,615,615,615,615,483,483,483,483,774,770,770,770,770,770,770,818,770,739,739,739,739,670,659,645,598,598,598,598,598,598,937,527,593,593,593,593,302,302,302,302,620,640,617,617,617,617,617,818,617,640,640,640,640,575,629,575]],
  ["<< /Type /Font /Subtype /TrueType /Name /F2 /BaseFont /Tahoma,Italic /Encoding /WinAnsiEncoding /FirstChar 30 /LastChar 255 /Widths [WIDTHS] /FontDescriptor DESC >>","<< /Type /FontDescriptor /FontName /Tahoma /Ascent 1000 /Descent -206 /ItalicAngle 0 /CapHeight 1000 /Flags 96 /FontBBox [ 0 0 0 0 ] >>",[1000,1000,313,332,401,728,546,976,674,211,382,382,546,728,303,363,303,382,546,546,546,546,546,546,546,546,546,546,353,353,728,728,728,473,909,599,590,601,678,561,521,668,675,373,416,588,497,770,668,707,551,707,620,557,584,656,596,902,580,576,559,382,382,382,728,546,546,525,553,461,553,526,318,553,557,229,282,498,229,840,557,543,553,553,360,446,334,557,498,742,495,498,444,480,382,480,728,500,546,1000,211,546,398,818,546,546,546,1390,557,382,976,1000,559,1000,1000,211,211,401,401,454,546,909,546,876,446,382,908,1000,444,576,313,332,546,546,546,546,382,546,546,928,493,573,728,363,928,546,470,728,493,493,546,568,546,353,546,493,493,573,1000,1000,1000,473,599,599,599,599,599,599,913,601,561,561,561,561,373,373,373,373,698,668,707,707,707,707,707,728,707,656,656,656,656,576,566,548,525,525,525,525,525,525,880,461,526,526,526,526,229,229,229,229,546,557,543,543,543,543,543,728,543,557,557,557,557,498,553,498]],
  ["<< /Type /Font /Subtype /TrueType /Name /F3 /BaseFont /Rupee#20Foradian /Encoding /WinAnsiEncoding /FirstChar 30 /LastChar 255 /Widths [WIDTHS] /FontDescriptor DESC >>","<< /Type /FontDescriptor /FontName /Rupee#20Foradian /Ascent 928 /Descent -236 /ItalicAngle 0 /CapHeight 928 /Flags 32 /FontBBox [ 0 0 0 0 ] >>",[600,600,318,400,460,838,636,950,779,274,390,390,500,838,318,361,318,337,636,636,636,636,636,636,636,636,636,636,337,337,838,838,838,531,1000,684,686,698,770,632,575,775,752,295,295,656,557,862,748,787,603,787,694,634,610,732,684,988,685,610,685,390,337,390,838,500,500,613,634,550,634,615,352,634,634,278,278,579,278,974,634,612,634,634,411,520,392,634,592,818,592,592,525,636,337,636,838,600,636,600,318,636,518,1000,500,500,500,1342,634,400,1070,600,685,600,600,318,318,518,518,590,500,1000,500,1000,520,400,1023,600,525,610,636,400,636,636,636,636,337,500,500,1000,471,612,838,361,1000,500,500,838,400,400,500,636,636,318,500,400,471,612,969,969,969,531,684,684,684,684,684,684,974,698,632,632,632,632,295,295,295,295,775,748,787,787,787,787,787,838,787,732,732,732,732,610,604,630,613,613,613,613,613,613,982,550,615,615,615,615,278,278,278,278,612,634,612,612,612,612,612,838,612,634,634,634,634,592,634,592]],
  ["<< /Type /Font /Subtype /TrueType /Name /F4 /BaseFont /Rupee#20Foradian,Bold /Encoding /WinAnsiEncoding /FirstChar 30 /LastChar 255 /Widths [WIDTHS] /FontDescriptor DESC >>","<< /Type /FontDescriptor /FontName /Rupee#20Foradian /Ascent 928 /Descent -236 /ItalicAngle 0 /CapHeight 928 /Flags 32 /FontBBox [ 0 0 0 0 ] >>",[589,589,312,394,452,822,625,932,765,270,383,383,491,822,312,355,312,331,625,625,625,625,625,625,625,625,625,625,331,331,822,822,822,521,981,671,674,686,755,620,565,760,738,290,290,644,547,847,734,772,592,772,682,623,599,718,671,970,672,599,672,383,331,383,822,491,491,602,623,540,623,604,346,623,622,273,273,568,273,956,622,601,623,623,404,512,385,622,580,802,580,580,515,625,331,625,822,589,625,589,312,625,508,981,491,491,491,1316,623,393,1049,589,672,589,589,312,312,508,508,579,491,981,491,981,512,393,1004,589,515,599,625,394,625,625,625,625,331,491,491,981,463,601,822,355,981,491,491,822,394,394,491,625,625,312,491,394,463,601,951,951,951,521,671,671,671,671,671,671,956,686,620,620,620,620,290,290,290,290,760,734,772,772,772,772,772,822,772,718,718,718,718,599,594,618,602,602,602,602,602,602,963,540,604,604,604,604,273,273,273,273,601,622,601,601,601,601,601,822,601,622,622,622,622,580,623,580]]
]

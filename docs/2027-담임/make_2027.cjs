// 2027 담임용 시트 초안(xlsx) 생성 + 현재 GAS 파서로 읽히는지 시험
// 사용: node docs/2027-담임/make_2027.cjs <출력.xlsx> apps_script.gs
const fs = require('fs'), zlib = require('zlib');
const [out, gsPath] = process.argv.slice(2);
// style: 0 기본, 1 제목, 2 구역띠, 3 머리글, 4 입력(노랑, 글자서식), 5 자동(회색), 6 안내
const sheets = [];
function sheet(name, opt) { const s = { name, rows: [], merges: [], ...opt }; sheets.push(s); return s; }
function set(s, r, c, v, st = 0) { (s.rows[r] = s.rows[r] || [])[c] = { v, st }; }
function row(s, r, vals, st) { vals.forEach((v, i) => set(s, r, i + 1, v, st)); }
const col = n => { let s = ''; while (n) { n--; s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n / 26); } return s; };

/* 시간표 */
const DAYS = ['월', '화', '수', '목', '금'];
const t = sheet('시간표', { widths: [[1, 1, 10, true], [2, 2, 12], [3, 3, 14], [4, 33, 6.5], [34, 34, 24]], freeze: null });
set(t, 1, 2, '2027학년도 담임 시간표', 1);
set(t, 2, 2, '노란 칸에 입력해요. 과목은 아래 시수계산표의 과목명과 똑같이 적어야 시수가 세어져요. 전담 수업은 "전담(영)"처럼 적으면 시수와 진도에서 빠져요.', 6);
row(t, 4, ['[내시간표]', '기본 시간표'], 2); for (let c = 3; c <= 7; c++) set(t, 4, c, '', 2);
row(t, 5, ['컬럼헤더', '교시', ...DAYS], 3);
for (let p = 1; p <= 6; p++) { row(t, 5 + p, ['내시간표', p + '교시']); set(t, 5 + p, 1, '내시간표'); for (let c = 3; c <= 7; c++) set(t, 5 + p, c, '', 4); }
function sem(r, n) {
  set(t, r, 1, '[전체시간표] 2027학년도 ' + n + '학기', 2); for (let c = 2; c <= 34; c++) set(t, r, c, '', 2);
  set(t, r, 2, n + '학기 전체 시간표', 2);
  row(t, r + 1, ['전체헤더', '주', '기간'], 3); row(t, r + 2, ['전체헤더2', '', ''], 3);
  DAYS.forEach((d, i) => { const c = 4 + i * 6; for (let p = 0; p < 6; p++) { set(t, r + 1, c + p, p ? '' : d, 3); set(t, r + 2, c + p, p + 1, 3); } t.merges.push(`${col(c)}${r + 1}:${col(c + 5)}${r + 1}`); });
  set(t, r + 1, 34, '비고', 3); set(t, r + 2, 34, '', 3);
  [2, 3, 34].forEach(c => t.merges.push(`${col(c)}${r + 1}:${col(c)}${r + 2}`));
  for (let w = 1; w <= 22; w++) { const y = r + 2 + w; set(t, y, 1, String(w)); set(t, y, 2, w, 3); for (let c = 3; c <= 34; c++) set(t, y, c, '', 4); }
  return r + 2 + 22;
}
let end = sem(13, 1); end = sem(end + 3, 2);
const h = end + 3, SUBJ = ['국', '수', '사', '과', '도', '실', '체', '음', '미', '영', '창체', '', '', ''], last = 2 + SUBJ.length, chk = last + 1;
set(t, h, 1, '[시수계산표]', 2); set(t, h, 2, '시수계산표: 내가 가르치는 과목만 적고, 학기별 기준 시수를 입력', 2); for (let c = 3; c <= chk; c++) set(t, h, c, '', 2);
row(t, h + 1, ['시수학급', '과목'], 3); SUBJ.forEach((s, i) => set(t, h + 1, 3 + i, s, 4)); set(t, h + 1, chk, '시수체크', 3);
[['시수기준1', '1학기 기준', 4], ['시수실제1', '1학기 실제(자동)', 5], ['시수기준2', '2학기 기준', 4], ['시수실제2', '2학기 실제(자동)', 5]].forEach(([k, label, st], i) => {
  const y = h + 2 + i; set(t, y, 1, k); set(t, y, 2, label, 3); SUBJ.forEach((_, j) => set(t, y, 3 + j, '', st));
  set(t, y, chk, { f: `SUM(C${y}:${col(last)}${y})` }, 5);
});

/* 진도표 · 수업일지 · 학생명단 */
function table(name, head, widths, n, textCols) {
  const s = sheet(name, { widths: widths.map((w, i) => [i + 1, i + 1, w]), freeze: 1 });
  row(s, 1, head, 3);
  for (let r = 2; r <= n; r++) textCols.forEach(c => set(s, r, c, '', 0 === 0 ? 7 : 0));
}
table('진도표', ['완료', '과목', '순서', '기간', '차시', '단원', '학습주제', '준비물', '메모', '학기'], [8, 10, 7, 14, 9, 22, 44, 30, 22, 8], 400, [2, 4, 5, 10]);
table('수업일지', ['순번', '날짜', '교시', '학급', '학생명', '지도내용'], [8, 14, 8, 8, 12, 70], 200, [4]);
table('학생명단', ['번호', '이름'], [8, 16], 41, [2]);
const stu = sheets[3]; for (let n = 1; n <= 40; n++) set(stu, n + 1, 1, n);

/* ---------- xlsx 쓰기 ---------- */
const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const fills = ['185FA5', 'E6F1FB', 'FAEEDA', 'F0F0F0'];
const xf = (font, fill, border, num, align) => `<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1"${align ? ' applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' : '/>'}`;
const styles = `${X}<styleSheet ${NS}><fonts count="5"><font><sz val="10"/><name val="맑은 고딕"/></font><font><b/><sz val="14"/><color rgb="FF185FA5"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><color rgb="FF185FA5"/><name val="맑은 고딕"/></font><font><sz val="9"/><color rgb="FF777777"/><name val="맑은 고딕"/></font></fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fills.map(c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/></patternFill></fill>`).join('')}</fills><borders count="2"><border/><border>${['left', 'right', 'top', 'bottom'].map(s => `<${s} style="thin"><color rgb="FFCCCCCC"/></${s}>`).join('')}</border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="8">${xf(0, 0, 0, 0)}${xf(1, 0, 0, 0)}${xf(2, 2, 0, 0)}${xf(3, 3, 1, 0, true)}${xf(0, 4, 1, 49, true)}${xf(0, 5, 1, 0, true)}${xf(4, 0, 0, 0)}${xf(0, 0, 0, 49)}</cellXfs></styleSheet>`;
function sheetXml(s) {
  let d = '';
  s.rows.forEach((r, ri) => { if (!r) return; d += `<row r="${ri}">`; r.forEach((c, ci) => { if (!c) return; const a = `r="${col(ci)}${ri}" s="${c.st}"`;
    if (c.v && c.v.f) d += `<c ${a}><f>${c.v.f}</f></c>`; else if (typeof c.v === 'number') d += `<c ${a}><v>${c.v}</v></c>`; else if (c.v === '') d += `<c ${a}/>`; else d += `<c ${a} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`; }); d += '</row>'; });
  const pane = s.freeze ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${s.freeze}" topLeftCell="A${s.freeze + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : '';
  return `${X}<worksheet ${NS}>${pane}<cols>${s.widths.map(([a, b, w, hide]) => `<col min="${a}" max="${b}" width="${w}" customWidth="1"${hide ? ' hidden="1"' : ''}/>`).join('')}</cols><sheetData>${d}</sheetData>${s.merges.length ? `<mergeCells count="${s.merges.length}">${s.merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}</worksheet>`;
}
const files = {
  '[Content_Types].xml': `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
  '_rels/.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml': `${X}<workbook ${NS} xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${s.name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`,
  'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
  'xl/styles.xml': styles,
};
sheets.forEach((s, i) => files[`xl/worksheets/sheet${i + 1}.xml`] = sheetXml(s));
const parts = [], dir = []; let off = 0;
for (const [name, text] of Object.entries(files)) {
  const n = Buffer.from(name), raw = Buffer.from(text), data = zlib.deflateRawSync(raw), crc = zlib.crc32(raw);
  const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(0x800, 6); l.writeUInt16LE(8, 8); l.writeUInt16LE(33, 12); l.writeUInt32LE(crc, 14); l.writeUInt32LE(data.length, 18); l.writeUInt32LE(raw.length, 22); l.writeUInt16LE(n.length, 26);
  const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); l.copy(c, 6, 4, 30); c.writeUInt32LE(off, 42);
  parts.push(l, n, data); dir.push(c, n); off += 30 + n.length + data.length;
}
const cd = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(dir.length / 2, 8); e.writeUInt16LE(dir.length / 2, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
fs.writeFileSync(out, Buffer.concat([...parts, cd, e]));

/* ---------- 지금 서버 파서로 시험: 샘플 값을 넣고 읽어 봄 ---------- */
const src = fs.readFileSync(gsPath, 'utf8');
const a = src.indexOf('function loadAllTimetables_new'), b = src.indexOf('// ==================== 시간표 시트 4구역');
const parse = new Function(src.slice(a, b) + 'return loadAllTimetables_new;')();
const grid = []; for (let r = 1; r < t.rows.length; r++) { const g = Array(35).fill(''); (t.rows[r] || []).forEach((c, i) => { if (c && typeof c.v !== 'object') g[i - 1] = c.v; }); grid.push(g); }
grid[5][2] = '국'; grid[15][2] = '3. 2- 3. 5'; grid[15][3] = '국'; grid[15][4] = '전담(영)'; grid[h][2] = grid[h][2]; grid[h + 1][2] = 68;
const writes = [];
const res = parse({ getRange: (r, c, n) => n ? { getValues: () => grid } : { setValue: v => writes.push([r, c, v]) } }, grid.length);
console.log(JSON.stringify({ my1: res.myTT[1], weeks1: res.fullTimetable.s1.length, weeks2: res.fullTimetable.s2.length, first: res.fullTimetable.s1[0].period, subjects: res.subjectHoursClasses, kor: res.subjectHoursData['국'], writeBackRows: [...new Set(writes.map(w => w[0]))], bytes: fs.statSync(out).size }));

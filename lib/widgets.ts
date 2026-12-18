// @ts-nocheck
/* eslint-disable */
/* Interaktiv vidjetlar (asl loyihadan ko'chirilgan, DOM asosida) */
import { shuffle, uniq } from "@/lib/uz";
import { PROJECT } from "@/lib/project";
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.prototype.slice.call((el || document).querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ic = (id, cls) => '<svg' + (cls ? ' class="' + cls + '"' : '') + '><use href="#i-' + id + '"/></svg>';
function get(k, d) { try { var v = localStorage.getItem(PROJECT.ls + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function put(k, v) { try { localStorage.setItem(PROJECT.ls + k, JSON.stringify(v)); } catch (e) {} }

export function casesWidget(el, cases) {
    var html = '<div class="h2">Vaziyatli masalalar (Case-study)</div><p class="section-f" style="margin:-4px 4px 12px">Huquqiy yoki bioetik vaziyatni öqing va qonunçilikka eng mos qarorni tanlang.</p>';
    html += cases.map(function (c, ci) {
      return '<div class="card" data-c="' + ci + '"><h3>' + ic('scale') + esc(c.title) + '</h3><p>' + esc(c.situation) + '</p><p><b>' + esc(c.question) + '</b></p>' +
        c.options.map(function (o, k) { return '<button class="case-opt" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '<div class="ex"></div></div>';
    }).join('');
    el.innerHTML = html;
    $$('[data-c]', el).forEach(function (card) {
      var c = cases[+card.getAttribute('data-c')];
      $$('.case-opt', card).forEach(function (b) {
        b.onclick = function () {
          if (card.classList.contains('answered')) return;
          card.classList.add('answered');
          var k = +b.getAttribute('data-k');
          $$('.case-opt', card).forEach(function (x) { var kk = +x.getAttribute('data-k'); if (kk === c.best) x.classList.add('ok'); else if (kk === k) x.classList.add('bad'); });
          $('.ex', card).innerHTML = '<div class="explain"><b>' + (k === c.best ? '✓ Töğri qaror. ' : 'Töğri javob belgilandi. ') + '</b>' + esc(c.explain) + '</div>';
        };
      });
    });
  }

  /* ---------- 1. Bioetikaning 4 tamoyili (Bochamp–Childress) ---------- */
  var BIO_P = [
    ['1', 'Avtonomiya (Autonomy)', 'Bemorning erkin tanlov huquqi', 'Bemor öz soğliği, taşxisi va davolaş usullari haqida töliq maʼlumot oliş hamda erkin, ongli rozilik beriş yoki muolajadan voz keçiş huquqiga ega.', 'Har qanday tibbiy aralaşuvdan oldin yozma xabardor rozilik (informed consent) olinadi.', 'blue'],
    ['2', 'Zarar yetkazmaslik (Non-maleficence)', 'Primum non nocere — avvalo zarar yetkazma', 'Tibbiyot xodimi bemorga jismoniy, ruhiy yoki axloqiy zarar yetkazadigan harakatlardan tiyilişi, xavfsizlik va antiseptika qoidalariga qatʼiy amal qilişi şart.', 'Dori dozasini va allergik anamnezni ikki marta tekşiriş — uşbu tamoyilning amaliy ifodasi.', 'teal'],
    ['3', 'Foyda keltiriş (Beneficence)', 'Bemor manfaati yölida faol harakat', 'Şifokor, farmatsevt va hamşira nafaqat zarardan saqlanişi, balki bemorning ahvolini yaxşilaş, oğriqni kamaytiriş va hayot sifatini oşiriş uçun faol çoralar körişi kerak.', 'Profilaktik emlaş, bemorga töğri parvariş va dori qöllaş tartibini tuşuntiriş.', 'green'],
    ['4', 'Adolat (Justice)', 'Tibbiy yordamdan teng foydalaniş', 'Barça bemorlarga millati, jinsi, yoşi, ijtimoiy mavqei yoki moddiy ahvolidan qatʼi nazar teng va sifatli tibbiy yordam körsatilişi lozim.', 'Şoşilinç yordam navbati taniş-bilişlikka emas, balki klinik oğirlik darajasiga (triaj) köra belgilanadi.', 'indigo']
  ];
  function bioethicsWidget(el) {
    el.innerHTML = '<div class="h2">Bioetikaning 4 asosiy tamoyili (Bochamp–Childress)</div>' +
      '<p class="section-f" style="margin:-4px 4px 12px">Har bir tamoyilni bosib, mazmuni va tibbiy amaliyotdagi qöllanilişini köring.</p>' +
      '<div class="group steps">' + BIO_P.map(function (s, i) {
        return '<div class="stepc c-' + s[5] + '" data-i="' + i + '"><div class="L">' + s[0] + '</div><div class="grow"><b>' + esc(s[1]) + '</b><div class="d">' + esc(s[2]) + '</div><div class="more">' + esc(s[3]) + '<span class="say">' + esc(s[4]) + '</span></div></div>' + ic('chev', 'chev') + '</div>';
      }).join('') + '</div><div class="btn-row"><button class="btn tinted" id="bioAll">Barçasini oçiş</button></div>';
    $$('.stepc', el).forEach(function (s) { s.onclick = function () { s.classList.toggle('open'); }; });
    $('#bioAll', el).onclick = function () { $$('.stepc', el).forEach(function (s) { s.classList.add('open'); }); };
  }

  /* ---------- 2. Mehnat şartnomasi va sinov muddati tekşirgiçi ---------- */
  var CATS = {
    regular:  { name: 'Oddiy tibbiyot xodimi (hamşira, feldşer, farmatsevt)', prob: '3 oygaça belgilanişi mumkin', notice: '14 kalendar kun (xodim taşabbusi bilan)', note: 'ÖzR Mehnat kodeksi 129-moddaga köra umumiy dastlabki sinov muddati 3 oydan oşmasligi kerak. Vaqtinça mehnatga qobiliyatsizlik davri sinov muddatiga kirmaydi.' },
    manager:  { name: 'Taşkilot rahbari, boş şifokor, boş hisobçi', prob: '6 oygaça belgilanişi mumkin', notice: '2 oy (rahbar) / 1 oy (örinbosar va boş hisobçi)', note: 'Mehnat kodeksi 129-modda 2-qism: taşkilot rahbarlari, ularning örinbosarlari, boş buxgalterlar va filial rahbarlari uçun sinov muddati 6 oygaça uzaytirilişi mumkin.' },
    pregnant: { name: 'Homilador ayol yoki 3 yoşgaça bolasi bor ayol', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun (xodim taşabbusi)', note: 'Mehnat kodeksi 129-modda 3-qism: homilador ayollar hamda 3 yoşga tölmagan bolasi bor ayollarni işga qabul qilişda dastlabki sinov belgilanişi qatʼiyan taqiqlanadi.' },
    grad:     { name: 'Texnikum / OTM bitiruvçisi (birinçi marta, 3 yil içida)', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun', note: 'Taʼlim taşkilotini tamomlagan kundan eʼtiboran 3 yil içida birinçi marta öz mutaxassisligi böyiça işga kirayotgan bitiruvçilarga dastlabki sinov belgilanmaydi.' },
    minor:    { name: '18 yoşga tölmagan xodim', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun', note: '18 yoşga tölmagan şaxslarga dastlabki sinov belgilanmaydi, şuningdek ular uçun qisqartirilgan iş vaqti (16–18 yoş: 36 soat/hafta) va 30 kunlik taʼtil kafolatlanadi.' },
    short:    { name: '6 oygaça muddatli mehnat şartnomasi', prob: 'Sinov muddati BELGILANMAYDI', notice: '14 kalendar kun (yoki muddat tugaşi bilan)', note: '6 oygaça muddatga tuzilgan mehnat şartnomalarida dastlabki sinov belgilanişi mumkin emas (MK 129-modda).' }
  };
  function contractWidget(el) {
    el.innerHTML = '<div class="h2">Mehnat şartnomasi va sinov muddati tekşirgiçi</div>' +
      '<div class="card"><p class="muted" style="font-size:14.5px">ÖzR Mehnat kodeksi (129 va 160-moddalar) asosida xodim toifasini tanlang:</p>' +
      '<div class="calc-grid"><div class="calc-field"><label for="catSel">Xodim toifasi</label><select class="calc-select" id="catSel">' +
      Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + esc(CATS[k].name) + '</option>'; }).join('') +
      '</select></div></div><div class="calc-result" id="catOut"></div></div>';
    function upd() {
      var c = CATS[$('#catSel', el).value];
      $('#catOut', el).innerHTML = '<h4>' + esc(c.name) + '</h4>' +
        '<p><b>Dastlabki sinov muddati:</b> ' + esc(c.prob) + '</p>' +
        '<p><b>Öz xohişi bilan böşaş ogohlantirişi:</b> ' + esc(c.notice) + '</p>' +
        '<p>' + esc(c.note) + '</p>';
    }
    $('#catSel', el).onchange = upd;
    upd();
  }

  /* ---------- 3. Tibbiyot xodimi iş vaqti va ta'til kalkulyatori ---------- */
  function worktimeWidget(el) {
    el.innerHTML = '<div class="h2">İş vaqti va mehnat taʼtili kalkulyatori</div>' +
      '<div class="card"><p class="muted" style="font-size:14.5px">Yangi Mehnat kodeksi böyiça tibbiyot va farmatsiya xodimining haftalik iş vaqti hamda yillik taʼtilini hisoblang:</p>' +
      '<div class="calc-grid">' +
      '<div class="calc-field"><label for="wtRole">Faoliyat turi</label><select class="calc-select" id="wtRole">' +
      '<option value="med">Tibbiyot xodimi (hamşira, feldşer, şifokor)</option>' +
      '<option value="harm">Noqulay / zararli şaroit (rentgen, yuqumli bölim)</option>' +
      '<option value="pharm">Farmatsevt / umumiy maʼmuriy xodim</option>' +
      '<option value="minor">18 yoşga tölmagan xodim</option>' +
      '</select></div>' +
      '<div class="calc-field"><label for="wtStaj">Bitta taşkilotdagi iş staji</label><select class="calc-select" id="wtStaj">' +
      '<option value="0">5 yilgaça (0 qöşimça kun)</option>' +
      '<option value="2">5–10 yil (+2 kalendar kun)</option>' +
      '<option value="4">10–15 yil (+4 kalendar kun)</option>' +
      '<option value="6">15–20 yil (+6 kalendar kun)</option>' +
      '<option value="8">20 yildan ortiq (+8 kalendar kun)</option>' +
      '</select></div></div><div class="calc-result" id="wtOut"></div></div>';
    function upd() {
      var role = $('#wtRole', el).value, staj = +$('#wtStaj', el).value;
      var hours = role === 'pharm' ? 40 : 36;
      var base = role === 'minor' ? 30 : 21;
      var extra = role === 'harm' ? 12 : (role === 'med' ? 6 : 0);
      var total = base + extra + staj;
      $('#wtOut', el).innerHTML = '<h4>Hisob-kitob natijasi</h4>' +
        '<p><b>Haftalik iş vaqti meʼyori:</b> ' + hours + ' soat' + (hours < 40 ? ' (qisqartirilgan iş vaqti — MK 183-modda)' : ' (normal iş vaqti — MK 182-modda)') + '</p>' +
        '<p><b>Yillik asosiy taʼtil:</b> ' + base + ' kalendar kun (MK 217-modda)</p>' +
        '<p><b>Kasbiy/şaroit qöşimça taʼtil (namunaviy):</b> +' + extra + ' kun</p>' +
        '<p><b>Staj uçun qöşimça taʼtil (MK 220-modda):</b> +' + staj + ' kun</p>' +
        '<p><b>Jami yillik mehnat taʼtili:</b> ' + total + ' kalendar kun</p>';
    }
    $('#wtRole', el).onchange = $('#wtStaj', el).onchange = upd;
    upd();
  }

  /* ---------- 4. Mehnat nizolari va intizomiy jazo algoritmi ---------- */
  var DISP = [
    ['1', 'Intizomiy jazo turlari (MK 312-modda)', 'Faqat 3 ta qonuniy çora mavjud', 'İş beruvçi faqat quyidagi jazolarni qöllaşi mumkin: 1) Hayfsan; 2) Örtaça oylik iş haqining 30% gaça (içki tartib qoidalarida közda tutilgan bölsa 50% gaça) jarima; 3) Mehnat şartnomasini bekor qiliş.', 'Qonunda nazarda tutilmagan boşqa jazo turlarini qöllaş taqiqlanadi.', 'red'],
    ['2', 'Jazo qöllaş muddatlari (MK 314-modda)', '1 oy va 6 oy qoidasi', 'Intizomiy jazo nojöya xatti-harakat aniqlangan kundan boşlab 1 oydan keçiktirmay (sodir etilgan kundan 6 oydan, taftiş natijasida 2 yildan keçiktirmay) qöllaniladi.', 'Jazo qöllaşdan oldin xodimdan albatta yozma tuşuntiriş xati talab qilinişi şart.', 'orange'],
    ['3', 'Mehnat nizolari komissiyasi (MNK)', 'Sudgaça hal qiliş bosqiçi', 'Xodim va iş beruvçi örtasidagi yakka mehnat nizosi avval taşkilotdagi MNKga (teng sonli xodim va iş beruvçi vakillaridan iborat) topşirilişi mumkin. Körib çiqiş muddati — 10 kun.', 'MNK qaroridan norozi taraf 10 kun içida sudga murojaat qiliş huquqiga ega.', 'indigo'],
    ['4', 'Sudga murojaat qiliş muddatlari (MK 560-modda)', '3 oy / 6 oy / muddatsiz', 'İşga tiklaş nizolari böyiça — buyruq nusxasi berilgan kundan 3 oy; boşqa mehnat nizolari böyiça — huquq buzilganini bilgan kundan 6 oy; xodim soğliğiga yetkazilgan zarar böyiça — muddat çeklanmaydi.', 'Xodimlar mehnat nizolari böyiça sudda davlat bojini tölaşdan ozod qilinadi.', 'blue']
  ];
  function disputeWidget(el) {
    el.innerHTML = '<div class="h2">Intizomiy jazo va mehnat nizosi algoritmi</div>' +
      '<p class="section-f" style="margin:-4px 4px 12px">Har bir bosqiçni bosib, ÖzR Mehnat kodeksi talablari va muddatlarini köring.</p>' +
      '<div class="group steps">' + DISP.map(function (s, i) {
        return '<div class="stepc c-' + s[5] + '" data-i="' + i + '"><div class="L">' + s[0] + '</div><div class="grow"><b>' + esc(s[1]) + '</b><div class="d">' + esc(s[2]) + '</div><div class="more">' + esc(s[3]) + '<span class="say">' + esc(s[4]) + '</span></div></div>' + ic('chev', 'chev') + '</div>';
      }).join('') + '</div><div class="btn-row"><button class="btn tinted" id="dpAll">Barçasini oçiş</button></div>';
    $$('.stepc', el).forEach(function (s) { s.onclick = function () { s.classList.toggle('open'); }; });
    $('#dpAll', el).onclick = function () { $$('.stepc', el).forEach(function (s) { s.classList.add('open'); }); };
  }

  export var WIDGETS = { bioethics: bioethicsWidget, contract: contractWidget, worktime: worktimeWidget, dispute: disputeWidget };

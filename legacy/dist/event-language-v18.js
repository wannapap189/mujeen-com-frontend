(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenEventLanguage=api})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 // Exact source titles only: a changed title never inherits an outdated translation.
 const titles={
 '元清觀民俗文物常態特展':['นิทรรศการประจำ: วัตถุทางวัฒนธรรมพื้นบ้านแห่งหยวนชิงกวน','Yuanqing Temple: permanent folk-cultural objects exhibition'],
 '西方浪漫．臺灣製造—70年代臺灣瓷偶產業的故事':['ความโรแมนติกแบบตะวันตก ผลิตในไต้หวัน: เรื่องราวอุตสาหกรรมตุ๊กตากระเบื้องเคลือบยุค 1970','Western romance, made in Taiwan: the porcelain figurine industry in the 1970s'],
 '國史館臺灣文獻館文物大樓常設展':['นิทรรศการถาวรในอาคารวัตถุทางวัฒนธรรม หอจดหมายเหตุประวัติศาสตร์ไต้หวัน','Permanent exhibition at the Taiwan Historica Cultural Relics Building'],
 '烽火船說 - 水下文化資產特展':['เรื่องเล่าเรือในเปลวสงคราม: นิทรรศการพิเศษมรดกวัฒนธรรมใต้น้ำ','Ships in wartime: a special exhibition of underwater cultural heritage'],
 '鹿港民俗文物典藏展':['นิทรรศการคอลเลกชันวัฒนธรรมพื้นบ้านลู่กั่ง','Lukang folk-cultural collection exhibition'],
 '媽祖文物展':['นิทรรศการวัตถุทางวัฒนธรรมเกี่ยวกับเจ้าแม่มาจู่','Mazu cultural objects exhibition']
 };
 const places={
 '元清觀民藝館':['พิพิธภัณฑ์ศิลปะพื้นบ้านหยวนชิงกวน','Yuanqing Folk Arts Museum'],
 '苗栗工藝產業研發分館':['ศูนย์วิจัยและพัฒนาอุตสาหกรรมหัตถกรรม สาขาเหมียวลี่','Miaoli Craft Industry Research and Development Branch'],
 '國史館臺灣文獻館':['หอจดหมายเหตุประวัติศาสตร์ไต้หวัน','Taiwan Historica'],
 '文化部文化資產園區':['อุทยานมรดกวัฒนธรรม กระทรวงวัฒนธรรมไต้หวัน','Cultural Heritage Park, Taiwan Ministry of Culture'],
 '鹿港民俗文物館':['พิพิธภัณฑ์วัฒนธรรมพื้นบ้านลู่กั่ง','Lukang Folk Arts Museum'],
 '南瑤宮媽祖文化館':['หอวัฒนธรรมเจ้าแม่มาจู่ วัดหนานเหยา','Nanyao Temple Mazu Cultural Museum']
 };
 const key=s=>String(s||'').normalize('NFC').replace(/\s+/g,' ').trim();
 function localize(value,type,locale){const source=String(value||''),translated=(type==='title'?titles:places)[key(source)];return {source,text:locale===2?source:translated?.[locale]||source,translated:locale!==2&&Boolean(translated)}}
 function related(title){if(/媽祖|天后/.test(title))return 'mazu';if(/觀音|觀世音/.test(title))return 'guanyin';if(/關公|關羽/.test(title))return 'guanyu-and-integrity';return null}
 return {localize,related};
});

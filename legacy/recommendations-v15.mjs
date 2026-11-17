const topic=(id,label,articles)=>({id,label,articles});
export const recommendations=[
 {id:'health',label:['ใจและพื้นที่ชีวิต','Mind & living spaces','心情與生活空間'],intro:['เริ่มจากสิ่งที่ปรับได้ในพื้นที่รอบตัว แล้วอ่านมุมมองฮวงจุ้ยโดยแยกความเชื่อออกจากคำแนะนำดูแลสุขภาพ','Start with practical changes around you, then explore feng shui perspectives separately from health advice.','從身邊可調整的小事開始，將風水觀點與健康照護建議分開理解。'],topics:[
 topic('rest',['กลับบ้านแล้วยังพักไม่ได้','Hard to switch off at home','回家後仍難以放鬆'],['work-rest-boundary','feng-shui-bedroom','lotus-and-calm']),
 topic('bedroom',['จัดห้องนอนอย่างไรดี','Reconsidering the bedroom','想重新整理臥室'],['feng-shui-bedroom','feng-shui-curtains','maoshan-feng-shui']),
 topic('air',['บ้านอับ อยู่ไม่สบาย','A stuffy, uncomfortable home','家中悶熱、不舒適'],['air-conditioning-care','welcoming-living-room','yin-yang']),
 topic('light',['ตึกข้างบ้านบังแสง','A nearby building blocks light','鄰近大樓遮擋採光'],['tall-building-near-home','feng-shui-curtains','front-yard-assessment']),
 topic('entry',['ทางเข้าบ้านรกและอึดอัด','A crowded entrance','入口雜亂、擁擠'],['front-yard-assessment','feng-shui-front-door','door-gods'])]},
 {id:'finance',label:['การเงินและการค้า','Money & business','財務與生意'],intro:['ชวนสำรวจปัญหาที่เกิดขึ้นจริง พร้อมมุมมองจากศาสตร์ฮวงจุ้ยและสิ่งที่ลงมือปรับได้ โดยไม่รับรองผลด้านรายได้','Explore a practical problem alongside feng shui perspectives and actionable observations, without promises of income.','把實際問題、風水觀點與可採取的觀察方法放在一起思考，不承諾收入成果。'],topics:[
 topic('saving',['เก็บเงินไม่อยู่','Money slips away','總是留不住錢'],['money-leaks-home','feng-shui-kitchen','caishen']),
 topic('pressure',['ภาระหนี้และความกดดัน','Debt and pressure','債務與壓力'],['debt-home-zones','money-leaks-home','work-rest-boundary']),
 topic('money-talk',['คุยเรื่องเงินกับคนรัก','Talking about money together','與伴侶談金錢'],['money-talk-couples','communication-at-home','shared-office-boundaries']),
 topic('quiet-shop',['ร้านเงียบ ลูกค้าไม่เข้า','A quiet shop','店舖冷清、客人少'],['shop-sales-slow','feng-shui-front-door','caishen-worship-ajarn']),
 topic('online',['ขายออนไลน์แต่คนไม่สนใจ','Online shop gets overlooked','網店乏人留意'],['online-shop-presence','desk-reset','questions-for-learning']),
 topic('negotiation',['เจรจาธุรกิจไม่ลงตัว','Business talks get stuck','生意談判陷入僵局'],['business-talk-stuck','guanyu-and-integrity','meaning-before-faith'])]},
 {id:'career',label:['งานและการเรียนรู้','Work & learning','工作與學習'],intro:['สำรวจโต๊ะทำงาน สภาพแวดล้อม และวิธีเริ่มลงมือใหม่ พร้อมอ่านเรื่องราวที่สัมพันธ์กับความตั้งใจของคุณ','Explore your desk, surroundings and ways to start again, with stories connected to your intentions.','檢視書桌、環境與重新行動的方法，閱讀與你的心意相關的故事。'],topics:[
 topic('stalled',['งานไม่ก้าวหน้า','Feeling stuck at work','工作停滯不前'],['career-stalled','questions-for-learning','facai-ajarn-khaek']),
 topic('focus',['โต๊ะรก ไม่มีสมาธิ','A cluttered desk','書桌雜亂、難以專注'],['desk-reset','feng-shui','kui-xing-ajarn']),
 topic('always-on',['งานตามกลับมาที่บ้าน','Work follows you home','工作一直帶回家'],['work-rest-boundary','feng-shui-bedroom','lotus-and-calm']),
 topic('restart',['เริ่มงานหรือธุรกิจใหม่','Starting something new','開始新工作或生意'],['online-shop-presence','shop-sales-slow','maoshan-feng-shui'])]},
 {id:'love',label:['ความสัมพันธ์','Relationships','人際與親密關係'],intro:['เริ่มจากพื้นที่ที่ใช้ร่วมกันและการรับฟัง ให้เรื่องราวทางวัฒนธรรมเป็นอีกมุมมองในการดูแลความสัมพันธ์','Begin with shared spaces and listening, using cultural stories as another perspective on caring for relationships.','從共享空間與傾聽開始，讓文化故事成為照顧關係的另一個角度。'],topics:[
 topic('conversation',['คุยกันแล้วไม่เข้าใจ','Conversations go nowhere','談話總是難以理解彼此'],['communication-at-home','guanyin','guanyu-and-integrity']),
 topic('family',['คนในบ้านห่างกัน','Family feels distant','家人漸漸疏遠'],['shared-dining-space','chinese-new-year-reunion','moon-festival']),
 topic('welcome',['บ้านไม่ชวนให้อยู่ร่วมกัน','Home feels unwelcoming','家中缺少相聚的溫度'],['welcoming-living-room','shared-dining-space','chinese-tea-offering']),
 topic('space',['อยากเริ่มความสัมพันธ์ใหม่','Room for a new relationship','為新關係留出空間'],['relationship-space','communication-at-home','double-happiness'])]}
];

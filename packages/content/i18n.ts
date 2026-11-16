import type {Locale} from "./types";
const rows={
 loading:["กำลังโหลด…","Loading…","正在加載…"],error:["ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง","Unable to complete the request. Please try again.","操作未完成，請重試。"],
 save:["บันทึกเรื่องนี้","Save story","收藏故事"],saved:["บันทึกแล้ว","Saved","已收藏"],removed:["นำออกจากเรื่องที่บันทึกแล้ว","Removed from saved stories","已取消收藏"],
 savedGuest:["บันทึกบนอุปกรณ์นี้แล้ว","Saved on this device","已保存在此設備"],savedMember:["บันทึกในบัญชีแล้ว","Saved to your account","已保存到賬戶"],
 all:["ทั้งหมด","All","全部"],search:["ค้นหาบทความ","Search articles","搜索文章"],noResults:["ยังไม่มีเรื่องที่ตรงกับตัวเลือก","No stories match your selection","暫無匹配的故事"],
 articles:["คลังความรู้","Knowledge library","知識庫"],savedTitle:["เรื่องที่บันทึกไว้","Saved stories","收藏的故事"],
 interestTitle:["ตอนนี้คุณอยากสำรวจเรื่องไหน?","What would you like to explore?","今天想探索什麼？"],
 interestDeck:["เลือกสิ่งที่สนใจ แล้วค้นพบเรื่องราวที่เชื่อมโยงกับคุณ","Choose an interest and discover stories that connect with you.","選擇興趣，發現與你相關的故事。"],
 health:["สุขภาพและใจ","Wellbeing","身心平衡"],finance:["การเงิน","Prosperity","財富"],career:["การงาน","Work & purpose","事業"],love:["ความสัมพันธ์","Relationships","關係"],
 recommend:["ดูคำแนะนำสำหรับคุณ","Discover your next chapter","查看推薦"],recommendTitle:["เรื่องน่าอ่านสำหรับคุณ","Stories for your next chapter","為你推薦的故事"],
 account:["My MUJEEN","My MUJEEN","My MUJEEN"],accountDeck:["พื้นที่เก็บเรื่องที่คุณสนใจ แต้มการเรียนรู้ และคำขอจอง","Your saved stories, learning points and booking requests.","收藏故事、學習積分及預約請求。"],
 signin:["เข้าสู่ระบบ","Sign in","登錄"],signup:["สร้างบัญชี","Create account","創建賬戶"],signout:["ออกจากระบบ","Sign out","退出登錄"],
 name:["ชื่อที่แสดง","Display name","顯示名稱"],email:["อีเมล","Email","郵箱"],password:["รหัสผ่าน อย่างน้อย 12 ตัวอักษร","Password, at least 12 characters","密碼至少 12 個字符"],
 existing:["ใช้บัญชีมูจีนเดิม / LINE","Existing MUJEEN account / LINE","原 MUJEEN 賬戶 / LINE"],
 separateAccount:["บัญชีสำหรับเว็บรุ่นพัฒนา ยังไม่เชื่อมกับสมาชิกเว็บเดิม","Development-site account; existing-site membership is not connected yet.","開發版網站賬戶，尚未連接原網站會員。"],
 interests:["ความสนใจของคุณ","Your interests","你的興趣"],saveProfile:["บันทึกความสนใจ","Save interests","保存興趣"],profileSaved:["บันทึกความสนใจแล้ว","Interests saved","興趣已保存"],
 points:["แต้มการเรียนรู้","Learning points","學習積分"],pointsNote:["แต้มทดลอง ยังไม่เปิดแลกสิทธิประโยชน์","Demo points; redemption is not enabled.","演示積分，尚不能兌換權益。"],
 requests:["คำขอจองของฉัน","My booking requests","我的預約請求"],noBookings:["ยังไม่มีคำขอจอง","No booking requests yet","暫無預約請求"],requested:["รับคำขอแล้ว รอการติดต่อยืนยัน","Request received; confirmation is pending","已收到請求，等待確認"],
 gameTitle:["Culture Quest · เล่น เรียนรู้ เก็บแต้ม","Culture Quest · Play, learn, collect","文化問答 · 探索與學習"],next:["คำถามถัดไป","Next question","下一題"],
 correct:["ตอบถูกแล้ว","That's right","回答正確"],learn:["มาดูคำอธิบายกัน","Let's explore the explanation","看看解釋"],review:["ตอบแล้ว คะแนนจะไม่เพิ่มซ้ำ","Already answered; no duplicate points","已回答，不會重複獲得積分"],
 readMore:["อ่านเรื่องราวต่อ","Read the story","閱讀故事"],loginGame:["เข้าสู่ระบบเพื่อเล่นและเก็บแต้ม","Sign in to play and save your points","登錄即可答題並保存積分"],
 bookingTitle:["ส่งคำขอจองบริการ","Request this experience","提交預約請求"],bookingNote:["ทีมงานจะติดต่อยืนยันวัน เวลา และรายละเอียด ยังไม่มีการชำระเงินในขั้นตอนนี้","The team will confirm timing and details. No payment is taken here.","團隊將聯繫確認時間及詳情，此步驟不收款。"],
 date:["วันที่สนใจ (ไม่บังคับ)","Preferred date (optional)","希望日期（可選）"],notes:["รายละเอียดเพิ่มเติม","Additional details","補充說明"],sendRequest:["ส่งคำขอ","Send request","提交請求"],
 loginBooking:["เข้าสู่ระบบเพื่อส่งคำขอจอง","Sign in to send a booking request","登錄後提交預約請求"],retry:["ลองอีกครั้ง","Try again","重試"],
 INVALID_CREDENTIALS:["อีเมลหรือรหัสผ่านไม่ถูกต้อง","Email or password is incorrect.","郵箱或密碼不正確。"],
 REGISTRATION_FAILED:["สร้างบัญชีนี้ไม่ได้ ลองเข้าสู่ระบบแทน","Unable to create this account. Try signing in.","無法創建此賬戶，請嘗試登錄。"],
 REGISTRATION_DISABLED:["ยังไม่เปิดรับสมัครสมาชิกบนระบบนี้","Registration is not enabled on this system.","該系統尚未開放註冊。"],
 PASSWORD_LENGTH:["ใช้รหัสผ่านอย่างน้อย 12 ตัวอักษร","Use a password of at least 12 characters.","請使用至少 12 個字符的密碼。"],
 AUTH_REQUIRED:["กรุณาเข้าสู่ระบบก่อน","Please sign in first.","請先登錄。"],RATE_LIMITED:["ทำรายการหลายครั้ง กรุณารอสักครู่","Too many attempts. Please wait and try again.","嘗試過於頻繁，請稍後重試。"]
} as const;
export type TextKey=keyof typeof rows;
export function t(locale:Locale,key:TextKey){return rows[key][locale==="en"?1:locale==="zh"?2:0];}
export const subinterests={
 th:{health:["พลังชีวิต","การพักผ่อน","ความสงบใจ","ความสมดุล","การคุ้มครอง","การฟื้นฟู"],finance:["ค้าขายและลูกค้า","เก็บทรัพย์","เงินหมุนเวียน","ความมั่นคง"],career:["เริ่มต้นใหม่","ความก้าวหน้า","ความมั่นใจ","ความสัมพันธ์ในงาน"],love:["ความเข้าใจ","ครอบครัว","ความเมตตา","ความผูกพัน"]},
 en:{health:["Vitality","Rest","Calm","Balance","Protection","Renewal"],finance:["Trade & customers","Saving","Cash flow","Stability"],career:["New beginnings","Progress","Confidence","Work relationships"],love:["Understanding","Family","Compassion","Connection"]},
 zh:{health:["活力","休息","平靜","平衡","守護","恢復"],finance:["生意與顧客","積蓄","資金流動","穩定"],career:["新開始","進步","信心","職場關係"],love:["理解","家庭","慈悲","聯結"]}
};

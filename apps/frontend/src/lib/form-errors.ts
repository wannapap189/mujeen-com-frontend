import {ClientError} from './api';
import type {Locale} from '@mujeen/content/types';
import {journeyText} from '@mujeen/content/journeys';
const messages:Record<string,string[]>={
 INVALID_CREDENTIALS:['อีเมลหรือรหัสผ่านไม่ถูกต้อง ลองอีกครั้งหรือเลือก “ลืมรหัสผ่าน”','Email or password is incorrect. Try again or reset your password.','電郵或密碼不正確，請重試或重設密碼。'],
 PASSWORD_LENGTH:['ใช้รหัสผ่านอย่างน้อย 12 ตัวอักษร และไม่เกิน 256 ไบต์','Use at least 12 characters, no more than 256 bytes.','密碼須至少 12 個字元，不超過 256 位元組。'],
 REGISTRATION_FAILED:['สร้างบัญชีนี้ไม่ได้ หากเคยสมัครแล้วให้เข้าสู่ระบบหรือกู้รหัสผ่าน','Unable to create this account. If registered, sign in or reset your password.','無法建立此帳戶。如已註冊，請登入或重設密碼。'],
 REGISTRATION_DISABLED:['ยังไม่เปิดสมัครสมาชิก กรุณาติดต่อทีม MUJEEN','Registration is not open. Please contact MUJEEN.','目前尚未開放註冊，請聯絡 MUJEEN。'],
 AUTH_REQUIRED:['กรุณาเข้าสู่ระบบอีกครั้ง แล้วกลับมาส่งคำขอนี้','Please sign in again, then return to this request.','請重新登入，再返回此請求。'],
 RATE_LIMITED:['ลองหลายครั้งติดกัน กรุณาพักสักครู่แล้วลองใหม่ ข้อมูลในฟอร์มยังอยู่','Too many attempts. Wait a while and retry; your form is retained.','嘗試次數過多，請稍後重試；表單內容已保留。'],
 INVALID_DATE:['เลือกวันนี้หรือวันถัดไปตามเวลาประเทศไทย','Choose today or a future date in Thailand.','請選擇泰國時間的今天或未來日期。'],
 INVALID_RESET:['ลิงก์นี้หมดอายุหรือใช้แล้ว กรุณาขอลิงก์ใหม่','This link has expired or was used. Request a new link.','此連結已過期或已使用，請重新索取。'],
 RECOVERY_UNAVAILABLE:['ยังไม่เปิดส่งลิงก์กู้รหัสผ่าน ติดต่อทีม MUJEEN ผ่าน LINE เพื่อขอความช่วยเหลือ','Password-reset delivery is not available. Contact MUJEEN on LINE for help.','尚未開放密碼重設連結寄送，請透過 LINE 聯絡 MUJEEN。'],
 INVALID_INPUT:['ตรวจสอบข้อมูลในฟอร์มแล้วลองอีกครั้ง','Check the form details and try again.','請檢查表單內容後重試。']
};
export function formError(error:unknown,locale:Locale) {
 const code=error instanceof ClientError?error.code:'';
 return journeyText(locale,messages[code]||['ทำรายการไม่สำเร็จ ตรวจการเชื่อมต่อแล้วลองอีกครั้ง ข้อมูลในฟอร์มยังอยู่','Could not complete this action. Check your connection and retry; your form is retained.','操作未完成，請檢查網絡後重試；表單內容已保留。']);
}

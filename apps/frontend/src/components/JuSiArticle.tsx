import "./ju-si-article.css";

export function JuSiArticle() {
  return (
  <main id="main">
    <article className="ju-si-story" aria-labelledby="ju-si-title">
      <header className="ju-si-hero">
        <div className="wrap ju-si-hero-layout">
          <div className="ju-si-hero-copy">
            <a className="ju-si-return" href="/guide/">กลับไปหน้าคู่มือ</a>
            <h1 id="ju-si-title">จูสี่ฮู้อ่องเอี่ย<br/>เทพผู้ชี้ทาง</h1>
            <p>คติผู้ตรวจตราแทนสวรรค์ เซียมซี และคำสอนจากครูถึงศิษย์ ตามคำอธิบายของอาจารย์แขก มันตระสยาม</p>
          </div>
          <figure className="ju-si-figure">
            <a href="/assets/editorial/ju-si-hu-ong-ia-teaching.jpg" aria-label="เปิดภาพจูสี่ฮู้อ่องเอี่ยสอนศิษย์ขนาดเต็ม">
              <img src="/assets/editorial/ju-si-hu-ong-ia-teaching.jpg" width="1122" height="1402" fetchPriority="high"
                   alt="ภาพจูสี่ฮู้อ่องเอี่ยถือกระจกและชี้ไปที่ตำรา โดยมีศิษย์นั่งฟังรอบโต๊ะ"/>
            </a>
            <figcaption>ภาพประกอบ “จูสี่ฮู้อ่องเอี่ยสอนศิษย์” เผยแพร่โดยอาจารย์แขก มันตระสยาม เมื่อ 16 พฤศจิกายน 2569 เป็นภาพที่สร้างด้วย AI</figcaption>
          </figure>
        </div>
      </header>
      <div className="wrap ju-si-body">
        <p className="ju-si-lead">เมื่อเจอเรื่องที่ยังมองไม่เห็นทางออก อาจารย์แขกอธิบายว่าผู้ศรัทธาอาจตั้งจิตขอบารมีจูสี่ฮู้อ่องเอี่ย ให้มีสติมองเรื่องที่ติดขัดได้ชัดขึ้น เห็นว่าเมื่อใดควรเดินหน้า เมื่อใดควรรอ และมีสิ่งใดที่ตนเองเริ่มแก้ไขได้</p>

        <section aria-labelledby="ju-si-tradition">
          <h2 id="ju-si-tradition">ผู้ตรวจตราแทนสวรรค์</h2>
          <p>อาจารย์แขกเล่าว่าคติอ๋องเอี่ยมีรากในวัฒนธรรมจีนหมิ่นหนาน ก่อนแพร่ไปยังไต้หวันและชุมชนจีนในเอเชียตะวันออกเฉียงใต้ ผู้คนขอบารมีในฐานะ “ผู้ตรวจตราแทนสวรรค์” เพื่อความสงบสุข ปัดเป่าสิ่งอัปมงคล และคุ้มครองบ้านเมือง</p>
          <p>ตำนานอ๋องเอี่ยมีหลายสาย บางสายเล่าถึงผู้ทำคุณและเสียสละเพื่อประชาชนจนได้รับการยกย่องเป็นเทพผู้คุ้มครอง อาจารย์มองว่าเรื่องเล่าเหล่านี้สะท้อนความหวังของผู้ศรัทธาที่จะพึ่งความเที่ยงธรรมให้ช่วยคลี่คลายความทุกข์และภัยร้าย</p>
        </section>

        <section aria-labelledby="ju-si-guidance">
          <h2 id="ju-si-guidance">เซียมซีกับการมองหาทางออก</h2>
          <p>ในคลิปบทบูชาจูสี่ฮู้อ๋องเอี่ย อาจารย์เชื่อมความหมายของเซียมซีเข้ากับการเปิดดวงตาแห่งปัญญาและการส่องทางแก่ผู้หลงทิศ พร้อมชวนให้ตั้งใจฟังด้วยเมตตา เมื่อนำคำทำนายมาพิจารณา อาจารย์เน้นการตัดสินใจด้วยสติและความรอบคอบ</p>
          <p>ในคำอธิบายเรื่องผ้ายันต์ อาจารย์ยังกล่าวถึงการขอพรให้ทำมาหากินโดยสุจริตราบรื่น มีสติรู้ประมาณในเรื่องเสี่ยงโชค และขอให้ตนเองกับครอบครัวเดินทางปลอดภัย ความหมายของพรเหล่านี้อยู่ในคติความเชื่อและการตั้งจิตอธิษฐาน ควบคู่กับการลงมือทำ</p>
        </section>

        <section aria-labelledby="ju-si-teaching">
          <h2 id="ju-si-teaching">คำสอนจากครูถึงศิษย์</h2>
          <p>ในโพสต์ “จูสี่ฮู้อ่องเอี่ยสอนศิษย์” อาจารย์ถ่ายทอดคำสอนในรูปบทพูดจากครูถึงศิษย์ว่า ผู้มีวิชาควรใช้ความรู้ด้วยคุณธรรม ฟังคนที่มาขอความช่วยเหลือให้จบ พูดเท่าที่รู้ และกล้ายอมรับเมื่อยังไม่รู้ ยิ่งมีผู้คนไว้วางใจมากขึ้น ก็ยิ่งต้องรับผิดชอบต่อสิ่งที่พูดและแนะนำ</p>
          <blockquote>“มีวิชา จงใช้ด้วยคุณธรรม<br/>มีศรัทธา จงเดินด้วยสติ”</blockquote>
          <p>เมื่อขอพรแล้ว อาจารย์ชวนให้กลับมาทำหน้าที่ของตนและเริ่มแก้ปัญหาจากเรื่องที่อยู่ในมือ การขอทางออกจึงเป็นจุดเริ่มต้นของการพิจารณาและลงมือทำ ส่วนผู้ที่ช่วยชี้ทางให้คนอื่นก็มีหน้าที่ใช้ความรู้ด้วยความเมตตาและซื่อตรง</p>
        </section>
        <aside className="ju-si-next" aria-labelledby="ju-si-next-title">
          <h2 id="ju-si-next-title">ลองเสี่ยงเซียมซี</h2>
          <p>อ่านคำทายและข้อคิดจากเซียมซี 60 ใบ พร้อมเลขเสี่ยงดวง 2 ตัวและ 3 ตัว</p>
          <a className="button" href="/devotion/siam-si/">เสี่ยงเซียมซี</a>
        </aside>

        <section className="ju-si-sources" aria-labelledby="ju-si-sources-title">
          <h2 id="ju-si-sources-title">โพสต์ต้นทางของอาจารย์แขก</h2>
          <ul>
            <li><a href="https://www.facebook.com/asianamulet.thai/posts/pfbid0iq7JhMGb7VnCaZFjyuUkSewD4xAKVArpV8B6EJSUT3uFi8AtAGczELysgXxELnVyl">จูสี่ฮู้อ่องเอี่ยและการขอพร</a></li>
            <li><a href="https://www.facebook.com/reel/1120395887441095/">บทบูชาจูสี่ฮู้อ่องเอี่ยและเซียมซี</a></li>
            <li><a href="https://www.facebook.com/asianamulet.thai/posts/pfbid0bC9pc6RbogegNwoTKeinS1CMhtuwy1ZnWJiVUrxWoJcoJjXpUc6JZ28yetFvKpaol">ภาพและคำสอนจากครูถึงศิษย์</a></li>
          </ul>
        </section>
      </div>
    </article>
  </main>
  );
}

import PolicyPage from "@/components/layout/PolicyPage";
import { CONTACT_EMAIL, PHONE_DISPLAY } from "@/lib/contact";

export const metadata = {
  title: "תקנון האתר | פרחי ד' יתברך",
  description: "תקנון האתר של פרחי ד' יתברך: תנאי הזמנה, משלוחים ותשלום.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PolicyPage title="תקנון האתר">
      <p>
        ברוכים הבאים לאתר &quot;פרחי ד&apos; יתברך&quot;. הגלישה והרכישה באתר כפופות לתנאים המפורטים
        להלן. יש לקרוא את התקנון בעיון לפני ביצוע הזמנה.
      </p>
      <section>
        <h2 className="font-serif text-lg text-ink mb-2">פרטי העסק</h2>
        <p>
          פרחי ד&apos; יתברך, עוסק מורשה מס&apos; 204172639.
          <br />
          כתובת: משה שרת 4, חולון.
          <br />
          טלפון: <span dir="ltr">{PHONE_DISPLAY}</span> · אימייל: <span dir="ltr">{CONTACT_EMAIL}</span>
        </p>
      </section>
      <section>
        <h2 className="font-serif text-lg text-ink mb-2">הזמנות</h2>
        <p>
          כל הזמנה כפופה לאישור ולזמינות המוצרים והחומרים בפועל. המחירים המוצגים באתר כוללים
          מע&quot;מ, אלא אם צוין אחרת. החנות שומרת לעצמה את הזכות לעדכן מחירים וזמינות ללא הודעה מראש.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-lg text-ink mb-2">תמונות וזרי פרחים</h2>
        <p>
          מאחר שמדובר במוצר טבעי, ייתכנו הבדלים קלים בין התמונה באתר לבין הזר בפועל (סוג הפרחים,
          הצבעים והעטיפה), בהתאם לעונתיות ולזמינות החומר הגולמי. אנו שומרים על רמת האיכות והסגנון
          המוצגים באתר.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-lg text-ink mb-2">משלוחים</h2>
        <p>
          זמני ואזורי המשלוח מפורטים בעמוד &quot;מידע על משלוחים&quot;. החנות אינה אחראית לעיכובים
          הנובעים מגורמים שאינם בשליטתה (כגון תנאי מזג אוויר, פרטי כתובת שגויים או אי-זמינות
          המקבל/ת).
        </p>
      </section>
      <section>
        <h2 className="font-serif text-lg text-ink mb-2">ביטולים והחזרים</h2>
        <p>
          מרגע שהזר נמסר למקבל/ת, ההתקשרות הסתיימה ולא ניתן לבטל את ההזמנה או להחזיר אותה.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-lg text-ink mb-2">יצירת קשר</h2>
        <p>לשאלות בנוגע לתקנון ניתן לפנות אלינו דרך עמוד יצירת הקשר או בוואטסאפ.</p>
      </section>
    </PolicyPage>
  );
}

"use client";
import { motion } from "framer-motion";

const quotes = [
  { text: "We replaced three tools with Lumora. Our PMs answer their own questions now, and our data team finally gets to do real work.", name: "Amira M.", role: "VP PRODUCT · KESTREL", img: "/img/avatar-1.png" },
  { text: "Churn radar caught a cohort slipping away two weeks before renewal. That single insight paid for Lumora for the next five years.", name: "Kenji R.", role: "HEAD OF GROWTH · ORBIX", img: "/img/avatar-2.png" },
  { text: "I asked 'why did signups drop on Tuesday' and it found a broken sign-in redirect in 20 seconds. Scary good.", name: "Sofia L.", role: "CTO · BRIGHTFOLD", img: "/img/avatar-3.png" },
];

export default function Testimonials() {
  return (
    <div className="section">
      <div className="container">
        <div className="section-head">
          <div className="kicker">[ 02 ] Field reports</div>
          <h4 className="h2">Teams ship faster with <span className="accent">Lumora</span></h4>
        </div>
        <div className="quotes">
          {quotes.map((q, i) => (
            <motion.div key={q.name} className="quote" initial={{ opacity: 0, x: i % 2 ? 120 : -120 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: i * 0.15 }}>
              <div><div className="mark">“</div><p>{q.text}</p></div>
              <div className="who">
                {/* 1000×1000 PNG (1.2 MB) shown at 46px, no alt */}
                <img src={q.img} />
                <div><div className="name">{q.name}</div><div className="role">{q.role}</div></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

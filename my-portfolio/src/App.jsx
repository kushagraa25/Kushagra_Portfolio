import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/* ================= YOUR DATA (edit here) ================= */
const PROFILE = {
  name: "Kushagra Varshney",
  roles: ["Generative AI Developer", "Computer Vision Builder", "MERN Stack Developer", "Cloud Learner"],
  tagline: "I build AI products that listen, see and answer: RAG assistants, vision systems and full-stack apps.",
  email: "kushagravarshney45@gmail.com",
  linkedin: "https://www.linkedin.com/in/kushagra-varshney-083491297/", // TODO: your LinkedIn URL
  github: "https://github.com/kushagraa25",         // TODO: your GitHub URL
  resume: "/Kushagra_V_resume.pdf",      // put the PDF in /public
};

const FACTS = [
  ["1st", "Prize at TECHTRIX’25"],
  ["3", "Cloud and AI certifications"],
  ["3", "Shipped projects"],
  ["2027", "B.Tech CSE graduate"],
];

const PROJECTS = [
  {
    title: "AI Meeting Assistant", date: "Jun 2026", tag: "RAG · GenAI",
    desc: "Turns meeting audio or video into summaries, key decisions and action items, then answers questions about the recording.",
    points: ["2-stage RAG with LangChain, Hugging Face embeddings, ChromaDB", "Whisper and Sarvam AI for English and Hinglish", "Mistral AI summaries and translation, PDF and TXT reports"],
    stack: ["Python", "LangChain", "ChromaDB", "Mistral AI", "Whisper", "Streamlit"],
  },
  {
    title: "Smart Parking Detection", date: "Jan 2026", tag: "Computer Vision",
    desc: "Detects vehicles and marks every parking space as occupied or available.",
    points: ["YOLO11 detection with OpenCV", "2-stage detection and occupancy classification", "Occupancy stats and CSV reports"],
    stack: ["Python", "OpenCV", "YOLO11"],
  },
  {
    title: "Urban Scrapman", date: "Oct 2025", tag: "MERN · 1st Prize",
    desc: "Scrap platform for live prices and doorstep pickup booking. Won the Business Plan Competition at TECHTRIX’25.",
    points: ["3 backend modules: users, pricing, pickups", "Admin dashboard for prices and bookings", "Presented at ITS Engineering College"],
    stack: ["MongoDB", "Express", "React", "Node.js"],
  },
];

const SKILLS = [
  ["Languages", ["Java", "Python"]],
  ["Core CS", ["OOPS", "Core Java", "DBMS", "Operating Systems", "MySQL"]],
  ["Web", ["HTML", "CSS", "JavaScript", "React.js"]],
  ["Python Libraries", ["NumPy", "Pandas", "Matplotlib", "Seaborn"]],
  ["AWS Cloud", ["EC2", "S3", "IAM", "VPC", "RDS"]],
  ["Tools", ["Git", "GitHub", "IntelliJ", "VS Code", "PyCharm", "Jupyter"]],
];

const CERTS = [
  ["AWS Certified Cloud Practitioner", "Amazon Web Services · 2025"],
  ["Database Programming with SQL", "Oracle Academy · 2025"],
  ["OCI 2025 AI Foundations Associate", "Oracle · 2025"],
  ["Google Cloud Trooper Badge", "Google Arcade Program · 2025"],
];

const JOURNEY = [
  ["2023 – 2027", "B.Tech, Computer Science", "K.I.E.T Group of Institutions, Ghaziabad · 75.7%"],
  ["Internship", "Data Science Intern", "YAY TECH · Python scripting, Pandas and NumPy for data preprocessing, EDA, statistical analysis and data visualization"],
  ["Sep – Nov 2024", "Generative AI Intern", "MLSA KIET · built an LLM chatbot with prompt design and integration"],
  ["2021 – 2022", "Senior Secondary", "Heritage International School, Aligarh · 87.2%"],
  ["2019 – 2020", "Primary Education", "Heritage International School, Aligarh · 81.4%"],
];

/* ================= 3D BACKGROUND (three.js) ================= */
function Scene3D() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.z = 7;

    // star field
    const N = 1800, pos = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++) pos[i] = (Math.random() - 0.5) * 36;
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.03, color: 0x9fb4ff, transparent: true, opacity: 0.8 }));
    scene.add(stars);

    // hero objects
    const hero = new THREE.Group();
    scene.add(hero);

    // planet model (public/planet); its materials are unlit, so no lights are needed
    let disposed = false;
    const disposeModel = (root) => root.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      o.material.map?.dispose();
      o.material.dispose();
    });
    new GLTFLoader().load("/planet/scene.gltf", ({ scene: planet }) => {
      if (disposed) return disposeModel(planet);
      // centre the model and size it to the space the old shape used
      const box = new THREE.Box3().setFromObject(planet);
      const k = 3.6 / Math.max(...box.getSize(new THREE.Vector3()).toArray()); // 3.6 = planet width
      planet.scale.multiplyScalar(k);
      planet.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(k));
      hero.add(planet);
    }, undefined, (err) => console.error("Planet model failed to load", err));

    const mouse = { x: 0, y: 0 }, smooth = { x: 0, y: 0 };
    const onMove = (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; };
    const onResize = () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    };
    addEventListener("mousemove", onMove);
    addEventListener("resize", onResize);
    onResize();

    let raf, t = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      t += reduce ? 0.001 : 0.005;
      smooth.x += (mouse.x - smooth.x) * 0.05;
      smooth.y += (mouse.y - smooth.y) * 0.05;
      const max = document.documentElement.scrollHeight - innerHeight;
      const s = max > 0 ? scrollY / max : 0;

      const wide = innerWidth > 800;
      hero.position.x = wide ? Math.cos(s * Math.PI * 3) * 2.8 : 0;
      hero.position.y = wide ? -s * 2 + 0.2 : 1.8 - s * 3;
      hero.rotation.y = t + s * Math.PI * 4 + smooth.x * 1.5;
      hero.rotation.x = smooth.y * 1.2 + s * 2;
      const scale = 1 + Math.sin(s * Math.PI) * 0.35;
      hero.scale.setScalar(scale * (wide ? 1 : 0.6));

      stars.rotation.y = t * 0.15 + smooth.x * 0.4;
      stars.rotation.x = smooth.y * 0.3;
      camera.position.z = 7 - s * 1.5;
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      disposed = true;
      disposeModel(hero);
      cancelAnimationFrame(raf);
      removeEventListener("mousemove", onMove);
      removeEventListener("resize", onResize);
      renderer.dispose();
      starGeo.dispose();
    };
  }, []);
  return <canvas ref={ref} className="scene3d" />;
}

/* ================= HELPERS ================= */
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.15 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`rv ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function Tilt({ children, className = "", max = 12 }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const el = ref.current.style;
    el.setProperty("--rx", `${(0.5 - py) * max * 2}deg`);
    el.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
    el.setProperty("--gx", `${px * 100}%`);
    el.setProperty("--gy", `${py * 100}%`);
  };
  const leave = () => {
    const el = ref.current.style;
    el.setProperty("--rx", "0deg"); el.setProperty("--ry", "0deg");
  };
  return (
    <div ref={ref} className={`tilt ${className}`} onMouseMove={move} onMouseLeave={leave}>
      <div className="glare" />
      {children}
    </div>
  );
}

function Magnetic({ children, className = "", href, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.3, y = (e.clientY - r.top - r.height / 2) * 0.4;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  return <a ref={ref} href={href} className={className} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = "")} {...rest}>{children}</a>;
}

function RotatingRole() {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((v) => (v + 1) % PROFILE.roles.length), 2400); return () => clearInterval(id); }, []);
  return <span key={i} className="role">{PROFILE.roles[i]}</span>;
}

/* ================= APP ================= */
export default function App() {
  const glow = useRef(null);
  const bar = useRef(null);

  useEffect(() => {
    let tx = 0, ty = 0, x = 0, y = 0, raf;
    const move = (e) => { tx = e.clientX; ty = e.clientY; };
    const tick = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      if (glow.current) glow.current.style.transform = `translate(${x - 200}px, ${y - 200}px)`;
      raf = requestAnimationFrame(tick);
    };
    const scroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener("mousemove", move);
    addEventListener("scroll", scroll, { passive: true });
    tick();
    return () => { cancelAnimationFrame(raf); removeEventListener("mousemove", move); removeEventListener("scroll", scroll); };
  }, []);

  return (
    <>
      <style>{css}</style>
      <Scene3D />
      <div className="glow" ref={glow} />
      <div className="progress" ref={bar} />

      <header className="nav">
        <a href="#top" className="logo">KV</a>
        <nav>
          {["Projects", "Skills", "Journey", "Contact"].map((n) => <a key={n} href={`#${n.toLowerCase()}`}>{n}</a>)}
        </nav>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <p className="hello">Hi, I’m</p>
          <h1 aria-label={PROFILE.name}>
            {PROFILE.name.split(" ").map((w, wi) => (
              <span className="word" key={wi}>
                {w.split("").map((c, ci) => (
                  <span className="ch" key={ci} style={{ animationDelay: `${(wi * 6 + ci) * 45 + 200}ms` }}>{c}</span>
                ))}
              </span>
            ))}
          </h1>
          <p className="roleline">I’m a <RotatingRole /></p>
          <p className="tagline">{PROFILE.tagline}</p>
          <div className="actions">
            <Magnetic className="btn primary" href="#projects">Explore my work</Magnetic>
            <Magnetic className="btn" href={PROFILE.resume} download>Resume</Magnetic>
            <Magnetic className="btn ghost" href={PROFILE.github} target="_blank" rel="noreferrer">GitHub</Magnetic>
            <Magnetic className="btn ghost" href={PROFILE.linkedin} target="_blank" rel="noreferrer">LinkedIn</Magnetic>
          </div>
          <div className="scrollcue">Scroll to travel through the portfolio</div>
        </section>

        {/* FACTS */}
        <section className="facts">
          {FACTS.map(([b, s], i) => (
            <Reveal key={s} delay={i * 100}>
              <Tilt className="fact"><strong>{b}</strong><span>{s}</span></Tilt>
            </Reveal>
          ))}
        </section>

        {/* PROJECTS */}
        <section id="projects">
          <Reveal><h2>Projects</h2><p className="lead">Hover a card to tilt it in 3D.</p></Reveal>
          <div className="grid">
            {PROJECTS.map((p, i) => (
              <Reveal key={p.title} delay={i * 120}>
                <Tilt className="card">
                  <div className="layer1">
                    <span className="tag">{p.tag}</span>
                    <h3>{p.title}</h3>
                    <span className="meta">{p.date}</span>
                  </div>
                  <p className="layer2">{p.desc}</p>
                  <ul className="layer2">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
                  <div className="chips layer3">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </section>

        {/* SKILLS: 3D RING */}
        <section id="skills">
          <Reveal><h2>Skills</h2><p className="lead">A rotating ring of my toolkit. Hover to pause it.</p></Reveal>
          <div className="stage">
            <div className="ring3d">
              {SKILLS.map(([g, items], i) => (
                <div className="panel" key={g} style={{ "--i": i }}>
                  <h4>{g}</h4>
                  <div className="chips">{items.map((s) => <span key={s}>{s}</span>)}</div>
                </div>
              ))}
            </div>
          </div>

          <Reveal><h3 className="sub">Certifications and badges</h3></Reveal>
          <div className="certs">
            {CERTS.map(([n, o], i) => (
              <Reveal key={n} delay={i * 90}>
                <Tilt className="cert" max={8}><h4>{n}</h4><span className="meta">{o}</span></Tilt>
              </Reveal>
            ))}
          </div>
        </section>

        {/* JOURNEY */}
        <section id="journey">
          <Reveal><h2>Journey</h2></Reveal>
          <div className="timeline">
            {JOURNEY.map(([d, t, s], i) => (
              <Reveal key={t + d} delay={i * 100} className="tl">
                <span className="meta">{d}</span>
                <h3>{t}</h3>
                <p>{s}</p>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <Tilt className="award">
              <h3>1st place, Business Plan Competition</h3>
              <p>TECHTRIX’25 at ITS Engineering College, with a ₹10,000 cash prize for Urban Scrapman.</p>
            </Tilt>
          </Reveal>
        </section>

        {/* CONTACT */}
        <section id="contact" className="contact">
          <Reveal>
            <h2 className="big">Let’s build something.</h2>
            <p className="lead">Open to internships and projects in AI and full-stack development.</p>
            <div className="actions">
              <Magnetic className="btn primary xl" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</Magnetic>
            </div>
          </Reveal>
        </section>
      </main>
      <footer>© {new Date().getFullYear()} {PROFILE.name}</footer>
    </>
  );
}

/* ================= STYLES ================= */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&family=Manrope:wght@400;500;600&display=swap');
:root{--bg:#060816;--panel:rgba(18,22,52,.62);--ink:#eef1ff;--muted:#a3abd0;--line:rgba(140,160,255,.22);--a:#7c9cff;--b:#ff7ab6;--c:#ffd479}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:Manrope,system-ui,sans-serif;line-height:1.6;overflow-x:hidden}
h1,h2,h3,h4{font-family:Unbounded,sans-serif;margin:0;line-height:1.15}
.scene3d{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.glow{position:fixed;top:0;left:0;width:400px;height:400px;border-radius:50%;z-index:1;pointer-events:none;background:radial-gradient(circle,rgba(124,156,255,.16),transparent 65%)}
.progress{position:fixed;top:0;left:0;right:0;height:3px;z-index:30;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,var(--a),var(--b),var(--c))}
main,footer,.nav{position:relative;z-index:2}
section{max-width:1040px;margin:0 auto;padding:110px 22px 10px;scroll-margin-top:50px}
h2{font-size:clamp(1.8rem,4vw,2.6rem);margin-bottom:10px}
h3{font-size:1.1rem}h4{font-size:.95rem;margin-bottom:8px}
.lead{color:var(--muted);max-width:60ch;margin:0 0 30px}
.meta{color:var(--muted);font-size:.85rem}
a{color:inherit}

.nav{position:fixed;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:14px 26px;z-index:20;backdrop-filter:blur(10px);background:linear-gradient(var(--bg),transparent)}
.logo{font-family:Unbounded;font-weight:800;text-decoration:none;border:1.5px solid var(--a);padding:3px 11px;border-radius:8px}
.nav nav{display:flex;gap:24px}
.nav nav a{text-decoration:none;color:var(--muted);font-weight:500;font-size:.95rem;transition:color .2s}
.nav nav a:hover{color:var(--c)}

.hero{min-height:100vh;display:flex;flex-direction:column;justify-content:center;padding-top:90px}
.hello{color:var(--c);font-weight:600;margin:0 0 6px}
.hero h1{font-size:clamp(2.6rem,9vw,6.4rem);font-weight:800;letter-spacing:-.03em;perspective:700px}
.word{display:inline-block;margin-right:.25em;white-space:nowrap}
.ch{display:inline-block;opacity:0;transform:translateY(60px) rotateX(-90deg);transform-origin:bottom;animation:charIn .8s cubic-bezier(.2,.9,.3,1.2) forwards;transition:transform .25s,color .25s}
.ch:hover{transform:translateY(-12px) rotateZ(-6deg) !important;color:var(--b)}
@keyframes charIn{to{opacity:1;transform:none}}
.roleline{font-size:clamp(1.1rem,2.6vw,1.6rem);margin:18px 0 6px;color:var(--muted)}
.role{display:inline-block;color:var(--a);font-weight:700;animation:roleIn .6s ease}
@keyframes roleIn{from{opacity:0;transform:translateY(14px) rotateX(-70deg)}to{opacity:1;transform:none}}
.tagline{max-width:52ch;font-size:1.1rem;color:var(--muted);margin:10px 0 30px}
.actions{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;padding:12px 22px;border-radius:999px;border:1.5px solid var(--a);text-decoration:none;font-weight:600;transition:transform .2s ease-out,background .25s,box-shadow .25s}
.btn:hover{background:rgba(124,156,255,.15);box-shadow:0 0 28px rgba(124,156,255,.35)}
.btn.primary{background:linear-gradient(120deg,var(--a),var(--b));border-color:transparent;color:#070a1c}
.btn.ghost{border-color:var(--line);color:var(--muted)}
.btn.xl{padding:16px 30px;font-size:1.05rem}
.scrollcue{margin-top:56px;color:var(--muted);font-size:.85rem;animation:bob 2s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(8px)}}

.rv{opacity:0;transform:translateY(50px) rotateX(14deg);transform-origin:top;transition:opacity .8s,transform .8s cubic-bezier(.2,.8,.2,1)}
.rv.in{opacity:1;transform:none}

.tilt{--rx:0deg;--ry:0deg;--gx:50%;--gy:50%;position:relative;transform-style:preserve-3d;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .15s ease-out;background:var(--panel);border:1px solid var(--line);border-radius:18px;backdrop-filter:blur(10px)}
.glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(circle at var(--gx) var(--gy),rgba(255,255,255,.18),transparent 55%)}
.tilt:hover .glare{opacity:1}
.tilt:hover{border-color:rgba(124,156,255,.6)}

.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;padding-top:30px}
.fact{padding:22px}
.fact strong{display:block;font-family:Unbounded;font-size:2.2rem;background:linear-gradient(120deg,var(--a),var(--b));-webkit-background-clip:text;background-clip:text;color:transparent;transform:translateZ(40px)}
.fact span{color:var(--muted);font-size:.9rem}

.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px}
.card{padding:26px;height:100%}
.layer1{transform:translateZ(50px)}.layer2{transform:translateZ(28px)}.layer3{transform:translateZ(40px)}
.card h3{margin:10px 0 4px;font-size:1.25rem}
.card p{color:var(--muted);margin:14px 0 8px}
.card ul{padding-left:18px;margin:8px 0 14px;color:var(--muted);font-size:.93rem}
.tag{display:inline-block;font-size:.75rem;font-weight:600;color:var(--c);border:1px solid rgba(255,212,121,.4);padding:2px 10px;border-radius:999px}
.chips{display:flex;flex-wrap:wrap;gap:7px}
.chips span{font-size:.8rem;padding:3px 11px;border-radius:999px;background:rgba(124,156,255,.14);color:#c9d4ff;border:1px solid var(--line)}

.stage{height:420px;perspective:1100px;display:flex;align-items:center;justify-content:center;margin-bottom:30px;overflow:visible}
.ring3d{--r:380px;position:relative;width:250px;height:260px;transform-style:preserve-3d;animation:spin 30s linear infinite}
.stage:hover .ring3d{animation-play-state:paused}
@keyframes spin{to{transform:rotateY(-360deg)}}
.panel{position:absolute;inset:0;padding:20px;border-radius:16px;background:rgba(14,18,46,.82);border:1px solid var(--line);backdrop-filter:blur(8px);transform:rotateY(calc(var(--i)*60deg)) translateZ(var(--r));box-shadow:0 0 40px rgba(124,156,255,.12)}
.panel h4{color:var(--c);font-size:1rem;margin-bottom:14px}

.sub{margin:50px 0 18px}
.certs{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}
.cert{padding:20px;height:100%}
.cert h4{transform:translateZ(24px)}

.timeline{border-left:2px solid var(--line);margin-left:6px;padding-left:28px;display:grid;gap:30px;margin-bottom:40px}
.tl{position:relative}
.tl::before{content:"";position:absolute;left:-37px;top:7px;width:14px;height:14px;border-radius:50%;background:var(--bg);border:3px solid var(--b);box-shadow:0 0 14px var(--b)}
.tl p{margin:4px 0 0;color:var(--muted)}
.award{padding:28px;background:linear-gradient(135deg,rgba(124,156,255,.18),rgba(255,122,182,.14))}
.award h3{transform:translateZ(36px);color:var(--c)}.award p{margin:8px 0 0;color:var(--muted);transform:translateZ(20px)}

.contact{padding-bottom:110px;text-align:center}
.contact .lead{margin-inline:auto}.contact .actions{justify-content:center}
.big{font-size:clamp(2.2rem,7vw,4.6rem);margin-bottom:14px}
footer{text-align:center;padding:26px;color:var(--muted);font-size:.85rem}

@media(max-width:800px){
  .nav nav{gap:14px}.nav nav a{font-size:.85rem}
  .ring3d{--r:260px;width:200px;height:250px}
  .stage{height:380px}
  .panel{padding:14px}
}
@media(hover:none){.glow{display:none}}
@media(prefers-reduced-motion:reduce){
  *{animation-duration:.01ms !important;animation-iteration-count:1 !important;transition-duration:.01ms !important}
  .ring3d{animation:none}
}
`;

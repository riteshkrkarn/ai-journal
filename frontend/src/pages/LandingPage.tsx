import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, Target } from "lucide-react";
import Navbar from "./Navbar";

const examples = [
  { label: "A reflection", prompt: "Today I finally made time to work on the project I kept putting off.", reply: "That sounds like a meaningful step. I’ve saved this reflection so you can return to it later.", action: "Reflection saved", detail: "Your journal" },
  { label: "A goal", prompt: "I want to finish the first draft by the end of the month.", reply: "I’ve added that as a goal. You can tell me about your progress whenever you like.", action: "Goal created", detail: "First draft · End of month" },
  { label: "A question", prompt: "What have I been working on lately?", reply: "I’ll look through your past entries for the work you’ve mentioned.", action: "Journal searched", detail: "Finding relevant reflections" },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const example = examples[active];
  return (
    <div className="landing min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="landing-hero">
          <div className="landing-intro">
            <p className="landing-overline">A little space for everything on your mind</p>
            <h1>Make room<br />for <em>reflection.</em></h1>
            <p className="landing-lede">Think out loud. ReflectIQ turns your everyday conversations into a journal you can come back to, goals you can follow, and plans you won’t lose sight of.</p>
            <div className="landing-actions">
              <button className="landing-primary" onClick={() => navigate("/auth")}>Start your journal <ArrowRight size={18} /></button>
              <button className="landing-link" onClick={() => navigate("/about")}>See how it works <ArrowUpRight size={16} /></button>
            </div>
            <p className="landing-note"><span /> Your thoughts, in your own words.</p>
          </div>
          <div className="landing-demo" aria-label="Example conversation">
            <div className="demo-top"><div><span className="demo-dot" /> Personal journal</div><span>EXAMPLE</span></div>
            <div className="demo-body">
              <div className="demo-date">A MOMENT TO REFLECT <span /></div>
              <div className="demo-message demo-user"><span>You</span><p>{example.prompt}</p></div>
              <div className="demo-message demo-assistant"><span>ReflectIQ</span><p>{example.reply}</p></div>
              <div className="demo-action"><div className="demo-check"><Check size={15} /></div><div><strong>{example.action}</strong><small>{example.detail}</small></div></div>
            </div>
            <div className="demo-tabs" aria-label="Choose an example">{examples.map((item, index) => <button key={item.label} onClick={() => setActive(index)} aria-pressed={index === active} className={index === active ? "active" : ""}>{item.label}</button>)}</div>
          </div>
        </section>
        <section className="landing-manifesto">
          <div><p className="landing-section-label">A more natural way to keep track</p><h2>One conversation.<br /><em>More clarity.</em></h2></div>
          <div className="landing-features">
            <article><BookOpen size={20} /><div><h3>Remember the days</h3><p>Share what happened in your own words. Your reflections are saved and ready to revisit.</p></div></article>
            <article><Target size={20} /><div><h3>Keep your goals close</h3><p>Turn intentions into goals and keep track of progress as life unfolds.</p></div></article>
            <article><CalendarDays size={20} /><div><h3>Make space for plans</h3><p>Bring your calendar and your conversations together, with room for your team too.</p></div></article>
          </div>
        </section>
        <section className="landing-end"><div><h2>Start wherever you are.</h2><p>A thought, a plan, or just a few words about today.</p></div><button onClick={() => navigate("/auth")}>Open your journal <ArrowRight size={18} /></button></section>
      </main>
      <footer className="landing-footer"><span>ReflectIQ</span><span>Made for the things worth remembering.</span><button onClick={() => navigate("/about")}>About ReflectIQ <ArrowUpRight size={14} /></button></footer>
    </div>
  );
}

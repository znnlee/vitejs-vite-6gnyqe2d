
import { useEffect, useState } from "react";

type ChatMessage = {
  sender: "you" | "other";
  text: string;
};

type ChatScenario = {
  title: string;
  character: string;
  messages: ChatMessage[];
};

type Answer = {
  scenario: string;
  rating: number;
};

type Participant = {
  id: string;
  date: string;
  pre: Answer[];
  post: Answer[];
  completed: boolean;
};

const STORAGE_KEY = "between_chat_participants";

const preChats: ChatScenario[] = [
  {
    title: "The Delayed Reply",
    character: "Beyonce",
    messages: [
      { sender: "you", text: "Hey Mika! Are we still meeting tomorrow?" },
      { sender: "you", text: "I've been looking forward to it!" },
      { sender: "other", text: "Oh yeah, I'll see." },
      { sender: "you", text: "Okay! Just let me know." },
      { sender: "other", text: "Seen" }
    ]
  },
  {
    title: "The Dry Reply",
    character: "Ed Sheeran",
    messages: [
      { sender: "you", text: "I finally finished my presentation!" },
      { sender: "you", text: "I worked on it all night hahaha." },
      { sender: "other", text: "Nice." },
      { sender: "you", text: "That's all? 😭" },
      { sender: "other", text: "Yeah haha." }
    ]
  },
  {
    title: "The Group Plan",
    character: "Class Group",
    messages: [
      { sender: "other", text: "Guys, let's hang out this weekend!" },
      { sender: "other", text: "Saturday afternoon?" },
      { sender: "other", text: "Sounds good!" },
      { sender: "you", text: "Hey! Can I come too?" },
      { sender: "other", text: "We'll see who's available." }
    ]
  }
];

const postChats: ChatScenario[] = [
  {
    title: "The Changed Plan",
    character: "Uncle Dags",
    messages: [
      { sender: "you", text: "Hey dags! Are we still going out later?" },
      { sender: "other", text: "I'm not really sure yet." },
      { sender: "you", text: "Oh, okay. Is everything alright?" },
      { sender: "other", text: "I'll let you know." },
      { sender: "you", text: "Sure, no worries!" }
    ]
  },
  {
    title: "The Brief Reaction",
    character: "Capapas",
    messages: [
      { sender: "you", text: "I got my results today!" },
      { sender: "you", text: "I actually did better than I expected!" },
      { sender: "other", text: "Oh cool." },
      { sender: "you", text: "I was so nervous about it." },
      { sender: "other", text: "Congrats!" }
    ]
  },
  {
    title: "The Unanswered Invitation",
    character: "Class Group",
    messages: [
      { sender: "you", text: "Are you all doing something after class?" },
      { sender: "other", text: "Maybe we're getting food." },
      { sender: "you", text: "Can I join?" },
      { sender: "other", text: "We'll update you." },
      { sender: "you", text: "Alright, thank you!" }
    ]
  }
];

const lessons = [
  {
    icon: "🌷",
    title: "Pause Before Reacting",
    subtitle: "Give yourself a moment.",
    description: "When a message makes you feel rejected, pause before immediately reacting. Your first interpretation is not necessarily the whole story.",
    example: "You do not have to respond immediately. Give yourself time to process the interaction."
  },
  {
    icon: "🔍",
    title: "Separate Facts from Assumptions",
    subtitle: "What do you actually know?",
    description: "A fact is something you can directly observe. An assumption is an explanation you create without knowing the sender's actual intention.",
    example: 'Fact: "They have not replied." Assumption: "They do not want to talk to me."'
  },
  {
    icon: "☁️",
    title: "Consider Other Explanations",
    subtitle: "There may be more than one possibility.",
    description: "Think of reasonable alternatives. The person may be busy, distracted, tired, or unsure how to respond. These are possibilities, not confirmed facts.",
    example: "Could there be another reasonable explanation for the message?"
  },
  {
    icon: "💜",
    title: "Choose a Balanced Interpretation",
    subtitle: "Stay open to what you do not know.",
    description: "You do not need to force yourself to think positively. Instead, acknowledge that the sender's intention is still uncertain.",
    example: '"I do not know why they have not replied yet. I should not assume the reason."'
  }
];

function Mascot({ small = false }: { small?: boolean }) {
  return (
    <div className={`mascot ${small ? "small" : ""}`}>
      <span className="eye left" />
      <span className="eye right" />
      <span className="cheek left-cheek" />
      <span className="cheek right-cheek" />
      <span className="smile">⌣</span>
      <span className="sparkle">✦</span>
    </div>
  );
}

function getSaved(): Participant[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function App() {
  const [page, setPage] = useState("home");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantId, setParticipantId] = useState("");
  const [consent, setConsent] = useState(false);

  const [stage, setStage] = useState(0);
  const [chatStep, setChatStep] = useState(0);
  const [rating, setRating] = useState<number | null>(null);
  const [preAnswers, setPreAnswers] = useState<Answer[]>([]);
  const [postAnswers, setPostAnswers] = useState<Answer[]>([]);
  const [lessonStep, setLessonStep] = useState(0);
  const [dashboardTab, setDashboardTab] = useState("overview");

  useEffect(() => {
    setParticipants(getSaved());
  }, []);

  function saveRecords(records: Participant[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    setParticipants(records);
  }

  function startStudy() {
    setParticipantId("BT-" + Date.now().toString().slice(-7));
    setConsent(false);
    setStage(0);
    setChatStep(0);
    setRating(null);
    setPreAnswers([]);
    setPostAnswers([]);
    setLessonStep(0);
    setPage("consent");
  }

  function nextChatMessage() {
    const chats = page === "pretest" ? preChats : postChats;
    if (chatStep < chats[stage].messages.length) {
      setChatStep(chatStep + 1);
    }
  }

  function saveCurrentAnswer() {
    if (rating === null) return;

    const chats = page === "pretest" ? preChats : postChats;
    const answer = {
      scenario: chats[stage].title,
      rating
    };

    if (page === "pretest") {
      const updated = [...preAnswers, answer];
      setPreAnswers(updated);

      if (stage < chats.length - 1) {
        setStage(stage + 1);
        setChatStep(0);
        setRating(null);
      } else {
        setPage("lesson");
        setStage(0);
      }
    } else {
      const updated = [...postAnswers, answer];
      setPostAnswers(updated);

      if (stage < chats.length - 1) {
        setStage(stage + 1);
        setChatStep(0);
        setRating(null);
      } else {
        const record: Participant = {
          id: participantId,
          date: new Date().toISOString(),
          pre: preAnswers,
          post: updated,
          completed: true
        };

        saveRecords([...getSaved(), record]);
        setPage("complete");
      }
    }
  }

  function exportCSV() {
    const rows = [
      ["Participant ID", "Date", "Pretest Average", "Posttest Average", "Difference"]
    ];

    participants.forEach((p) => {
      const pre = p.pre.reduce((s, a) => s + a.rating, 0) / (p.pre.length || 1);
      const post = p.post.reduce((s, a) => s + a.rating, 0) / (p.post.length || 1);

      rows.push([
        p.id,
        new Date(p.date).toLocaleDateString(),
        pre.toFixed(2),
        post.toFixed(2),
        (pre - post).toFixed(2)
      ]);
    });

    const csv = rows.map((row) =>
      row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
    ).join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "BETWEEN-chat-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearRecords() {
    if (window.confirm("Delete all participant records saved in this browser?")) {
      localStorage.removeItem(STORAGE_KEY);
      setParticipants([]);
    }
  }

  const preAvg = participants.length
    ? participants.reduce((s, p) =>
        s + p.pre.reduce((a, b) => a + b.rating, 0) / (p.pre.length || 1), 0
      ) / participants.length
    : 0;

  const postAvg = participants.length
    ? participants.reduce((s, p) =>
        s + p.post.reduce((a, b) => a + b.rating, 0) / (p.post.length || 1), 0
      ) / participants.length
    : 0;

  const activeChats = page === "pretest" ? preChats : postChats;
  const activeChat = activeChats[stage];
  const shownMessages = activeChat ? activeChat.messages.slice(0, chatStep) : [];
  const chatFinished = activeChat && chatStep === activeChat.messages.length;

  return (
    <div className="app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@600;700;800;900&display=swap');
        * { box-sizing:border-box; }
        body { margin:0; background:#fbf8ff; }
        button { font:inherit; cursor:pointer; }
        .app { min-height:100vh; background:#fbf8ff; color:#392b4d; font-family:'DM Sans',sans-serif; }
        .topbar { display:flex; justify-content:space-between; align-items:center; padding:15px 7%; background:#fff; border-bottom:1px solid #eee5f7; position:sticky; top:0; z-index:4; }
        .brand { display:flex; align-items:center; gap:10px; cursor:pointer; }
        .brand-icon { background:linear-gradient(135deg,#bd9aef,#efaed1); color:white; border-radius:13px; width:39px; height:39px; display:grid; place-items:center; font-size:24px; }
        .brand-name { font:900 22px Nunito; letter-spacing:2px; color:#65418f; }
        .nav { display:flex; gap:8px; }
        .nav button { border:0; background:transparent; color:#826e94; padding:10px 13px; border-radius:12px; font-weight:800; }
        .nav button.active,.nav button:hover { background:#f2eaff; color:#704ba0; }
        .page { max-width:1000px; margin:auto; padding:45px 20px 70px; }
        .center { max-width:700px; margin:auto; }
        .eyebrow { color:#a078bf; font-size:12px; font-weight:800; letter-spacing:2px; text-transform:uppercase; }
        h1,h2,h3 { font-family:Nunito,sans-serif; color:#5d3c83; }
        h1 { font-size:clamp(39px,6vw,62px); line-height:1.05; margin:14px 0; }
        h2 { font-size:29px; margin:10px 0; }
        h3 { font-size:19px; margin:10px 0; }
        p { line-height:1.75; }
        .muted { color:#897b98; }
        .hero { display:grid; grid-template-columns:1.2fr .8fr; gap:25px; align-items:center; padding:45px; border-radius:30px; background:linear-gradient(125deg,#f0e7ff,#fceaf5); }
        .hero p { color:#7e6c90; max-width:520px; }
        .hero-art { display:flex; justify-content:center; }
        .mascot { width:160px; height:160px; position:relative; border-radius:48% 52% 45% 55%; background:linear-gradient(145deg,#c8a3f4,#a57bd8); box-shadow:inset -9px -11px 0 #9069c4,0 18px 30px #a57bd844; transform:rotate(-5deg); }
        .mascot .eye { position:absolute; top:61px; width:10px; height:14px; border-radius:50%; background:#49335e; }
        .mascot .eye.left { left:52px; } .mascot .eye.right { right:52px; }
        .mascot .cheek { position:absolute; top:83px; width:20px; height:10px; border-radius:50%; background:#f2a9ca; }
        .mascot .left-cheek { left:35px; } .mascot .right-cheek { right:35px; }
        .mascot .smile { position:absolute; top:72px; left:0; right:0; text-align:center; font-size:28px; color:#49335e; font-weight:900; }
        .mascot .sparkle { position:absolute; right:0; top:0; color:white; font-size:25px; }
        .mascot.small { width:75px; height:75px; flex-shrink:0; }
        .mascot.small .eye { top:28px; width:6px; height:8px; }
        .mascot.small .eye.left { left:24px; } .mascot.small .eye.right { right:24px; }
        .mascot.small .cheek { top:39px; width:10px; height:6px; }
        .mascot.small .left-cheek { left:16px; } .mascot.small .right-cheek { right:16px; }
        .mascot.small .smile { top:34px; font-size:15px; }
        .mascot.small .sparkle { font-size:13px; }
        .btn { border:0; border-radius:14px; padding:13px 21px; color:white; font-weight:800; background:linear-gradient(110deg,#9368c9,#c17bb7); box-shadow:0 6px 16px #a77bd333; }
        .btn:disabled { opacity:.45; cursor:not-allowed; }
        .btn.secondary { background:#f0e8fa; color:#74529a; box-shadow:none; }
        .btn.danger { background:#fff0f3; color:#b44d73; box-shadow:none; }
        .features { display:grid; grid-template-columns:repeat(3,1fr); gap:15px; margin-top:35px; }
        .feature,.card,.stat { background:white; border:1px solid #eee6f5; border-radius:22px; padding:23px; box-shadow:0 8px 25px #704b8710; }
        .feature-icon { font-size:25px; background:#f4eaff; border-radius:14px; width:46px; height:46px; display:grid; place-items:center; }
        .feature p { font-size:14px; color:#897b98; }
        .card { padding:28px; }
        .consent { background:#faf6ff; border-radius:16px; padding:18px; margin:20px 0; }
        .check { display:flex; gap:10px; align-items:flex-start; font-size:14px; color:#756484; }
        .check input { margin-top:5px; accent-color:#9569c7; }
        .progress { height:9px; background:#eee6f7; border-radius:20px; overflow:hidden; margin:17px 0 24px; }
        .progress > div { height:100%; background:linear-gradient(90deg,#a27bd5,#eca9d0); border-radius:20px; }
        .chat-window { background:#f1eafa; border-radius:22px; padding:16px; margin:18px 0; }
        .chat-header { display:flex; align-items:center; gap:12px; background:white; border-radius:16px; padding:12px; }
        .avatar { width:42px; height:42px; display:grid; place-items:center; border-radius:50%; background:#e5d4fa; color:#714a9c; font:900 19px Nunito; }
        .chat-body { min-height:260px; padding:17px 5px; display:flex; flex-direction:column; gap:13px; }
        .chat-date { text-align:center; font-size:11px; color:#9b8ba9; margin-bottom:3px; }
        .bubble-row { display:flex; }
        .bubble-row.you { justify-content:flex-end; }
        .bubble { max-width:82%; padding:12px 15px; border-radius:17px; font-size:14px; line-height:1.5; box-shadow:0 2px 6px #65418c0b; animation:pop .2s ease-out; }
        .bubble.you { background:#d9c4f5; color:#50386e; border-bottom-right-radius:5px; }
        .bubble.other { background:white; color:#665676; border-bottom-left-radius:5px; }
        @keyframes pop { from {opacity:0;transform:translateY(5px)} to {opacity:1;transform:translateY(0)} }
        .chat-footer { background:white; border-radius:15px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px; }
        .typing { color:#a28ead; font-size:12px; }
        .rating-box { margin-top:22px; padding:20px; background:#fff5fa; border:1px solid #f5e0ed; border-radius:18px; }
        .rating-buttons { display:grid; grid-template-columns:repeat(11,1fr); gap:5px; margin:15px 0; }
        .rating-buttons button { border:1px solid #e8ddef; background:white; color:#785e90; border-radius:9px; padding:10px 0; font-weight:800; }
        .rating-buttons button.selected { background:#9569c7; color:white; border-color:#9569c7; }
        .rating-labels { display:flex; justify-content:space-between; color:#9787a3; font-size:11px; }
        .lesson-icon { font-size:32px; background:#f4eaff; width:65px; height:65px; display:grid; place-items:center; border-radius:19px; margin-bottom:18px; }
        .lesson-example { background:#fff0f7; color:#865579; padding:18px; border-radius:16px; line-height:1.7; }
        .stats { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin:25px 0; }
        .stat-number { font:900 31px Nunito; color:#754ca4; }
        .stat-label { font-size:13px; color:#91819e; }
        .tabs { display:flex; gap:8px; margin:22px 0; flex-wrap:wrap; }
        .tabs button { border:0; border-radius:12px; padding:11px 16px; background:#f0e9f8; color:#806894; font-weight:800; }
        .tabs button.active { background:#8d63bd; color:white; }
        .table-wrap { overflow-x:auto; }
        table { border-collapse:collapse; width:100%; min-width:520px; }
        th,td { padding:13px; text-align:left; border-bottom:1px solid #f0e9f5; font-size:13px; }
        th { color:#8a759b; background:#fcf9ff; }
        .empty { text-align:center; padding:35px 10px; color:#9889a4; }
        .footer { text-align:center; padding:25px; color:#a18fae; font-size:12px; }
        .bar { height:13px; background:#f0e9f7; border-radius:20px; overflow:hidden; flex:1; }
        .bar > div { height:100%; background:linear-gradient(90deg,#a27bd5,#eca9d0); }
        @media(max-width:700px) {
          .topbar { padding:12px 4%; }
          .brand-name { font-size:18px; }
          .nav button { padding:9px 8px; font-size:12px; }
          .page { padding:28px 14px 55px; }
          .hero { grid-template-columns:1fr; text-align:center; padding:30px 22px; }
          .hero p { margin-left:auto; margin-right:auto; }
          .hero-art { min-height:170px; }
          .features,.stats { grid-template-columns:1fr; }
          .card { padding:20px 15px; }
          .rating-buttons { gap:3px; }
          .rating-buttons button { font-size:11px; padding:9px 0; }
          .chat-body { min-height:230px; }
        }
      `}</style>

      <header className="topbar">
        <div className="brand" onClick={() => setPage("home")}>
          <div className="brand-icon">♡</div>
          <span className="brand-name">BETWEEN</span>
        </div>
        <nav className="nav">
          <button className={page === "home" ? "active" : ""} onClick={() => setPage("home")}>Home</button>
          <button className={page === "dashboard" ? "active" : ""} onClick={() => setPage("dashboard")}>Researcher</button>
        </nav>
      </header>

      {page === "home" && (
        <main className="page">
          <section className="hero">
            <div>
              <div className="eyebrow">A little space between message and meaning</div>
              <h1>Think twice.<br />Feel with clarity.</h1>
              <p>Not every unread message means rejection. Explore everyday digital conversations and discover how a different perspective can change the way you interpret them.</p>
              <button className="btn" onClick={startStudy}>Start the experience →</button>
            </div>
            <div className="hero-art"><Mascot /></div>
          </section>
          <div className="features">
            <div className="feature"><div className="feature-icon">💬</div><h3>Experience</h3><p>Interact with fictional digital conversations, one message at a time.</p></div>
            <div className="feature"><div className="feature-icon">🔍</div><h3>Reconsider</h3><p>Learn to distinguish observable facts from assumptions.</p></div>
            <div className="feature"><div className="feature-icon">💜</div><h3>Reflect</h3><p>Practice forming balanced interpretations when intentions are unclear.</p></div>
          </div>
        </main>
      )}

      {page === "consent" && (
        <main className="page center">
          <div className="card">
            <div style={{display:"flex",alignItems:"center",gap:15}}>
              <Mascot small />
              <div><div className="eyebrow">Before we begin</div><h2>Your participation matters.</h2></div>
            </div>
            <p className="muted">You will interact with fictional chat conversations, answer questions about your interpretations, and complete a short learning activity.</p>
            <div className="consent">
              <h3>Participant information</h3>
              <p className="muted">Participation should be voluntary. You may stop at any time. No real private messages or personal conversations are required. This activity is a research prototype, not therapy or a diagnostic tool.</p>
              <label className="check"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} /> I have read this information and agree to continue with this demonstration.</label>
            </div>
            <button className="btn" disabled={!consent} onClick={()=>setPage("pretest")}>Continue →</button>
            <button className="btn secondary" style={{marginLeft:9}} onClick={()=>setPage("home")}>Go back</button>
          </div>
        </main>
      )}

      {(page === "pretest" || page === "posttest") && activeChat && (
        <main className="page center">
          <div className="eyebrow">{page === "pretest" ? "Part 1 · Initial interpretation" : "Part 3 · Reflection"}</div>
          <h2>{page === "pretest" ? "Let's have a conversation." : "Let's revisit another conversation."}</h2>
          <p className="muted">Read the conversation as it unfolds. When it ends, you will be asked to rate your interpretation.</p>
          <div className="progress"><div style={{width:`${((stage+1)/3)*100}%`}} /></div>

          <div className="card">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
              <div><div className="eyebrow">Conversation {stage+1} of 3</div><h3>{activeChat.title}</h3></div>
              <Mascot small />
            </div>

            <div className="chat-window">
              <div className="chat-header">
                <div className="avatar">{activeChat.character === "Class Group" ? "G" : activeChat.character[0]}</div>
                <div><strong>{activeChat.character}</strong><div className="muted" style={{fontSize:11}}>Chat conversation</div></div>
              </div>
              <div className="chat-body">
                <div className="chat-date">Today · 4:32 PM</div>
                {shownMessages.map((message,index)=>(
                  <div className={`bubble-row ${message.sender}`} key={index}>
                    <div className={`bubble ${message.sender}`}>{message.text}</div>
                  </div>
                ))}
                {chatStep===0 && <div className="typing">Conversation is ready. Tap below to begin.</div>}
              </div>
              <div className="chat-footer">
                <span className="typing">{chatFinished ? "Conversation ended" : `${chatStep} of ${activeChat.messages.length} messages`}</span>
                {!chatFinished ? (
                  <button className="btn" onClick={nextChatMessage}>{chatStep===0 ? "Start chat →" : "Next message →"}</button>
                ) : (
                  <span style={{color:"#8a67ac",fontWeight:800,fontSize:12}}>Chat complete ✓</span>
                )}
              </div>
            </div>

            {chatFinished && (
              <div className="rating-box">
                <h3>How did you interpret this conversation?</h3>
                <p className="muted">How strongly did you feel that {activeChat.character} was rejecting, avoiding, or excluding you?</p>
                <div className="rating-labels"><span>Not at all</span><span>Very strongly</span></div>
                <div className="rating-buttons">
                  {Array.from({length:11},(_,i)=>(
                    <button key={i} className={rating===i?"selected":""} onClick={()=>setRating(i)}>{i}</button>
                  ))}
                </div>
                <p className="muted" style={{fontSize:12,textAlign:"center"}}>{rating===null ? "Choose a rating from 0 to 10" : `Your rating: ${rating}/10`}</p>
                <button className="btn" disabled={rating===null} onClick={saveCurrentAnswer}>
                  {stage===2 ? (page==="pretest" ? "Continue to BETWEEN activity →" : "Complete activity →") : "Next conversation →"}
                </button>
              </div>
            )}
          </div>
        </main>
      )}

      {page === "lesson" && (
        <main className="page center">
          <div className="eyebrow">Part 2 · The BETWEEN approach</div>
          <h2>A moment to reconsider. 💜</h2>
          <p className="muted">Explore four steps for reconsidering ambiguous digital messages.</p>
          <div className="progress"><div style={{width:`${((lessonStep+1)/4)*100}%`}} /></div>
          <div className="card">
            <div className="lesson-icon">{lessons[lessonStep].icon}</div>
            <div className="eyebrow">Step {lessonStep+1} of 4</div>
            <h2>{lessons[lessonStep].title}</h2>
            <h3>{lessons[lessonStep].subtitle}</h3>
            <p className="muted">{lessons[lessonStep].description}</p>
            <div className="lesson-example">{lessons[lessonStep].example}</div>
            <div style={{display:"flex",justifyContent:"space-between",gap:10,marginTop:25}}>
              <button className="btn secondary" disabled={lessonStep===0} onClick={()=>setLessonStep(lessonStep-1)}>← Back</button>
              {lessonStep<3 ? (
                <button className="btn" onClick={()=>setLessonStep(lessonStep+1)}>Next step →</button>
              ) : (
                <button className="btn" onClick={()=>{setStage(0);setChatStep(0);setRating(null);setPage("posttest");}}>Continue to post-test →</button>
              )}
            </div>
          </div>
        </main>
      )}

      {page === "complete" && (
        <main className="page center">
          <div className="card" style={{textAlign:"center",padding:"45px 25px"}}>
            <div style={{fontSize:45}}>💜</div>
            <div style={{display:"flex",justifyContent:"center",margin:"15px 0"}}><Mascot small /></div>
            <div className="eyebrow">Activity completed</div>
            <h2>Thank you for spending a moment with BETWEEN.</h2>
            <p className="muted">Remember: an interpretation is not always a fact. When a message is unclear, give yourself room to consider what you do and do not know.</p>
            <p className="muted">Demonstration ID: <strong>{participantId}</strong></p>
            <button className="btn" onClick={()=>setPage("home")}>Return home</button>
          </div>
        </main>
      )}

      {page === "dashboard" && (
        <main className="page">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:15,flexWrap:"wrap"}}>
            <div><div className="eyebrow">Researcher workspace</div><h2>BETWEEN Dashboard</h2><p className="muted">Summary of records saved in this browser.</p></div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <button className="btn secondary" onClick={()=>setParticipants(getSaved())}>↻ Refresh</button>
              <button className="btn" disabled={!participants.length} onClick={exportCSV}>↓ Export CSV</button>
            </div>
          </div>

          <div className="stats">
            <div className="stat"><div className="stat-number">{participants.length}</div><div className="stat-label">Completed participants</div></div>
            <div className="stat"><div className="stat-number">{participants.length?preAvg.toFixed(2):"—"}</div><div className="stat-label">Pretest average / 10</div></div>
            <div className="stat"><div className="stat-number">{participants.length?postAvg.toFixed(2):"—"}</div><div className="stat-label">Post-test average / 10</div></div>
          </div>

          <div className="tabs">
            <button className={dashboardTab==="overview"?"active":""} onClick={()=>setDashboardTab("overview")}>Overview</button>
            <button className={dashboardTab==="records"?"active":""} onClick={()=>setDashboardTab("records")}>Participant records</button>
          </div>

          {dashboardTab==="overview" && (
            <div className="card">
              <h3>Average rejection interpretation ratings</h3>
              <p className="muted">Descriptive summary of the saved demonstration responses.</p>
              {!participants.length ? (
                <div className="empty"><div style={{fontSize:38}}>🌸</div><h3>No records yet</h3><p>Complete the participant activity to see results here.</p><button className="btn" onClick={startStudy}>Try the activity</button></div>
              ) : (
                <>
                  <div style={{display:"flex",alignItems:"center",gap:12,margin:"20px 0"}}><span style={{width:75}}>Pretest</span><div className="bar"><div style={{width:`${preAvg*10}%`}} /></div><strong>{preAvg.toFixed(2)}</strong></div>
                  <div style={{display:"flex",alignItems:"center",gap:12,margin:"20px 0"}}><span style={{width:75}}>Post-test</span><div className="bar"><div style={{width:`${postAvg*10}%`}} /></div><strong>{postAvg.toFixed(2)}</strong></div>
                  <div className="lesson-example">Descriptive difference (pretest minus post-test): <strong>{(preAvg-postAvg).toFixed(2)}</strong> points. This is not a statistical significance test.</div>
                </>
              )}
            </div>
          )}

          {dashboardTab==="records" && (
            <div className="card">
              <h3>Participant records</h3>
              {!participants.length ? <div className="empty">No participant records available yet.</div> : (
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Participant ID</th><th>Date</th><th>Pretest</th><th>Post-test</th><th>Difference</th></tr></thead>
                    <tbody>
                      {participants.map(p=>{
                        const a=p.pre.reduce((s,x)=>s+x.rating,0)/(p.pre.length||1);
                        const b=p.post.reduce((s,x)=>s+x.rating,0)/(p.post.length||1);
                        return <tr key={p.id}><td>{p.id}</td><td>{new Date(p.date).toLocaleDateString()}</td><td>{a.toFixed(2)}</td><td>{b.toFixed(2)}</td><td>{(a-b).toFixed(2)}</td></tr>;
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginTop:20,flexWrap:"wrap"}}>
                <span className="muted" style={{fontSize:12}}>Stored in this browser only.</span>
                <button className="btn danger" disabled={!participants.length} onClick={clearRecords}>Clear records</button>
              </div>
            </div>
          )}

          <div className="lesson-example" style={{marginTop:22}}>
            <strong>Research reminder:</strong> This is a prototype. Ratings are not a validated psychological instrument. Pretest and post-test conversations need expert review and pilot testing for equivalence. This version does not implement random assignment, a control group, secure central storage, or research-grade data protection. Do not use it to collect actual research data before ethics approval and appropriate technical safeguards.
          </div>
        </main>
      )}

      <div className="footer">BETWEEN · Pause. Reconsider. Understand. ♡</div>
    </div>
  );
}

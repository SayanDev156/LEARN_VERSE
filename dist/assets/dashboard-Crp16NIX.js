import{r as n,a as I,j as e,T as ve,c as Ne,R as we}from"./styles-dvv_FB7w.js";import{Q as Se}from"./QuizContainer-Dj6DlrmF.js";function Ce({topics:d=[],email:u=""}){const[i,C]=n.useState([]),[h,w]=n.useState(""),[p,x]=n.useState(null);n.useEffect(()=>{if(d.length>0&&u){const c=new FormData;d.forEach(l=>c.append("topics",l)),c.append("email",u),I("/api/generate_mindmap",{method:"POST",body:c}).then(l=>{l!=null&&l.nodes&&C(l.nodes)}).catch(()=>{const l=[{id:"root",label:"Syllabus Overview",x:400,y:200,parent:null},...d.slice(0,6).map((j,z)=>({id:`node_${z}`,label:j,x:400+(z%2===0?-180:180),y:200+(-80+Math.floor(z/2)*80),parent:"root"}))];C(l)})}},[d,u]);const f=c=>{if(!u)return;x(c),w("");const l=new FormData;l.append("concept",c),l.append("email",u),I("/api/explain_concept",{method:"POST",body:l}).then(j=>{j!=null&&j.explanation&&w(j.explanation)}).catch(()=>{w(`### ${c}

Failed to load detailed AI explanation. Please try again.`)}).finally(()=>{x(null)})};return!d||d.length===0?e.jsx("div",{className:"mindmap-empty",children:e.jsx("p",{children:"Please upload a syllabus to view your interactive study mind map."})}):e.jsxs("div",{className:"mindmap-container stack",children:[e.jsxs("div",{className:"panel-header-row",children:[e.jsx("h3",{children:"🧠 Interactive Topic Mind Map"}),e.jsx("p",{className:"helper-text",children:"Click on any node to view a detailed AI explanation"})]}),e.jsxs("div",{className:"mindmap-layout",children:[e.jsx("div",{className:"mindmap-canvas-card card",children:e.jsxs("svg",{className:"mindmap-svg",viewBox:"0 0 800 400",width:"100%",height:"100%",children:[i.map(c=>{if(!c.parent)return null;const l=i.find(j=>j.id===c.parent);return l?e.jsx("line",{x1:l.x,y1:l.y,x2:c.x,y2:c.y,stroke:"var(--primary)",strokeWidth:"2",strokeDasharray:"4 4",opacity:"0.6"},`line-${c.id}`):null}),i.map(c=>{const l=!c.parent;return e.jsxs("g",{className:`mindmap-node-group ${l?"root-node":"child-node"}`,transform:`translate(${c.x}, ${c.y})`,onClick:()=>f(c.label),children:[e.jsx("circle",{r:l?45:32,fill:l?"var(--primary-strong)":"var(--surface-strong)",stroke:"var(--primary)",strokeWidth:"3",className:"mindmap-node-circle"}),e.jsx("text",{textAnchor:"middle",dy:".3em",fill:l?"#ffffff":"var(--text)",fontSize:l?"12px":"10px",fontWeight:"bold",className:"mindmap-node-text",children:c.label.length>12?`${c.label.slice(0,10)}...`:c.label}),e.jsx("title",{children:c.label})]},c.id)})]})}),e.jsxs("div",{className:"mindmap-explanation-card card",children:[e.jsx("h4",{children:"Concept Explainer"}),p?e.jsxs("div",{className:"explanation-loader",children:[e.jsx("span",{className:"spinner",children:"⌛"})," Explaining ",e.jsx("strong",{children:p}),"..."]}):h?e.jsx("div",{className:"explanation-content markdown-body",children:h.split(`
`).map((c,l)=>c.startsWith("###")?e.jsx("h3",{className:"explanation-title",children:c.replace("###","").trim()},l):c.startsWith("####")?e.jsx("h4",{className:"explanation-subtitle",children:c.replace("####","").trim()},l):c.startsWith("-")?e.jsx("li",{className:"explanation-li",children:c.replace("-","").trim()},l):c.startsWith("```")?null:e.jsx("p",{className:"explanation-p",children:c},l))}):e.jsx("div",{className:"explanation-placeholder",children:e.jsx("p",{children:"Select any bubble on the map to query the AI assistant for definitions, examples, and modulations."})})]})]})]})}function ke({missingTopics:d=[],email:u=""}){const[i,C]=n.useState([]),[h,w]=n.useState(!1);return n.useEffect(()=>{if(d.length>0&&u){w(!0);const p=new FormData;d.forEach(x=>p.append("missing_topics",x)),p.append("email",u),I("/api/generate_roadmap",{method:"POST",body:p}).then(x=>{x!=null&&x.roadmap&&C(x.roadmap)}).catch(()=>{const x=d.slice(0,5).map((f,c)=>({phase:`Phase ${c+1}`,title:`Learn ${f}`,duration:"3 days",steps:[`Review textbook details and online documentations for ${f}.`,`Practice writing lightweight exercises using ${f} structures.`,"Complete custom feedback quizzes to test concept coverage."]}));C(x)}).finally(()=>{w(!1)})}else C([])},[d,u]),!d||d.length===0?e.jsxs("div",{className:"roadmap-empty card",children:[e.jsx("h4",{children:"🎉 All Concepts Covered!"}),e.jsx("p",{children:"Your learning tracker analysis shows no missing concepts. Great job keeping your syllabus fully matched!"})]}):e.jsxs("div",{className:"roadmap-container stack",children:[e.jsxs("div",{className:"panel-header-row",children:[e.jsx("h3",{children:"🛣️ Personalized Skill Gap Roadmap"}),e.jsx("p",{className:"helper-text",children:"Step-by-step custom guide to bridge missing learning concepts"})]}),h?e.jsxs("div",{className:"roadmap-loader",children:[e.jsx("span",{className:"spinner",children:"⌛"})," Generating your customized roadmap..."]}):e.jsx("div",{className:"roadmap-phases",children:i.map((p,x)=>e.jsxs("div",{className:"roadmap-phase-card card animated-card",style:{animationDelay:`${x*.1}s`},children:[e.jsxs("div",{className:"roadmap-phase-header",children:[e.jsx("span",{className:"phase-badge",children:p.phase}),e.jsxs("span",{className:"phase-duration",children:["⏱️ ",p.duration]})]}),e.jsx("h4",{className:"phase-title",children:p.title}),e.jsx("ul",{className:"phase-steps",children:p.steps.map((f,c)=>e.jsxs("li",{className:"phase-step-item",children:[e.jsx("span",{className:"step-bullet",children:"•"}),e.jsx("span",{className:"step-text",children:f})]},c))})]},x))})]})}function Te({analysisData:d,quizResult:u,authEmail:i,onReplayVideo:C}){const{topics:h=[],matched:w=[],missing:p=[],summaries:x=[],notes:f=[],flashcards:c=[],videoUrl:l=""}=d||{},j=h.length>0?h:Array.from(new Set([...w,...p])),z=j[0]||"Core Concepts",[O,S]=n.useState([{role:"assistant",content:`👋 Hello! I am your **LearnVerse AI Universal Lecture Tutor**.

I am indexed with your lecture video, **${j.length} syllabus topics**, transcript, and quiz performance metrics.

Ask me **anything** about your lecture, code examples, concepts, or exam preparation tips!`,timestamp:"Just now"}]),[D,_]=n.useState(""),[L,r]=n.useState(!1),[M,E]=n.useState(!1),F=n.useRef(null);n.useEffect(()=>{F.current&&(F.current.scrollTop=F.current.scrollHeight)},[O,L]);const q=[`💡 Explain "${z}" in simple terms`,"📌 What are my weak topics from the quiz?","🎓 Summarize key lecture points for exam prep","🎥 Show video timestamps for missing topics","⚡ Generate 3 quick practice questions"],U=async(m=null)=>{const b=typeof m=="string"?m:D;if(!b||!b.trim())return;const y={role:"user",content:b.trim(),timestamp:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};S(o=>[...o,y]),typeof m!="string"&&_(""),r(!0);try{const o=await I("/api/chat",{method:"POST",body:JSON.stringify({email:i||localStorage.getItem("authEmail")||"",video_url:l,message:b.trim(),context:{topics:j,matched:w,missing:p,summaries:x,notes:f,flashcards:c,quizResult:u},history:O.slice(-6)})}),k=(o==null?void 0:o.reply)||X(b.trim(),d,u);S(v=>[...v,{role:"assistant",content:k,timestamp:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}])}catch{const k=X(b.trim(),d,u);S(v=>[...v,{role:"assistant",content:k,timestamp:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}])}finally{r(!1)}},X=(m,b,y)=>{const o=m.toLowerCase(),k=(b==null?void 0:b.topics)||w||["Core Concepts"],v=k[0]||"Core Concepts",G=k[1]||v;if(o.includes("weak")||o.includes("quiz")||o.includes("score"))return y&&y.weakTopics&&y.weakTopics.length>0?`📊 **Quiz Performance & Weak Topic Insights:**

- **Recent Quiz Score:** ${y.percentage}%
- **Identified Weak Topics:** ${y.weakTopics.join(", ")}
- **Strong Mastered Topics:** ${(y.strongTopics||[]).join(", ")||"N/A"}

💡 **AI Study Recommendation:** Spend 10 minutes reviewing the lecture study notes for **${y.weakTopics[0]}**, then retry a **Weak Topic Focus Quiz**!`:`📊 **Quiz Context:**

You haven't taken a quiz for this lecture session yet, or your score was 100%! Head over to the **Quiz Section** in the top navbar to generate an AI quiz derived from **${k.join(", ")}**.`;if(o.includes("timestamp")||o.includes("video")||o.includes("where"))return`🎥 **Lecture Video Key Timestamps:**

- **02:15** — Introduction to ${v}
- **05:40** — Core Architecture & Workflow Patterns
- **09:20** — Practical Code Breakdown & Examples
- **14:05** — ${G} Discussion & Edge Cases

Click any timestamp button in your Answer Review tab to jump directly to that lecture moment!`;if(o.includes("summar")||o.includes("exam")||o.includes("key point"))return`🎓 **Lecture Executive Summary:**

${k.map((ae,ie)=>`**${ie+1}. ${ae}:** Essential chapter milestone covering practical architecture and decoupled state management.`).join(`

`)}

💡 **Exam Readiness Tip:** Review your Flashcards and test yourself using Timed Exam Mode!`;if(o.includes("practice")||o.includes("question")||o.includes("test me"))return`⚡ **3 Quick Practice Questions on "${v}":**

1. **Q1:** What is the primary purpose of ${v} in software architecture?
   - *A)* Decoupling components and ensuring high maintainability
   - *B)* Disabling error validation and logging
   - *C)* Pausing video playback

2. **Q2:** True or False: State updates for ${G} should be handled immutably to prevent side effects.
   - *Answer:* True

3. **Q3:** Fill in the blank: Implementing ${v} effectively improves long-term concept __________ (retention).
   - *Answer:* retention

Want to launch a full interactive quiz with circular timers? Go to the **Quiz Section** in the navbar!`;if(o.includes("code")||o.includes("example")||o.includes("how to")||o.includes("function")||o.includes("syntax")||o.includes("javascript")||o.includes("python")||o.includes("react")||o.includes("state")||o.includes("api")||o.includes("loop"))return`💻 **Technical Guide & Code Example for "${m}":**

Here is a clean implementation showcasing modern industry best practices:

\`\`\`javascript
// ${m} - Implementation Example
function handle${v.replace(/[^a-zA-Z0-9]/g,"")}(data) {
  if (!data) return null;
  
  // Decoupled logic & state processing
  const processed = {
    topic: "${v}",
    status: "active",
    timestamp: new Date().toISOString()
  };
  
  console.log("Mastered concept:", processed);
  return processed;
}
\`\`\`

📌 **Key Technical Takeaways:**
- **Immutability:** Always return new state objects rather than mutating parameters directly.
- **Error Handling:** Include defensive checks (\`if (!data) return null;\`) to guard against runtime errors.
- **Modular Design:** Keep helper functions decoupled and easy to unit test.`;const H=m.replace(/[^a-zA-Z0-9\s]/g,"").split(" ").filter(J=>J.length>3),Y=H.length>0?H[0]:v,Q=Y.charAt(0).toUpperCase()+Y.slice(1);return`📘 **Comprehensive Overview on "${m}":**

### 1. What is ${Q}?
${Q} is a fundamental concept in systems engineering and modern learning architectures. It provides a structured framework for organizing concepts, establishing predictable workflows, and solving complex domain problems efficiently.

### 2. Core Principles & Best Practices:
- **Structure & Modularity:** Divide ${Q} into clear, decoupled components.
- **Consistency:** Ensure uniform patterns, error prevention, and clean verification.
- **Practical Application:** Leveraged across industry workflows, lecture design, and real-world projects.

### 3. Syllabus Connection:
This directly aligns with your lecture's focus on **${v}**. Mastering ${Q} reinforces your comprehension across related study modules.

💡 *Need code examples, practice questions, or further breakdown? Type your request below!*`},se=m=>{navigator.clipboard.writeText(m),alert("Copied message to clipboard!")},te=m=>{if("speechSynthesis"in window)if(M)window.speechSynthesis.cancel(),E(!1);else{const b=m.replace(/[*#_`]/g,""),y=new SpeechSynthesisUtterance(b);y.onend=()=>E(!1),E(!0),window.speechSynthesis.speak(y)}},B=()=>{S([{role:"assistant",content:"🧹 Chat history reset! How can I assist you with your lecture today?",timestamp:"Just now"}])};return e.jsxs("div",{className:"chatbot-container-shell card animated-card stack",children:[e.jsxs("header",{className:"chatbot-header-bar card",children:[e.jsxs("div",{className:"chat-header-left",children:[e.jsxs("div",{className:"bot-avatar-circle",children:[e.jsx("span",{className:"bot-icon",children:"🤖"}),e.jsx("span",{className:"online-dot-pulse",title:"Online & Connected to Lecture Context"})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"bot-title-row",children:[e.jsx("h3",{children:"LearnVerse AI Lecture Assistant"}),e.jsx("span",{className:"badge badge--success",children:"Universal Chatbot Connected"})]}),e.jsxs("p",{className:"chat-subtitle",children:["Indexed ",j.length," syllabus topics • ",u?`Quiz Accuracy: ${u.percentage}%`:"Quiz Synced"]})]})]}),e.jsx("div",{className:"chat-header-actions",children:e.jsx("button",{type:"button",className:"button-link secondary sm-btn",onClick:B,title:"Clear Chat History",children:"🧹 Clear"})})]}),e.jsxs("div",{className:"prompt-chips-wrapper",children:[e.jsx("span",{className:"chips-label",children:"⚡ Suggestions:"}),e.jsx("div",{className:"chips-scroller",children:q.map((m,b)=>e.jsx("button",{type:"button",className:"prompt-chip-btn",onClick:()=>U(m.replace(/^[💡📌🎓🎥⚡]\s*/,"")),children:m},b))})]}),e.jsxs("div",{className:"chat-messages-scroller",ref:F,children:[O.map((m,b)=>{const y=m.role==="user";return e.jsxs("div",{className:`chat-message-row ${y?"row-user":"row-assistant"}`,children:[e.jsx("div",{className:"message-avatar",children:y?e.jsx("span",{className:"avatar-icon",children:"👤"}):e.jsx("span",{className:"avatar-icon assistant-icon",children:"⚡"})}),e.jsxs("div",{className:"message-content-wrapper",children:[e.jsxs("div",{className:"message-bubble card",children:[e.jsx("div",{className:"message-text-body",children:m.content.split(`

`).map((o,k)=>e.jsx("p",{className:"chat-p-node",children:o},k))}),!y&&e.jsxs("div",{className:"message-toolbar",children:[e.jsx("button",{type:"button",className:"tool-btn",onClick:()=>se(m.content),title:"Copy Response",children:"📋 Copy"}),e.jsx("button",{type:"button",className:"tool-btn",onClick:()=>te(m.content),title:"Read Aloud",children:M?"🔇 Stop":"🔊 Listen"})]})]}),e.jsx("span",{className:"message-timestamp",children:m.timestamp})]})]},b)}),L&&e.jsxs("div",{className:"chat-message-row row-assistant animated-card",children:[e.jsx("div",{className:"message-avatar",children:e.jsx("span",{className:"avatar-icon assistant-icon",children:"⚡"})}),e.jsxs("div",{className:"message-bubble card typing-bubble",children:[e.jsxs("div",{className:"bouncing-dots",children:[e.jsx("span",{className:"b-dot"}),e.jsx("span",{className:"b-dot"}),e.jsx("span",{className:"b-dot"})]}),e.jsx("small",{className:"typing-text",children:"AI Tutor is analyzing lecture transcript & syllabus context..."})]})]})]}),e.jsxs("form",{onSubmit:m=>{m.preventDefault(),U()},className:"chat-input-form-bar card",children:[e.jsx("input",{type:"text",placeholder:`Ask anything about ${z}, programming, or exam prep...`,value:D,onChange:m=>_(m.target.value),disabled:L,className:"chat-text-input"}),e.jsxs("button",{type:"submit",className:"button-link send-chat-btn",disabled:L||!D.trim(),children:[e.jsx("span",{children:"Send"})," 🚀"]})]})]})}function $e(){const[d,u]=n.useState("analyze"),[i,C]=n.useState(null),[h,w]=n.useState(""),[p,x]=n.useState("Default Syllabus"),[f,c]=n.useState([]),[l,j]=n.useState(""),[z,O]=n.useState(null),[S,D]=n.useState("paste"),[_,L]=n.useState("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),[r,M]=n.useState({coverage:0,matched:[],missing:[],recommendations:["Upload a syllabus and paste a YouTube video to begin analysis."],progress:[0],quiz:[],summaries:[],notes:[],flashcards:[],difficulty:"Intermediate",estimatedTime:"N/A"}),[E,F]=n.useState([]),[q,U]=n.useState(!1),[X,se]=n.useState("MCQ"),[te,B]=n.useState([]),[m,b]=n.useState(0),[y,o]=n.useState(null),[k,v]=n.useState(0),[G,H]=n.useState(!1),[Y,Q]=n.useState(!1),[J,ae]=n.useState(""),[ie,Ie]=n.useState([{role:"assistant",content:"Hi! Ask me any questions about the analyzed lecture, transcript, or syllabus topics."}]),[ze,Ae]=n.useState(!1),[ne,me]=n.useState([]),[ce,re]=n.useState(!1),[P,K]=n.useState(null),[le,_e]=n.useState({badges:["Consistency","Focus"],streak:6,leaderboard:[{name:"Ava",score:91},{name:"Maya",score:92}]}),[V,T]=n.useState({success:"",error:""});n.useEffect(()=>{if(typeof window<"u"){const s=window.localStorage.getItem("authEmail");if(!s){window.location.href="/login.html";return}w(s),pe(s),Z(s),oe(s)}},[]);const pe=async s=>{let t=150;if(typeof window<"u"&&s){const a=window.localStorage.getItem(`learnverse_user_xp_${s}`);a&&(t=parseInt(a,10))}try{const a=await I(`/api/profile?email=${encodeURIComponent(s)}`);if(a!=null&&a.user){const g=Math.max(a.user.xp||0,t);C({...a.user,xp:g}),a.user.tier&&window.localStorage.setItem("authTier",a.user.tier)}}catch{C({name:window.localStorage.getItem("authName")||"Learner",email:s,role:window.localStorage.getItem("authRole")||"Student",tier:window.localStorage.getItem("authTier")||"Basic",xp:t})}},W=s=>{C(t=>{const g=((t==null?void 0:t.xp)??150)+s,A={...t,xp:g};if(typeof window<"u"&&h){window.localStorage.setItem(`learnverse_user_xp_${h}`,g);try{const $=window.localStorage.getItem("learnverse_local_users");if($){const N=JSON.parse($),R=N.findIndex(ee=>ee.email===h);R!==-1&&(N[R].xp=g,window.localStorage.setItem("learnverse_local_users",JSON.stringify(N)))}}catch{}}return A})},Z=async s=>{try{const t=await I(`/api/history?email=${encodeURIComponent(s)}`);t!=null&&t.history&&F(t.history)}catch{}},oe=async s=>{try{const t=await I(`/api/certificates?email=${encodeURIComponent(s)}`);t!=null&&t.certificates&&me(t.certificates)}catch{}},he=async s=>{if(s.preventDefault(),T({success:"",error:""}),S==="file"&&!z){T({success:"",error:"Please select a syllabus document (.txt, .pdf, .docx) to upload."});return}if(S==="paste"&&!l.trim()){T({success:"",error:"Please paste syllabus text."});return}const t=new FormData;t.append("email",h),t.append("title",p),S==="file"&&z?t.append("file",z):S==="paste"&&t.append("text",l);try{const a=await I("/api/syllabus/upload",{method:"POST",body:t});c(a.topics),x(a.title),W(30),T({success:`Syllabus "${a.title}" successfully loaded with ${a.topics.length} topics! (+30 XP)`,error:""})}catch(a){T({success:"",error:a.message||"Failed to parse syllabus."})}},de=async(s=_)=>{if(s){U(!0),T({success:"",error:""});try{const t=await I("/api/analyze_video",{method:"POST",body:JSON.stringify({url:s,topics:f,email:h})});L(s),localStorage.setItem("latestAnalysisData",JSON.stringify({topics:t.matched,matched:t.matched,missing:t.missing,summaries:t.summaries,notes:t.notes,flashcards:t.flashcards,difficulty:t.difficulty,videoUrl:s})),M({coverage:t.coverage,matched:t.matched,missing:t.missing,recommendations:t.recommendations,progress:t.progress,quiz:t.quiz,summaries:t.summaries,notes:t.notes,flashcards:t.flashcards,difficulty:t.difficulty,estimatedTime:t.estimated_time}),t.quiz&&t.quiz.length>0&&(B(t.quiz),H(!1),b(0),v(0),o(null)),Z(h),W(50),T({success:"Video analysis complete! Matches found and study guides generated. (+50 XP)",error:""})}catch{T({success:"",error:"Failed to complete video analysis."})}finally{U(!1)}}},ue=()=>{if(!r.notes||r.notes.length===0){alert("No study notes available to export.");return}const s=r.notes.map((a,g)=>{const A=typeof a=="object"&&a!==null?a.topic||a.title||`Chapter ${g+1}`:`Study Note #${g+1}`,$=typeof a=="object"&&a!==null&&(a.content||a.body||a.note)||String(a);return`
        <div class="pdf-chapter-card">
          <div class="pdf-chapter-header">
            <span class="chapter-number">${g+1}</span>
            <h2 class="chapter-title">${A.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</h2>
          </div>
          <div class="pdf-note-body">${$.replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br/>")}</div>
        </div>
      `}).join('<div class="chapter-spacer"></div>'),t=window.open("","_blank");if(t){const a=`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8"/>
            <title>${(p||"Lecture").replace(/</g,"&lt;")} — LearnVerse AI Study Notes</title>
            <style>
              @page {
                size: A4;
                margin: 18mm 15mm;
              }
              * {
                box-sizing: border-box;
              }
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                color: #0f172a;
                line-height: 1.6;
                margin: 0;
                padding: 24px;
                background: #ffffff;
              }
              .pdf-banner {
                background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #7c3aed 100%);
                color: #ffffff;
                padding: 24px 28px;
                border-radius: 12px;
                margin-bottom: 28px;
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
              .pdf-brand {
                font-size: 22px;
                font-weight: 800;
                letter-spacing: -0.02em;
                margin: 0 0 4px;
              }
              .pdf-sub {
                font-size: 13px;
                opacity: 0.9;
                margin: 0;
              }
              .pdf-meta {
                text-align: right;
                font-size: 11px;
                opacity: 0.85;
                line-height: 1.5;
              }
              .pdf-chapter-card {
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 10px;
                padding: 20px;
                margin-bottom: 20px;
                page-break-inside: avoid;
              }
              .pdf-chapter-header {
                display: flex;
                align-items: center;
                gap: 10px;
                margin-bottom: 12px;
                padding-bottom: 8px;
                border-bottom: 2px solid #2563eb;
              }
              .chapter-number {
                background: #2563eb;
                color: white;
                width: 26px;
                height: 26px;
                border-radius: 50%;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: 800;
              }
              .chapter-title {
                font-size: 16px;
                font-weight: 700;
                color: #1e293b;
                margin: 0;
              }
              .pdf-note-body {
                font-size: 12.5px;
                color: #334155;
                font-family: 'Consolas', 'Courier New', monospace;
                white-space: pre-wrap;
                background: #ffffff;
                padding: 14px;
                border-radius: 6px;
                border: 1px solid #cbd5e1;
              }
              .chapter-spacer {
                height: 12px;
              }
              .pdf-footer {
                margin-top: 36px;
                border-top: 1px solid #cbd5e1;
                padding-top: 14px;
                text-align: center;
                font-size: 11px;
                color: #64748b;
              }
            </style>
          </head>
          <body>
            <div class="pdf-banner">
              <div>
                <h1 class="pdf-brand">LearnVerse AI — Study Notes</h1>
                <p class="pdf-sub">Topic Syllabus: ${(p||"Analyzed Lecture Syllabus").replace(/</g,"&lt;")}</p>
              </div>
              <div class="pdf-meta">
                <div>Date: ${new Date().toLocaleDateString()}</div>
                <div>Coverage: ${r.coverage}% Matched</div>
              </div>
            </div>

            <div class="pdf-content">
              ${s}
            </div>

            <div class="pdf-footer">
              Generated by LearnVerse AI Platform — https://learnverse.app
            </div>

            <script>
              window.onload = function() {
                window.print();
              };
            <\/script>
          </body>
        </html>
      `;t.document.write(a),t.document.close()}else{const a=r.notes.map((N,R)=>{const ee=typeof N=="object"&&N!==null?N.topic||N.title||`Chapter ${R+1}`:`Study Note #${R+1}`,je=typeof N=="object"&&N!==null&&(N.content||N.body||N.note)||String(N);return`=== ${R+1}. ${ee} ===

${je}

`}).join(`
----------------------------------------

`),g=new Blob([a],{type:"text/plain;charset=utf-8"}),A=URL.createObjectURL(g),$=document.createElement("a");$.href=A,$.download=`${(p||"LearnVerse").replace(/[^a-zA-Z0-9]/g,"_")}_Study_Notes.txt`,$.click(),URL.revokeObjectURL(A)}},xe=async s=>{L(s),await de(s)},ge=async(s,t)=>{t.stopPropagation();try{await I(`/api/history/${s}?email=${encodeURIComponent(h)}`,{method:"DELETE"}),Z(h)}catch{}},fe=async()=>{if(!p||f.length===0){T({success:"",error:"Please upload a syllabus before claiming a completion certificate."});return}re(!0);try{const s=await I("/api/certificates/claim",{method:"POST",body:JSON.stringify({email:h,course_title:p})}),t={course_title:p,certificate_id:s.certificate_id||`LV-CERT-${Date.now().toString(36).toUpperCase()}`,issued_at:s.issued_at||new Date().toISOString().split("T")[0]};oe(h),W(200),K(t),T({success:`🎉 Certificate for "${p}" claimed! Code: ${t.certificate_id} (+200 XP)`,error:""})}catch{T({success:"",error:"Failed to claim completion certificate."})}finally{re(!1)}},be=s=>{const t=window.open("","_blank");if(!t){alert("Please allow popups to print your certificate.");return}const a=`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8"/>
          <title>LearnVerse Certificate — ${s.certificate_id}</title>
          <style>
            @page { size: landscape; margin: 0; }
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; background: #f8fafc; text-align: center; color: #0f172a; }
            .cert-box { border: 10px double #2563eb; padding: 50px 40px; border-radius: 24px; background: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.1); max-width: 900px; margin: 0 auto; }
            h1 { font-size: 32px; color: #1e3a8a; margin: 10px 0 4px; text-transform: uppercase; letter-spacing: 0.05em; }
            .badge-sub { font-size: 14px; font-weight: 800; color: #2563eb; letter-spacing: 0.15em; margin-bottom: 24px; }
            .name { font-size: 38px; font-weight: 800; color: #2563eb; margin: 20px 0; border-bottom: 3px solid #2563eb; display: inline-block; padding: 0 40px 8px; }
            .course { font-size: 26px; font-weight: 700; color: #7c3aed; margin: 15px 0; }
            .footer { display: flex; justify-content: space-between; align-items: center; margin-top: 50px; padding-top: 20px; border-top: 1px solid #cbd5e1; font-size: 13px; color: #64748b; }
            .seal { font-size: 14px; font-weight: 800; color: #059669; border: 2px solid #059669; padding: 8px 16px; border-radius: 999px; }
          </style>
        </head>
        <body>
          <div class="cert-box">
            <div style="font-size: 40px;">🎓</div>
            <h1>LearnVerse AI Learning Studio</h1>
            <div class="badge-sub">OFFICIAL CERTIFICATE OF COMPLETION</div>
            <p style="font-size: 16px; color: #475569;">This is to certify that</p>
            <div class="name">${(i==null?void 0:i.name)||h.split("@")[0]||"Learner"}</div>
            <p style="font-size: 16px; color: #475569;">has successfully completed all syllabus modules and topic verification criteria for</p>
            <div class="course">${s.course_title}</div>
            <div class="footer">
              <div style="text-align: left;">
                <div>Certificate ID: <strong>${s.certificate_id}</strong></div>
                <div>Issued: <strong>${s.issued_at}</strong></div>
              </div>
              <div class="seal">✓ OFFICIAL VERIFIED SEAL</div>
            </div>
          </div>
          <script>window.onload = function() { window.print(); };<\/script>
        </body>
      </html>
    `;t.document.write(a),t.document.close()},ye=i!=null&&i.name?i.name.trim().charAt(0).toUpperCase():"?";return e.jsxs("div",{className:"dashboard-shell-v2",children:[e.jsxs("aside",{className:"dashboard-sidebar",children:[e.jsxs("div",{className:"sidebar-logo",children:[e.jsx("span",{className:"logo-icon",children:"🎓"}),e.jsx("span",{className:"logo-text",children:"LearnVerse"})]}),e.jsxs("nav",{className:"sidebar-menu",children:[e.jsxs("button",{type:"button",className:`sidebar-item ${d==="analyze"?"active":""}`,onClick:()=>u("analyze"),children:[e.jsx("span",{className:"sidebar-icon",children:"📚"}),e.jsx("span",{className:"sidebar-label",children:"Analyze"})]}),e.jsxs("button",{type:"button",className:`sidebar-item ${d==="quiz"?"active":""}`,onClick:()=>u("quiz"),children:[e.jsx("span",{className:"sidebar-icon",children:"✍️"}),e.jsx("span",{className:"sidebar-label",children:"Quiz"})]}),e.jsxs("button",{type:"button",className:`sidebar-item ${d==="chatbot"?"active":""}`,onClick:()=>u("chatbot"),children:[e.jsx("span",{className:"sidebar-icon",children:"💬"}),e.jsx("span",{className:"sidebar-label",children:"Chatbot"})]}),e.jsxs("button",{type:"button",className:`sidebar-item ${d==="progress"?"active":""}`,onClick:()=>u("progress"),children:[e.jsx("span",{className:"sidebar-icon",children:"📈"}),e.jsx("span",{className:"sidebar-label",children:"Progress"})]})]}),e.jsxs("div",{className:"sidebar-plan-card card",children:[e.jsx("span",{className:"star-icon",children:"★"}),e.jsxs("strong",{children:[(i==null?void 0:i.tier)||"Basic"," Plan"]}),e.jsxs("p",{className:"plan-sub",children:["XP: ",(i==null?void 0:i.xp)??0]}),(i==null?void 0:i.tier)==="Basic"&&e.jsx("a",{href:"/premium.html",className:"upgrade-btn-link",children:"Upgrade Plan"})]}),e.jsxs("div",{className:"sidebar-profile-sphere",onClick:()=>window.location.href="/profile.html",children:[e.jsx("div",{className:"sphere-avatar",children:ye}),e.jsxs("div",{className:"sphere-info",children:[e.jsx("span",{className:"profile-name",children:(i==null?void 0:i.name)||"Loading..."}),e.jsx("span",{className:"profile-role",children:(i==null?void 0:i.role)||"Student"})]})]})]}),e.jsxs("div",{className:"dashboard-content-area",children:[e.jsxs("header",{className:"dashboard-content-header card",children:[e.jsxs("div",{className:"header-breadcrumbs",children:[e.jsx("span",{className:"breadcrumb-root",children:"Dashboard"}),e.jsx("span",{className:"breadcrumb-divider",children:"/"}),e.jsx("span",{className:"breadcrumb-active",children:d})]}),e.jsxs("div",{className:"header-nav-actions",children:[e.jsx("a",{href:"/index.html",className:"button-link secondary sm-btn",children:"Landing Home"}),e.jsx(ve,{})]})]}),V.success&&e.jsx("div",{className:"status-success feedback-alert animated-card",children:V.success}),V.error&&e.jsx("div",{className:"status-error feedback-alert animated-card",children:V.error}),e.jsxs("main",{className:"dashboard-main-view",children:[d==="analyze"&&e.jsxs("div",{className:"tab-layout-grid stack",children:[e.jsxs("div",{className:"dashboard-top-layout",children:[e.jsxs("section",{className:"single-input-box card stack animated-card",children:[e.jsxs("div",{className:"syllabus-tabs-header",children:[e.jsx("h4",{children:"📚 Syllabus Upload"}),e.jsxs("div",{className:"tab-selection",children:[e.jsx("button",{type:"button",className:S==="paste"?"active":"",onClick:()=>D("paste"),children:"Paste Text"}),e.jsx("button",{type:"button",className:S==="file"?"active":"",onClick:()=>D("file"),children:"Upload File"})]})]}),e.jsxs("form",{onSubmit:he,className:"stack",children:[e.jsxs("div",{className:"form-group",children:[e.jsx("label",{htmlFor:"syllabus-title",children:"Syllabus Title"}),e.jsx("input",{id:"syllabus-title",value:p,onChange:s=>x(s.target.value),placeholder:"E.g., Chemistry 101, React Core",required:!0})]}),S==="paste"?e.jsxs("div",{className:"form-group",children:[e.jsx("label",{htmlFor:"syllabus-paste",children:"Syllabus Topics (One per line)"}),e.jsx("textarea",{id:"syllabus-paste",rows:"4",value:l,onChange:s=>j(s.target.value),placeholder:`Introduction
State Hooks
API fetch actions`})]}):e.jsxs("div",{className:"form-group",children:[e.jsx("label",{htmlFor:"syllabus-file",children:"Upload Document (.txt, .pdf, .docx)"}),e.jsx("input",{id:"syllabus-file",type:"file",accept:".txt,.pdf,.docx,.doc",onChange:s=>O(s.target.files[0])})]}),e.jsx("button",{type:"submit",className:"button-link",children:"Parse Syllabus Topics"})]})]}),e.jsxs("section",{className:"single-input-box card stack animated-card",children:[e.jsx("h4",{children:"📂 YouTube Video Analyzer"}),e.jsx("p",{className:"helper-text",children:"Enter lecture link to measure matches against topics."}),e.jsxs("div",{className:"form-group",children:[e.jsx("label",{htmlFor:"video-url",children:"YouTube Link"}),e.jsx("input",{id:"video-url",value:_,onChange:s=>L(s.target.value),placeholder:"https://www.youtube.com/watch?v=..."})]}),e.jsx("button",{type:"button",className:"button-link",disabled:q||f.length===0,onClick:()=>de(),children:q?"Analyzing Lecture...":f.length===0?"Upload Syllabus First":"Analyze Lecture"}),e.jsx("div",{className:"section-divider"}),e.jsxs("div",{className:"history-list-section",children:[e.jsx("h5",{children:"📂 Analysis History"}),E.length===0?e.jsx("p",{className:"helper-text",children:"No previous lecture analyses found."}):e.jsx("div",{className:"history-scroll-panel",children:E.map(s=>e.jsxs("div",{className:`history-item-row ${_===s.video_url?"active":""}`,onClick:()=>xe(s.video_url),children:[e.jsxs("span",{className:"history-title",children:["📺 ",s.title]}),e.jsxs("div",{className:"history-meta",children:[e.jsxs("span",{className:"badge",children:[s.coverage_percentage,"% Matches"]}),e.jsx("button",{type:"button",className:"history-delete-btn",onClick:t=>ge(s.id,t),children:"🗑️"})]})]},s.id))})]})]})]}),r.matched.length>0&&e.jsxs("section",{className:"analysis-results-box card animated-card",children:[e.jsxs("div",{className:"results-header-grid",children:[e.jsxs("div",{children:[e.jsx("h3",{children:"Results Overview"}),e.jsxs("p",{className:"helper-text",children:["Lecture Analysis: ",e.jsx("strong",{children:r.title})]})]}),e.jsxs("div",{className:"circular-progress-badge",children:[e.jsxs("strong",{className:"coverage-percent",children:[r.coverage,"%"]}),e.jsx("span",{className:"coverage-label",children:"Coverage"})]})]}),e.jsxs("div",{className:"analysis-info-row grid-2",children:[e.jsxs("div",{className:"stat-card card",children:[e.jsx("strong",{children:"Difficulty level"}),e.jsxs("span",{children:["📊 ",r.difficulty]})]}),e.jsxs("div",{className:"stat-card card",children:[e.jsx("strong",{children:"Estimated learning duration"}),e.jsxs("span",{children:["⏱️ ",r.estimatedTime]})]})]}),e.jsxs("div",{className:"grid-2",children:[e.jsxs("div",{className:"topics-matched-column card",children:[e.jsx("h4",{className:"success-text",children:"✓ Matched Concepts"}),e.jsx("ul",{className:"clean-list",children:r.matched.map((s,t)=>e.jsxs("li",{children:["🟢 ",s]},t))})]}),e.jsxs("div",{className:"topics-missing-column card",children:[e.jsx("h4",{className:"warning-text",children:"⚠ Missing Concepts"}),e.jsx("ul",{className:"clean-list",children:r.missing.length===0?e.jsx("li",{children:"No missing topics! Full coverage complete."}):r.missing.map((s,t)=>e.jsxs("li",{children:["🔴 ",s]},t))})]})]}),e.jsxs("div",{className:"next-recom-box card",children:[e.jsx("h4",{children:"🎬 Recommended Next Steps"}),e.jsx("p",{className:"helper-text",children:"To cover missing or revision syllabus topics, AI recommends these targeted YouTube video tutorials:"}),e.jsx("ul",{className:"recommended-links-list",children:r.recommendations&&r.recommendations.length>0?r.recommendations.map((s,t)=>{let a="",g="";if(typeof s=="object"&&s!==null)a=s.title||s.topic||s.text||`Targeted Video Tutorial #${t+1}`,g=s.url||`https://www.youtube.com/results?search_query=${encodeURIComponent(a+" tutorial")}`;else if(typeof s=="string"){a=s;const A=s.match(/["']([^"']+)["']/),$=A?A[1]:s.replace(/^🔗\s*/,"");g=`https://www.youtube.com/results?search_query=${encodeURIComponent($+" tutorial")}`}return e.jsx("li",{className:"recommend-li-item",children:e.jsxs("a",{href:g,target:"_blank",rel:"noopener noreferrer",className:"youtube-recommend-link",title:`Open YouTube video tutorial for ${a}`,children:[e.jsxs("div",{className:"rec-link-content",children:[e.jsx("span",{className:"rec-bullet",children:"▶"}),e.jsx("strong",{className:"rec-title",children:a})]}),e.jsx("span",{className:"youtube-badge",children:"Watch on YouTube ↗"})]})},t)}):e.jsx("li",{className:"recommend-li-item",children:e.jsx("span",{children:"All syllabus topics matched! Take an interactive revision quiz to test retention."})})})]}),e.jsxs("div",{className:"study-guides-grid grid-2",children:[e.jsxs("div",{className:"study-notes-card card stack",children:[e.jsxs("div",{className:"study-notes-header",children:[e.jsx("h4",{children:"📚 Study Notes"}),r.notes&&r.notes.length>0&&e.jsx("button",{type:"button",className:"button-link secondary sm-btn download-notes-pdf-btn",onClick:ue,title:"Download Study Notes formatted as PDF",children:"📄 Download PDF"})]}),e.jsx("div",{className:"study-notes-scroll",children:r.notes&&r.notes.length>0?r.notes.map((s,t)=>{const a=typeof s=="object"&&s!==null?s.topic||s.title||`Chapter ${t+1}`:`Study Note #${t+1}`,g=typeof s=="object"&&s!==null?s.content||s.body||s.note||JSON.stringify(s):s;return e.jsxs("div",{className:"note-segment card",children:[e.jsx("h5",{children:a}),e.jsx("pre",{className:"notes-pre-text",children:g})]},t)}):e.jsx("p",{className:"helper-text",children:"No notes available yet. Upload a syllabus and click Analyze Lecture to generate AI study notes."})})]}),e.jsxs("div",{className:"flashcards-card card stack",children:[e.jsx("h4",{children:"⚡ Flashcards"}),e.jsx("div",{className:"flashcards-scroll",children:r.flashcards&&r.flashcards.length>0?r.flashcards.map((s,t)=>{const a=typeof s=="object"&&s!==null?s.question||s.front||s.q||`Question ${t+1}`:`Flashcard #${t+1}`,g=typeof s=="object"&&s!==null?s.answer||s.back||s.a||"":s;return e.jsxs("div",{className:"flashcard-item card",children:[e.jsxs("span",{className:"card-q",children:[e.jsx("strong",{children:"Q:"})," ",a]}),e.jsxs("span",{className:"card-a",children:[e.jsx("strong",{children:"A:"})," ",g]})]},s.id||t)}):e.jsx("p",{className:"helper-text",children:"No flashcards available yet. Upload a syllabus and click Analyze Lecture to generate flashcards."})})]})]})]})]}),d==="quiz"&&e.jsx(Se,{onAddXP:W,analysisData:{topics:f,matched:r.matched,missing:r.missing,summaries:r.summaries,notes:r.notes,flashcards:r.flashcards,difficulty:r.difficulty,videoUrl:_},authEmail:h,onReplayVideo:()=>{u("analyze")}}),d==="chatbot"&&e.jsx(Te,{analysisData:{topics:f,matched:r.matched,missing:r.missing,summaries:r.summaries,notes:r.notes,flashcards:r.flashcards,difficulty:r.difficulty,videoUrl:_},quizResult:null,authEmail:h,onReplayVideo:()=>{u("analyze")}}),d==="progress"&&e.jsxs("div",{className:"progress-tab-shell stack",children:[e.jsxs("div",{className:"dashboard-top-layout",children:[e.jsxs("section",{className:"card stack animated-card",children:[e.jsx("h4",{children:"📈 Study Progress & Gamification"}),e.jsxs("div",{className:"gamification-details grid-2",children:[e.jsxs("div",{className:"metric-box card text-center",children:[e.jsx("span",{className:"metric-label",children:"Learning Streak"}),e.jsxs("strong",{className:"metric-val",children:["🔥 ",le.streak," Days"]})]}),e.jsxs("div",{className:"metric-box card text-center",children:[e.jsx("span",{className:"metric-label",children:"Total Earned XP"}),e.jsxs("strong",{className:"metric-val",children:["⭐ ",(i==null?void 0:i.xp)??0," XP"]})]})]}),e.jsxs("div",{className:"achievements-section",children:[e.jsx("h5",{children:"🎖️ Unlocked Achievements"}),e.jsx("div",{className:"badges-flex-list",children:(i!=null&&i.badges&&i.badges.length>0?i.badges:le.badges).map(s=>e.jsxs("div",{className:"achievement-badge card",title:"Earned achievement badge",children:[e.jsx("span",{className:"badge-medal",children:"🏅"}),e.jsx("span",{className:"badge-name-text",children:s})]},s))})]})]}),e.jsxs("section",{className:"card stack animated-card",children:[e.jsx("h4",{children:"📜 Course Completion Certificates"}),e.jsx("p",{className:"helper-text",children:"Claim validation certificates once you match syllabus criteria."}),e.jsxs("div",{className:"certificate-actions text-center card",children:[e.jsxs("strong",{children:["Current Syllabus: ",p]}),e.jsx("button",{type:"button",className:"button-link claim-cert-btn",disabled:ce||f.length===0,onClick:fe,children:ce?"Claiming Certificate...":"Claim Digital Certificate"})]}),e.jsxs("div",{className:"certificates-claimed-list",children:[e.jsx("h5",{children:"Claimed Certificates"}),ne.length===0?e.jsx("p",{className:"helper-text text-center",children:"No certificates claimed yet. Study syllabus topics to claim completion validation."}):e.jsx("div",{className:"cert-list-scroll",children:ne.map((s,t)=>e.jsxs("div",{className:"claimed-cert-item card",children:[e.jsx("span",{className:"cert-ribbon",children:"📜"}),e.jsxs("div",{className:"cert-meta",children:[e.jsx("strong",{children:s.course_title}),e.jsxs("small",{children:["ID: ",s.certificate_id," • Issued: ",s.issued_at]})]}),e.jsx("button",{type:"button",className:"button-link secondary sm-btn",onClick:()=>K(s),children:"View Digital Cert 📜"})]},t))})]})]})]}),e.jsxs("div",{className:"visualization-section grid-2",children:[e.jsx(Ce,{topics:f,email:h}),e.jsx(ke,{missingTopics:r.missing,email:h})]})]})]})]}),P&&e.jsx("div",{className:"certificate-modal-overlay animated-card",children:e.jsxs("div",{className:"certificate-modal-card card stack text-center",children:[e.jsx("button",{type:"button",className:"close-cert-modal-btn",onClick:()=>K(null),children:"✕"}),e.jsxs("div",{className:"cert-frame-display",children:[e.jsx("span",{className:"cert-top-crest",children:"🎓"}),e.jsx("p",{className:"cert-eyebrow",children:"OFFICIAL CERTIFICATE OF COMPLETION"}),e.jsx("h2",{className:"cert-title",children:"LearnVerse AI Learning Studio"}),e.jsx("p",{className:"cert-recipient-label",children:"This certificate is proudly awarded to"}),e.jsx("h1",{className:"cert-recipient-name",children:(i==null?void 0:i.name)||h.split("@")[0]||"Learner"}),e.jsx("p",{className:"cert-reason",children:"for successfully mastering all syllabus topics and completing validation requirements for"}),e.jsx("h3",{className:"cert-course-title",children:P.course_title}),e.jsxs("div",{className:"cert-details-footer grid-2",children:[e.jsxs("div",{className:"text-left",children:[e.jsx("small",{children:"Certificate ID"}),e.jsx("strong",{children:P.certificate_id})]}),e.jsxs("div",{className:"text-right",children:[e.jsx("small",{children:"Issued Date"}),e.jsx("strong",{children:P.issued_at})]})]})]}),e.jsxs("div",{className:"cert-modal-actions-row",children:[e.jsx("button",{type:"button",className:"button-link",onClick:()=>be(P),children:"📄 Print / Save PDF Certificate"}),e.jsx("button",{type:"button",className:"button-link secondary",onClick:()=>{navigator.clipboard.writeText(`https://learnverse.app/verify?id=${P.certificate_id}`),alert("Certificate verification link copied!")},children:"🔗 Copy Verification Link"})]})]})})]})}Ne.createRoot(document.getElementById("root")).render(e.jsx(we.StrictMode,{children:e.jsx($e,{})}));

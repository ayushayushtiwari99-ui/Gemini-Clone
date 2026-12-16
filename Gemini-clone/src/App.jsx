import { useEffect, useState } from 'react'
import './App.css'
import Answer from './components/answers.jsx'
import { name } from './constents/constents.js'

function App() {

  const [question,setquestion] = useState("")

  const [qalist,setqalist] = useState( () => {
    try {
      const saved = localStorage.getItem(name)
      if(saved){
          return JSON.parse(saved)
      }else{
          return [];
      }
    } catch (error) {
      return [];
    }
  })

  const [loading,setloading] = useState(false)
  const [id,setid] = useState(null)

  useEffect( () => {
    try {
      const save = JSON.stringify(qalist)
      localStorage.setItem(name,save)
    } catch (error) {
      console.log("storage full");
    }
  },[qalist])

  const askquestion = async() => {
  
    const current = question

    if(!current.trim() || loading) return;
    setquestion("");

    try {
      setloading(true)
      const response = await fetch("http://localhost:5000/api/ask",{
        method: "POST",
        body: JSON.stringify({
          question: current,
          previousqid: id,
        }),
        headers: { "Content-Type": "application/json" }
      })
  
      const data = await response.json();

      if(!response.ok){
        console.log("server error",data.error)
        return;
      }
      let answer = (data.answer || "")
      setid(data.interactionId || null)
      setqalist( (pre) => [...pre,{q: current, a: answer}])
  
    }

    catch (error) {
      console.log("something went wrong",error)
    }

    finally{
      setloading(false)
    }

  }
  
  const deleteq = (didx) => {
      const newlist = qalist.filter( (item,index) => {
        if(index !== didx){
          return true;
        }else{
          return false;
        }
      })
      setqalist(newlist)
  }
  
  const clear = () => {
    setid(null)
    setqalist([])
    localStorage.removeItem(name)
  }

 return  (
  <div className="flex h-screen w-screen overflow-hidden bg-[#131314] text-[#e3e3e3] text-[13px] leading-snug">
  <aside className="flex h-full w-75 shrink-0 flex-col bg-[#1b1c1d] px-2.5 py-3">
    <div className="mb-3 flex items-center gap-2 px-2 py-1">
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id="geminiCloneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4285f4" />
            <stop offset="50%" stopColor="#9b72cb" />
            <stop offset="100%" stopColor="#d96570" />
          </linearGradient>
        </defs>
        <path
          d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
          fill="url(#geminiCloneGrad)"
        />
      </svg>
      <span className="text-[17px] font-medium tracking-tight text-[#e3e3e3]">
        gemini-clone
      </span>
    </div>

    <button
      onClick={clear}
      className="mb-4 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#e3e3e3] transition hover:bg-[#282a2c]"
    >
      <svg
        className="h-4 w-4 shrink-0 text-[#c4c7c5]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
      <span>New chat</span>
    </button>

    <div className="flex-1 space-y-0.5 overflow-y-auto pr-0.5">
      {qalist.map((item, index) => (
        <div
          key={index}
          className="group flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] text-[#c4c7c5] transition hover:bg-[#282a2c] hover:text-[#e3e3e3]"
        >
          <span className="truncate">{item.q}</span>
          <button
            onClick={() => deleteq(index)}
            title="Delete"
            className="shrink-0 rounded p-0.5 text-[#8e918f] transition hover:bg-[#37393b] hover:text-[#f28b82]"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  </aside>

  <main
    className={`relative flex h-full flex-1 flex-col overflow-hidden ${
      qalist.length === 0 && !loading ? "items-center justify-center px-4" : ""
    }`}
  >
    {qalist.length === 0 && !loading ? (
      <div className="relative flex w-full max-w-2xl flex-col items-center">
        <div className="pointer-events-none absolute -inset-x-10 -inset-y-16 rounded-full bg-gradient-to-r from-[#4285f4]/20 via-[#9b72cb]/20 to-[#d96570]/20 blur-3xl" />

        <div className="relative mb-6 text-center">
          <h1 className="bg-gradient-to-r from-[#4285f4] via-[#9b72cb] to-[#d96570] bg-clip-text text-[26px] font-medium tracking-tight text-transparent">
            Welcome To Gemini-Clone
          </h1>
          <p className="mt-1 text-[13px] text-[#8e918f]">
            How can I help you today?
          </p>
        </div>

        <div className="relative flex w-full items-center gap-2 rounded-full bg-[#1e1f20] px-5 py-4 ring-1 ring-[#3c4043] shadow-[0_0_32px_rgba(66,133,244,0.16)] focus-within:ring-[#a8c7fa]">
          <input
            type="text"
            value={question}
            onChange={(event) => setquestion(event.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askquestion()}
            placeholder="Ask gemini-clone"
            className="flex-1 bg-transparent text-[15px] text-[#e3e3e3] placeholder-[#8e918f] outline-none"
          />
          <button
            onClick={() => askquestion()}
            disabled={loading || !question.trim()}
            className="rounded-full bg-[#a8c7fa] px-3.5 py-1 text-[12px] font-medium text-[#062e6f] transition hover:bg-[#c2e7ff] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Ask
          </button>
        </div>
      </div>
    ) : (
      <>
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
            {qalist.map((item, index) => (
              <div key={index} className="flex flex-col gap-3">
                <div className="ml-auto max-w-[75%] rounded-2xl bg-[#282a2c] px-5 py-4 text-[13px] leading-relaxed text-[#e3e3e3]">
                  {item.q}
                </div>

                <div className="flex items-start gap-3 text-[15px] leading-6 text-[#e3e3e3]">
                  <svg className="mt-1 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
                      fill="url(#geminiCloneGrad)"
                    />
                  </svg>
                  <div className="min-w-0 flex-1 space-y-2">
                    <Answer ans={item.a} />
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3 text-[12.5px] text-[#c4c7c5]">
                <svg className="h-4 w-4 shrink-0 animate-pulse" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
                    fill="url(#geminiCloneGrad)"
                  />
                </svg>
                <span className="animate-pulse">Thinking...</span>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 pb-4 pt-2">
          <div className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-full bg-[#1e1f20] px-4 py-2 ring-1 ring-[#3c4043] focus-within:ring-[#a8c7fa]">
            <input
              type="text"
              value={question}
              onChange={(event) => setquestion(event.target.value)}
              onKeyDown={(e) => e.key === "Enter" && askquestion()}
              placeholder="Ask gemini-clone"
              className="flex-1 bg-transparent text-[15px] text-[#e3e3e3] placeholder-[#8e918f] outline-none"
            />
            <button
              onClick={() => askquestion()}
              disabled={loading || !question.trim()}
              className="rounded-full bg-[#a8c7fa] px-3.5 py-1 text-[12px] font-medium text-[#062e6f] transition hover:bg-[#c2e7ff] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "..." : "Ask"}
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-[#8e918f]">
            gemini-clone can make mistakes.
          </p>
        </div>
      </>
    )}
  </main>
</div>

 )
}

export default App

import React, { useState, useRef, useEffect } from 'react'
import { MessageSquare, X, Send, Sparkles } from 'lucide-react'
import { API_BASE } from '../config/api'

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { text: "Greetings. I am your Dr. Glance Clinical AI Assistant. How can I assist with your ocular or oral biometrics today?", sender: 'bot' }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const handleSend = async () => {
    if (!input.trim()) return
    
    const userMsg = input
    setMessages(prev => [...prev, { text: userMsg, sender: 'user' }])
    setInput('')
    setIsTyping(true)
    
    try {
      const response = await fetch(`${API_BASE}/api/chat/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      })
      const data = await response.json()
      
      setMessages(prev => [...prev, { text: data.reply, sender: 'bot' }])
    } catch (e) {
      console.error(e)
      setMessages(prev => [...prev, { 
        text: "Clinical telemetry link interrupted. Please try again shortly.", 
        sender: 'bot' 
      }])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <>
      {/* Floating Warm Clinical Assistant Button */}
      <div 
        style={{
          position: 'fixed',
          bottom: '2.25rem',
          right: '2.25rem',
          background: 'linear-gradient(145deg, #f28a35 0%, #e97a26 100%)',
          border: '2px solid #ffffff',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 12px 30px rgba(233, 122, 38, 0.36)',
          zIndex: 1000,
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.08)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)'
        }}
        aria-label="Open clinical health assistant"
      >
        {isOpen ? (
          <X color="#ffffff" size={22} />
        ) : (
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles color="#ffffff" size={22} />
            <span style={{
              position: 'absolute', top: -3, right: -3,
              width: 8, height: 8, borderRadius: '50%',
              background: '#22c55e', border: '1.5px solid #ffffff'
            }} />
          </div>
        )}
      </div>

      {isOpen && (
        <div 
          className="animate-fade-in"
          style={{
            position: 'fixed',
            bottom: '6.5rem',
            right: '2.25rem',
            width: '380px',
            maxWidth: 'calc(100vw - 2.5rem)',
            background: '#ffffff',
            border: '1px solid #f0e2d2',
            borderRadius: '26px',
            boxShadow: '0 24px 64px rgba(145, 92, 48, 0.2)',
            zIndex: 1001,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #fff6ec 0%, #ffedd5 100%)',
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #f0e2d2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div>
              <div style={{
                fontSize: '0.68rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#e97a26',
                fontWeight: 700,
                display: 'flex', alignItems: 'center', gap: '0.35rem'
              }}>
                <Sparkles size={11} /> CLINICAL ADVISOR
              </div>
              <h3 style={{
                fontFamily: "var(--font-serif, 'Newsreader', serif)",
                fontSize: '1.25rem',
                color: '#1c1917',
                fontWeight: 700,
                marginTop: '0.15rem'
              }}>
                Dr. Glance Neural Assistant
              </h3>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={{
                background: '#ffffff',
                border: '1px solid #f0e2d2',
                borderRadius: '50%',
                width: 28, height: 28,
                color: '#78716c',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
              aria-label="Close chat"
            >
              <X size={15} />
            </button>
          </div>
          
          {/* Messages */}
          <div className="chat-container">
            <div className="chat-messages" style={{ height: '320px', padding: '1.25rem', background: '#ffffff' }}>
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`message ${msg.sender}`}
                  style={{
                    maxWidth: '82%',
                    padding: '0.75rem 1rem',
                    borderRadius: '18px',
                    fontSize: '0.86rem',
                    lineHeight: '1.5',
                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    background: msg.sender === 'user' ? 'linear-gradient(135deg, #f28a35 0%, #e97a26 100%)' : '#fdf8f3',
                    color: msg.sender === 'user' ? '#ffffff' : '#1c1917',
                    fontWeight: msg.sender === 'user' ? 600 : 400,
                    border: msg.sender === 'user' ? 'none' : '1px solid #f0e4d7',
                    boxShadow: msg.sender === 'user' ? '0 4px 14px rgba(233, 122, 38, 0.25)' : 'none',
                  }}
                >
                  {msg.text}
                </div>
              ))}
              {isTyping && (
                <div style={{
                  alignSelf: 'flex-start',
                  padding: '0.65rem 1rem',
                  borderRadius: '16px',
                  background: '#fdf8f3',
                  border: '1px solid #f0e4d7',
                  fontSize: '0.78rem',
                  color: '#78716c',
                  display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}>
                  <span className="animate-spin">✦</span> Analyzing biometrics...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            {/* Input Row */}
            <div style={{
              padding: '0.85rem 1.15rem',
              borderTop: '1px solid #f0e2d2',
              background: '#fdf8f3'
            }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input 
                  type="text" 
                  placeholder="Inquire regarding symptoms or telemetry..." 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  style={{
                    flex: 1,
                    background: '#ffffff',
                    border: '1px solid #ede0d2',
                    borderRadius: '9999px',
                    color: '#1c1917',
                    padding: '0.65rem 1.1rem',
                    fontSize: '0.85rem'
                  }}
                />
                <button 
                  className="oura-btn"
                  style={{
                    padding: '0.65rem 1rem',
                    borderRadius: '9999px',
                    flexShrink: 0,
                  }}
                  onClick={handleSend}
                  aria-label="Send message"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

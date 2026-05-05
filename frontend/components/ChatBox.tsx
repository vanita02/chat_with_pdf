"use client"

import { useState, useRef, useEffect } from "react"
import { Send, User, Bot, Loader2, Maximize2, Minimize2, Download, Trash2, AlertTriangle } from "lucide-react"

interface ChatBoxProps {
    isExpanded?: boolean;
    onExpandToggle?: () => void;
    /** Whether a PDF has been uploaded and is ready */
    hasPdf?: boolean;
    onClearChat?: () => void;
}

export default function ChatBox({ isExpanded = false, onExpandToggle, hasPdf = false, onClearChat }: ChatBoxProps) {
    const [question, setQuestion] = useState("")
    const [messages, setMessages] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [showConfirmDialog, setShowConfirmDialog] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const sendQuestion = async () => {
        if (!question.trim() || isLoading) return;

        // Guard: no PDF uploaded yet
        if (!hasPdf) {
            setMessages(prev => [
                ...prev,
                { role: "user", text: question },
                { role: "warning", text: "Please upload a PDF first before asking questions." },
            ]);
            setQuestion("");
            return;
        }

        const currentQ = question;
        setQuestion("");
        setIsLoading(true);

        // Auto-expand chat on first message if not already expanded
        if (!isExpanded && onExpandToggle && messages.length === 0) {
            onExpandToggle();
        }

        // Add user message immediately
        const newMessages = [...messages, { role: "user", text: currentQ }];
        setMessages(newMessages);

        try {
            const res = await fetch("http://127.0.0.1:8000/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ question: currentQ })
            })

            const data = await res.json()

            setMessages([
                ...newMessages,
                { role: "ai", text: data.answer }
            ])
        } catch (error) {
            console.error(error);
            setMessages([
                ...newMessages,
                { role: "ai", text: "Error: Could not connect to the server." }
            ]);
        } finally {
            setIsLoading(false);
        }
    }

    const exportToPDF = async () => {
        if (messages.length === 0) return;
        
        const jsPDF = (await import('jspdf')).default;
        const html2canvas = (await import('html2canvas')).default;
        
        const pdf = new jsPDF();
        const pageHeight = pdf.internal.pageSize.height;
        let yPosition = 20;
        
        // Title
        pdf.setFontSize(16);
        pdf.text('Chat Conversation', 20, yPosition);
        yPosition += 15;
        
        // Date
        pdf.setFontSize(10);
        pdf.text(`Generated: ${new Date().toLocaleString()}`, 20, yPosition);
        yPosition += 15;
        
        // Messages
        pdf.setFontSize(12);
        for (const message of messages) {
            if (message.role === 'warning') continue;
            
            const role = message.role === 'user' ? 'You' : 'AI Assistant';
            const text = message.text;
            
            // Check if we need a new page
            if (yPosition + 20 > pageHeight) {
                pdf.addPage();
                yPosition = 20;
            }
            
            // Role
            pdf.setFont("helvetica", "bold");
            pdf.text(`${role}:`, 20, yPosition);
            yPosition += 8;
            
            // Message text (word wrap)
            pdf.setFont("helvetica", "normal");
            const lines = pdf.splitTextToSize(text, 170);
            for (const line of lines) {
                if (yPosition + 7 > pageHeight) {
                    pdf.addPage();
                    yPosition = 20;
                }
                pdf.text(line, 20, yPosition);
                yPosition += 7;
            }
            yPosition += 5;
        }
        
        // Save the PDF
        pdf.save('chat-conversation.pdf');
    };
    
    const handleClearChat = async () => {
        // Show confirmation dialog first
        setShowConfirmDialog(true);
    };
    
    const confirmClearChat = async () => {
        // Clear messages
        setMessages([]);
        
        // Clear ChromaDB
        try {
            await fetch("http://127.0.0.1:8000/clear-db", {
                method: "DELETE"
            });
        } catch (error) {
            console.error("Failed to clear database:", error);
        }
        
        // Call parent clear function if provided
        if (onClearChat) {
            onClearChat();
        }
        
        // Refresh page
        window.location.reload();
        
        // Close dialog
        setShowConfirmDialog(false);
    };
    
    const cancelClearChat = () => {
        setShowConfirmDialog(false);
    };
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendQuestion();
        }
    }

    return (
        <>
            <div className="flex-1 w-full bg-white dark:bg-gray-900 rounded-xl shadow-md border border-gray-100 dark:border-gray-800 flex flex-col min-h-0 overflow-hidden transition-all duration-300">
                {/* Header */}
                <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center">
                            <Bot className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        </div>
                        <div>
                            <h2 className="text-md font-semibold text-gray-800 dark:text-gray-100">AI Assistant</h2>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Ask questions about your document</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {messages.length > 0 && (
                            <button
                                onClick={exportToPDF}
                                className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 transition-colors"
                                title="Export conversation to PDF"
                            >
                                <Download className="w-4 h-4" />
                            </button>
                        )}
                        <button
                            onClick={handleClearChat}
                            className="p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                            title="Clean & Reset"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        {onExpandToggle && (
                            <button 
                                onClick={onExpandToggle}
                                className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-500 transition-colors"
                                title={isExpanded ? "Collapse chat" : "Expand chat"}
                            >
                                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                            </button>
                        )}
                    </div>
                </div>

                {/* Chat History */}
                <div className="flex-1 overflow-y-auto p-5 pb-2 bg-gray-50/30 dark:bg-[#13151a]">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center px-4 opacity-70">
                            <Bot className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-4" />
                            <h3 className="text-gray-600 dark:text-gray-300 font-medium mb-1">No messages yet</h3>
                            <p className="text-sm text-gray-400 dark:text-gray-500 max-w-[250px]">
                                Upload a document and start asking questions to get insights.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {messages.map((m, i) => (
                                <div key={i} className={`flex ${
                                    m.role === "user" ? "justify-end" :
                                    m.role === "warning" ? "justify-center" :
                                    "justify-start"
                                }`}>

                                    {/* Warning pill */}
                                    {m.role === "warning" ? (
                                        <div className="flex items-center gap-2 px-4 py-2 rounded-full
                                                        bg-amber-50 dark:bg-amber-900/20
                                                        border border-amber-200 dark:border-amber-700/50
                                                        text-amber-700 dark:text-amber-400 text-xs font-medium">
                                            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                            </svg>
                                            {m.text}
                                        </div>
                                    ) : (
                                    <div className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                                        
                                        <div className={`mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center 
                                            ${m.role === "user" 
                                                ? "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300" 
                                                : "bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400"}`}>
                                            {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                                        </div>
                                        
                                        <div className={`p-4 rounded-2xl text-sm leading-relaxed
                                            ${m.role === "user" 
                                                ? "bg-teal-600 text-white rounded-tr-sm" 
                                                : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 shadow-sm rounded-tl-sm"}`}>
                                            {m.text}
                                        </div>
                                        
                                    </div>
                                    )}
                                </div>
                            ))}
                            
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="flex gap-3 max-w-[85%]">
                                        <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center text-teal-600 dark:text-teal-400">
                                            <Bot className="w-4 h-4" />
                                        </div>
                                        <div className="p-4 rounded-2xl rounded-tl-sm bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-2">
                                            <Loader2 className="w-4 h-4 text-teal-600 dark:text-teal-400 animate-spin" />
                                            <span className="text-sm text-gray-500 dark:text-gray-400">Thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
                    <div className="relative flex items-center">
                        <textarea
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={hasPdf ? "Type your question..." : "Upload a PDF to start chatting..."}
                            className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 text-sm rounded-full py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 resize-none overflow-hidden transition-all"
                            rows={1}
                            style={{ minHeight: '44px', maxHeight: '120px' }}
                        />
                        <button
                            onClick={sendQuestion}
                            disabled={!question.trim() || isLoading}
                            className={`absolute right-2 p-2 rounded-full flex items-center justify-center transition-all
                                ${!question.trim() || isLoading 
                                    ? 'text-gray-400 dark:text-gray-600' 
                                    : 'text-white bg-teal-600 hover:bg-teal-700 shadow-sm'}`}
                        >
                            <Send className="w-4 h-4 ml-0.5" />
                        </button>
                    </div>
                    <div className="text-center mt-2">
                        <span className="text-[10px] text-gray-400 dark:text-gray-500">
                            AI can make mistakes. Verify important information.
                        </span>
                    </div>
                </div>
            </div>
            
            {/* Confirmation Dialog */}
            {showConfirmDialog && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 max-w-md w-full mx-4">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Confirm Clean & Reset</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">This action cannot be undone</p>
                            </div>
                        </div>
                        
                        <div className="mb-6">
                            <p className="text-gray-700 dark:text-gray-300 text-sm">
                                Are you sure you want to delete the current PDF collection and clear all chat history? This will:
                            </p>
                            <ul className="mt-3 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    Delete the current ChromaDB collection
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    Clear all chat messages
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    Refresh the page
                                </li>
                            </ul>
                        </div>
                        
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={cancelClearChat}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmClearChat}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                            >
                                Delete & Reset
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
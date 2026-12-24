"use client"

import { useEffect, useState } from "react"

const quotes = [
  { text: "The future is already here — it's just not very evenly distributed.", author: "William Gibson" },
  { text: "Move fast and break things. The idea is that if you never break anything, you're probably not moving fast enough.", author: "Mark Zuckerberg" },
  { text: "Make something people want.", author: "Paul Graham" },
  { text: "Stay hungry. Stay foolish.", author: "Whole Earth Epilog (1974)" },
  { text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
  { text: "Talk is cheap. Show me the code.", author: "Attributed to Linus Torvalds" },

  { text: "Simplicity boils down to two steps: Identify the essential. Eliminate the rest.", author: "Leo Babauta, The Power of Less" },
  { text: "Ideas are easy. Implementation is hard.", author: "Guy Kawasaki" },

  { text: "Your most unhappy customers are your greatest source of learning.", author: "Bill Gates" },
  { text: "Any sufficiently advanced technology is indistinguishable from magic.", author: "Arthur C. Clarke" },
  { text: "The people who are crazy enough to think they can change the world are the ones who do.", author: "Think Different (Apple ad)" },
  { text: "It always seems impossible until it's done.", author: "Unattributed proverb" },

  { text: "For the great doesn’t happen through impulse alone, and is a succession of little things that are brought together.", author: "Vincent van Gogh" },

  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Done is better than perfect.", author: "Unattributed (Facebook poster)" },
]
const storageKey = "portfolio:session-quote"

export function SessionQuote() {
  const [quote, setQuote] = useState(quotes[0])

  useEffect(() => {
    try {
      const storedValue = window.sessionStorage.getItem(storageKey)
      const storedIndex = storedValue === null ? Number.NaN : Number(storedValue)
      if (Number.isInteger(storedIndex) && storedIndex >= 0 && storedIndex < quotes.length) {
        setQuote(quotes[storedIndex])
        return
      }

      const index = Math.floor(Math.random() * quotes.length)
      window.sessionStorage.setItem(storageKey, String(index))
      setQuote(quotes[index])
    } catch {
      setQuote(quotes[Math.floor(Math.random() * quotes.length)])
    }
  }, [])

  return <>
    <p className="signature-quote">{quote.text}</p>
    <figcaption>{quote.author}</figcaption>
  </>
}

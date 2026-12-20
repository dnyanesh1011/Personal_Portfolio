import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export function Footer() {
  return <footer><div>Designed &amp; Developed by <strong>Dnyaneshwar Fulsundar</strong>
    <p>© {new Date().getFullYear()} All rights reserved.</p></div></footer>
}

export function RouteFrame({title, intro, children}: {title: string, intro: string, children: React.ReactNode}) {
  return <main id="main" className="frame sequence archive">
    <Link className="back" href="/"><ArrowLeft size={14}/> Home</Link>
    <div className="route-title"><h1>{title}</h1><p>{intro}</p></div>
    {children}
    <Footer/>
  </main>
}

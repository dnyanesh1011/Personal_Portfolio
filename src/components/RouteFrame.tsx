import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export function Footer() {
  const year = new Date().getUTCFullYear()
  return <footer><div><p className="footer-credit">Designed &amp; Developed by <strong>Dnyaneshwar Fulsundar</strong></p>
    <p className="footer-copyright">© {year} All rights reserved.</p>
    <p className="footer-credits-link"><Link href="/credits">Credits</Link></p></div></footer>
}

export function RouteFrame({title, intro, children}: {title: string, intro?: string, children?: React.ReactNode}) {
  return <main id="main" className="frame sequence archive">
    <Link className="back" href="/"><ArrowLeft size={14}/> Home</Link>
    <div className="route-title"><h1>{title}</h1>{intro && <p>{intro}</p>}</div>
    {children}
    <Footer/>
  </main>
}
